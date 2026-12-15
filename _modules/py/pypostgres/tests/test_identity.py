"""Identity host contract without driver imports, sockets or live credentials."""
from __future__ import annotations

import importlib.util
import sys
import tempfile
import threading
import unittest
from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast
from unittest import mock

from pypaths import add_module_path, join_path

add_module_path()

import pypostgres
from pylogger import close_log, init_log
from pypostgres import DatabaseConfigurationError


class IdentityHostContractTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")

    def test_invalid_stored_names_refuse_before_any_pool(self) -> None:
        for name in ("", "   ", None, 7):
            with self.subTest(name=name), self.assertRaises(DatabaseConfigurationError):
                pypostgres.identity_host(cast(str, name))
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("Identity host arguments rejected", content)

    def test_public_surface_exports_the_host_contract(self) -> None:
        self.assertTrue(callable(pypostgres.identity_host))
        self.assertIsInstance(pypostgres.IdentityHost, type)
        for attribute in ("atomic_write", "connect_fn", "close", "current_connection"):
            self.assertTrue(hasattr(pypostgres.IdentityHost, attribute))


class _Connection:
    """A pooled connection whose transaction records its outcome."""

    def __init__(self) -> None:
        self.outcomes: list[str] = []

    @contextmanager
    def transaction(self) -> Iterator[None]:
        try:
            yield
        except BaseException:
            self.outcomes.append("rolled_back")
            raise
        self.outcomes.append("committed")


class _Pool:
    def __init__(self) -> None:
        self.leases: list[_Connection] = []

    @contextmanager
    def connection(self, timeout: float) -> Iterator[_Connection]:
        connection = _Connection()
        self.leases.append(connection)
        yield connection


def _host_with(pool: Any, pool_min: int = 1) -> pypostgres.IdentityHost:
    """An IdentityHost over a fake pool: the composition logic without a driver."""
    host = pypostgres.IdentityHost.__new__(pypostgres.IdentityHost)
    host._secret_name = "test/identity"
    host._settings = SimpleNamespace(pool_timeout_seconds=1.0, pool_min=pool_min)  # type: ignore[assignment]  # only these two fields are read
    host._pool = pool
    host._current = ContextVar(f"identity_test_{id(host)}", default=None)
    return host


class IdentityTransactionCompositionTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")
        # atomic_write names the pool's exception classes; the fake pool never raises
        # them, so a driver-free interpreter gets stand-ins for this test only.
        if importlib.util.find_spec("psycopg_pool") is None:
            patcher = mock.patch.dict(sys.modules, {"psycopg_pool": SimpleNamespace(
                PoolClosed=type("PoolClosed", (Exception,), {}),
                PoolTimeout=type("PoolTimeout", (Exception,), {}))})
            patcher.start()
            self.addCleanup(patcher.stop)
        self.pool = _Pool()
        self.host = _host_with(self.pool)

    def test_a_nested_atomic_write_joins_the_open_transaction(self) -> None:
        self.assertIsNone(self.host.current_connection())
        with self.host.atomic_write() as outer:
            self.assertIs(self.host.current_connection(), outer)
            with self.host.atomic_write() as inner:
                self.assertIs(inner, outer)
        self.assertEqual(len(self.pool.leases), 1)
        self.assertEqual(self.pool.leases[0].outcomes, ["committed"])
        self.assertIsNone(self.host.current_connection())

    def test_a_failure_in_a_joined_block_rolls_back_the_outer_transaction(self) -> None:
        with self.assertRaisesRegex(RuntimeError, "late failure"), self.host.atomic_write():
            with self.host.atomic_write():
                pass
            raise RuntimeError("late failure")
        self.assertEqual(self.pool.leases[0].outcomes, ["rolled_back"])
        self.assertIsNone(self.host.current_connection())

    def test_an_exception_raised_inside_a_joined_block_reaches_the_outer_unchanged(self) -> None:
        with (self.assertRaisesRegex(ValueError, "inner"), self.host.atomic_write(),
              self.host.atomic_write()):
            raise ValueError("inner")
        self.assertEqual(len(self.pool.leases), 1)
        self.assertEqual(self.pool.leases[0].outcomes, ["rolled_back"])

    def test_sequential_transactions_lease_separately(self) -> None:
        with self.host.atomic_write():
            pass
        with self.host.atomic_write():
            pass
        self.assertEqual(len(self.pool.leases), 2)

    def test_another_thread_never_sees_this_contexts_transaction(self) -> None:
        seen: list[object] = []
        with self.host.atomic_write():
            worker = threading.Thread(target=lambda: seen.append(self.host.current_connection()))
            worker.start()
            worker.join()
        self.assertEqual(seen, [None])

    def test_two_hosts_do_not_share_a_transaction(self) -> None:
        other_pool = _Pool()
        other = _host_with(other_pool)
        with self.host.atomic_write():
            self.assertIsNone(other.current_connection())
            with other.atomic_write():
                pass
        self.assertEqual((len(self.pool.leases), len(other_pool.leases)), (1, 1))


class _BackendConnection:
    """A pooled connection that can be closed, as a real backend session can."""

    def __init__(self) -> None:
        self.closed = False

    def close(self) -> None:
        self.closed = True

    @contextmanager
    def transaction(self) -> Iterator[None]:
        yield


class _ReusingPool:
    """Pool lease semantics: an open connection returns to idle, a closed one is discarded."""

    def __init__(self) -> None:
        self.idle: list[_BackendConnection] = []
        self.backends_opened = 0

    @contextmanager
    def connection(self, timeout: float) -> Iterator[_BackendConnection]:
        if self.idle:
            connection = self.idle.pop()
        else:
            connection = _BackendConnection()
            self.backends_opened += 1
        try:
            yield connection
        finally:
            if not connection.closed:
                self.idle.append(connection)


class IdentityLeaseReuseTests(unittest.TestCase):
    """With pool_min=0 the pool still keeps a returned connection; max_idle releases it later."""

    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")
        if importlib.util.find_spec("psycopg_pool") is None:
            patcher = mock.patch.dict(sys.modules, {"psycopg_pool": SimpleNamespace(
                PoolClosed=type("PoolClosed", (Exception,), {}),
                PoolTimeout=type("PoolTimeout", (Exception,), {}))})
            patcher.start()
            self.addCleanup(patcher.stop)
        self.pool = _ReusingPool()
        self.host = _host_with(self.pool, pool_min=0)

    def test_a_lease_returns_its_connection_to_the_pool_open(self) -> None:
        with self.host.atomic_write() as connection:
            self.assertFalse(cast(_BackendConnection, connection).closed)
        self.assertEqual(self.pool.idle, [connection])
        self.assertFalse(cast(_BackendConnection, connection).closed)

    def test_a_failed_transaction_still_returns_its_connection_open(self) -> None:
        with self.assertRaisesRegex(RuntimeError, "write failed"), self.host.atomic_write() as connection:
            raise RuntimeError("write failed")
        self.assertEqual(self.pool.idle, [connection])
        self.assertFalse(cast(_BackendConnection, connection).closed)

    def test_consecutive_writes_open_one_backend_not_one_per_write(self) -> None:
        for _ in range(8):
            with self.host.atomic_write():
                pass
        self.assertEqual(self.pool.backends_opened, 1)


if __name__ == "__main__":
    unittest.main()
