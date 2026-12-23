"""General connection host contract without driver imports, sockets or live credentials."""
from __future__ import annotations

import sys
import tempfile
import threading
import unittest
from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path
from types import SimpleNamespace
from typing import cast
from unittest import mock

from pypaths import add_module_path, join_path

add_module_path()

import pypostgres
from pylogger import close_log, init_log
from pypostgres import DatabaseConfigurationError, DatabaseConnectError

_POOL_TIMEOUT = type("PoolTimeout", (Exception,), {})
_POOL_CLOSED = type("PoolClosed", (Exception,), {})
_DRIVER_ERROR = type("Error", (Exception,), {})


class _Connection:
    """A pooled connection whose context records the transaction outcome."""

    def __init__(self) -> None:
        self.outcomes: list[str] = []
        self.closed = False

    def commit(self) -> None:
        self.outcomes.append("host_committed")

    def close(self) -> None:
        self.closed = True
        self.outcomes.append("closed")


class _Pool:
    """pool.connection() exits through the connection context: commit or rollback."""

    def __init__(self, lease_error: type[Exception] | None = None) -> None:
        self.leases: list[_Connection] = []
        self.lease_error = lease_error

    @contextmanager
    def connection(self, timeout: float) -> Iterator[_Connection]:
        if self.lease_error is not None:
            raise self.lease_error()
        connection = _Connection()
        self.leases.append(connection)
        try:
            yield connection
        except BaseException:
            connection.outcomes.append("rolled_back")
            raise
        connection.outcomes.append("committed")


def _host_with(pool: _Pool | None, *, pool_min: int = 1) -> pypostgres.ConnectionHost:
    """A ConnectionHost over a fake pool: the lease and composition logic without a driver."""
    host = pypostgres.ConnectionHost.__new__(pypostgres.ConnectionHost)
    host._secret_name = "test/connection"
    host._settings = SimpleNamespace(pool_timeout_seconds=1.0, pool_min=pool_min)  # type: ignore[assignment]  # only these fields are read
    host._pool = pool
    host._current = ContextVar(f"connection_test_{id(host)}", default=None)
    return host


class _HostTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")
        # _lease names the driver's exception classes; stand-ins replace them so the
        # fake pool can raise them and a driver-free interpreter still imports them.
        patcher = mock.patch.dict(sys.modules, {
            "psycopg_pool": SimpleNamespace(PoolClosed=_POOL_CLOSED, PoolTimeout=_POOL_TIMEOUT),
            "psycopg": SimpleNamespace(Error=_DRIVER_ERROR),
        })
        patcher.start()
        self.addCleanup(patcher.stop)

    def log_text(self) -> str:
        return next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")


class ConnectionHostContractTests(_HostTestCase):
    def test_invalid_stored_names_refuse_before_any_pool(self) -> None:
        for name in ("", "   ", None, 7):
            with self.subTest(name=name), self.assertRaises(DatabaseConfigurationError):
                pypostgres.connection_host(cast(str, name))
        self.assertIn("Connection host arguments rejected", self.log_text())

    def test_public_surface_exports_the_host_contract(self) -> None:
        self.assertTrue(callable(pypostgres.connection_host))
        self.assertIsInstance(pypostgres.ConnectionHost, type)
        for attribute in ("connection", "atomic_write", "connect_fn", "async_connect_fn", "close",
                          "current_connection"):
            self.assertTrue(hasattr(pypostgres.ConnectionHost, attribute))
        self.assertIn("connection_host", pypostgres.__all__)
        self.assertIn("ConnectionHost", pypostgres.__all__)


class ConnectionLeaseTests(_HostTestCase):
    def test_a_clean_block_commits_and_an_exception_rolls_back_unchanged(self) -> None:
        pool = _Pool()
        host = _host_with(pool)
        with host.connection():
            pass
        with self.assertRaisesRegex(ValueError, "consumer failure"), host.connection():
            raise ValueError("consumer failure")
        self.assertEqual([lease.outcomes for lease in pool.leases], [["committed"], ["rolled_back"]])

    def test_a_consumer_driver_error_is_not_translated_into_a_lease_failure(self) -> None:
        host = _host_with(_Pool())
        with self.assertRaises(_DRIVER_ERROR), host.connection():
            raise _DRIVER_ERROR()

    def test_each_lease_failure_refuses_without_running_the_block(self) -> None:
        for error, reason in ((_POOL_TIMEOUT, "pool_timeout"), (_POOL_CLOSED, "pool_closed"),
                              (_DRIVER_ERROR, "error_type=Error")):
            ran: list[bool] = []
            host = _host_with(_Pool(lease_error=error))
            with self.subTest(error=error.__name__):
                with self.assertRaises(DatabaseConnectError), host.connection():
                    ran.append(True)
                self.assertEqual(ran, [])
                self.assertIn(reason, self.log_text())

    def test_a_closed_host_refuses(self) -> None:
        host = _host_with(None)
        with self.assertRaises(DatabaseConnectError), host.connection():
            pass
        self.assertIn("Connection lease rejected because the connection pool is closed "
                      "(secret_name=test/connection; reason=pool_closed)", self.log_text())

    def test_separate_connection_blocks_lease_separately_even_when_nested(self) -> None:
        pool = _Pool()
        host = _host_with(pool)
        with host.connection() as outer, host.connection() as inner:
            self.assertIsNot(inner, outer)
        self.assertEqual(len(pool.leases), 2)
        self.assertIsNone(host.current_connection())


class ZeroMinimumLeaseTests(_HostTestCase):
    """The host returns a lease to the pool open at any pool_min; the pool's idle limit closes it."""

    def test_a_zero_minimum_returns_the_connection_open_for_reuse(self) -> None:
        pool = _Pool()
        host = _host_with(pool, pool_min=0)
        with host.connection():
            pass
        self.assertEqual(pool.leases[0].outcomes, ["committed"])

    def test_a_positive_minimum_leaves_the_connection_open_for_the_pool(self) -> None:
        pool = _Pool()
        host = _host_with(pool, pool_min=1)
        with host.connection():
            pass
        self.assertEqual(pool.leases[0].outcomes, ["committed"])


class _RecordingPool:
    """Records the arguments ConnectionHost builds its pool with."""

    built: list[dict[str, object]] = []

    def __init__(self, **arguments: object) -> None:
        type(self).built.append(arguments)

    def open(self, wait: bool, timeout: float) -> None:
        pass


class _RecordingConnection:
    """Records the arguments of each direct connect() and whether it was closed."""

    connects: list[dict[str, object]] = []

    def __init__(self) -> None:
        self.closed = False

    def __class_getitem__(cls, item: object) -> type[_RecordingConnection]:
        return cls

    @classmethod
    def connect(cls, **arguments: object) -> _RecordingConnection:
        cls.connects.append(arguments)
        return cls()

    def close(self) -> None:
        self.closed = True


class ConnectionNamingAndIdleTests(_HostTestCase):
    """The pool and the direct LISTEN connection each ask for their own connection name."""

    def setUp(self) -> None:
        super().setUp()
        _RecordingPool.built = []
        _RecordingConnection.connects = []
        patcher = mock.patch.dict(sys.modules, {
            "psycopg_pool": SimpleNamespace(
                ConnectionPool=_RecordingPool, PoolClosed=_POOL_CLOSED, PoolTimeout=_POOL_TIMEOUT),
            "psycopg.rows": SimpleNamespace(dict_row="dict_row"),
            "pypostgres.postgres": SimpleNamespace(
                SecretConnection=_RecordingConnection,
                application_name=lambda role: f"test-process-{role}"),
        })
        patcher.start()
        self.addCleanup(patcher.stop)
        credential = mock.patch("pypostgres.connection.require_credential")
        credential.start()
        self.addCleanup(credential.stop)

    def test_the_pool_is_built_with_the_pool_name_and_the_idle_limit(self) -> None:
        settings = pypostgres.PostgresSettings(pool_min=0, pool_max=3, pool_max_idle_seconds=42.0)
        pypostgres.ConnectionHost("test/connection", settings)
        self.assertEqual(len(_RecordingPool.built), 1)
        built = _RecordingPool.built[0]
        self.assertEqual(built["max_idle"], 42.0)
        self.assertEqual(built["min_size"], 0)
        self.assertEqual(built["max_size"], 3)
        self.assertIs(built["connection_class"], _RecordingConnection)
        kwargs = cast(dict[str, object], built["kwargs"])
        self.assertEqual(kwargs["application_name"], "test-process-pool")
        self.assertEqual(kwargs["secret_name"], "test/connection")
        self.assertIs(kwargs["autocommit"], False)

    def test_connect_fn_asks_for_the_listen_name_and_closes_the_connection(self) -> None:
        host = _host_with(None)
        with host.connect_fn() as connection:
            self.assertFalse(connection.closed)
        self.assertTrue(connection.closed)
        self.assertEqual(_RecordingConnection.connects, [{
            "secret_name": "test/connection",
            "application_name": "test-process-listen",
            "autocommit": True,
            "row_factory": "dict_row",
        }])


class AtomicWriteCompositionTests(_HostTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.pool = _Pool()
        self.host = _host_with(self.pool)

    def test_nested_connection_and_atomic_write_join_the_open_transaction(self) -> None:
        with self.host.atomic_write() as outer:
            self.assertIs(self.host.current_connection(), outer)
            with self.host.connection() as joined:
                self.assertIs(joined, outer)
            with self.host.atomic_write() as inner:
                self.assertIs(inner, outer)
        self.assertEqual(len(self.pool.leases), 1)
        self.assertEqual(self.pool.leases[0].outcomes, ["committed"])
        self.assertIsNone(self.host.current_connection())

    def test_a_failure_after_a_joined_block_rolls_back_the_outer_transaction(self) -> None:
        with self.assertRaisesRegex(RuntimeError, "late failure"), self.host.atomic_write():
            with self.host.connection():
                pass
            raise RuntimeError("late failure")
        self.assertEqual(self.pool.leases[0].outcomes, ["rolled_back"])
        self.assertIsNone(self.host.current_connection())

    def test_another_thread_never_sees_this_contexts_transaction(self) -> None:
        seen: list[object] = []
        with self.host.atomic_write():
            worker = threading.Thread(target=lambda: seen.append(self.host.current_connection()))
            worker.start()
            worker.join()
        self.assertEqual(seen, [None])


if __name__ == "__main__":
    unittest.main()
