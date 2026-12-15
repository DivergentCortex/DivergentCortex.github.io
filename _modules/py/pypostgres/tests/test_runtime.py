"""Driver-free PostgreSQL registry contracts; adapters are replaced before initialization."""
from __future__ import annotations

import sys
import tempfile
import types
import unittest
from unittest.mock import Mock, patch

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log
from pypostgres.errors import DatabaseConfigurationError, DatabaseConnectError
from pypostgres.runtime import close_db, get_db, init_db
from pypostgres.settings import PostgresSettings
from pypostgres.tests.fakes import BackendFake, CursorFake


class RuntimeTests(unittest.TestCase):
    def setUp(self) -> None:
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")
        self.transport = BackendFake(CursorFake())
        self.postgres = types.ModuleType("pypostgres.postgres")
        self.postgres.PostgresBackend = Mock(return_value=self.transport)
        modules = patch.dict(sys.modules, {"pypostgres.postgres": self.postgres})
        modules.start()
        self.addCleanup(modules.stop)
        settings = patch("pypostgres.runtime.load_settings", return_value=PostgresSettings())
        self.load_settings = settings.start()
        self.addCleanup(settings.stop)
        for registered in ("default", "reader", "writer", "environment"):
            self.addCleanup(close_db, registered)

    def test_named_pool_created_once_and_closed_once(self) -> None:
        database = init_db("postgres/reader")
        self.assertIs(get_db(), database)
        self.postgres.PostgresBackend.assert_called_once_with(
            "postgres/reader", PostgresSettings(), read_only=True
        )
        with self.assertRaises(DatabaseConfigurationError):
            init_db("postgres/reader")
        close_db()
        close_db()
        self.assertEqual(self.transport.events, ["close"])
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_writer_initialization_carries_read_only_false(self) -> None:
        database = init_db("postgres/writer", read_only=False, name="writer")
        self.assertFalse(database.read_only)
        self.postgres.PostgresBackend.assert_called_once_with(
            "postgres/writer", PostgresSettings(), read_only=False
        )

    def test_without_settings_the_environment_loader_runs_once_per_instance(self) -> None:
        init_db("postgres/reader")
        init_db("postgres/writer", read_only=False, name="writer")
        self.assertEqual(self.load_settings.call_count, 2)

    def test_supplied_settings_apply_to_that_instance_only(self) -> None:
        short = PostgresSettings(pool_max=1, statement_timeout_ms=200)
        long = PostgresSettings(pool_max=3, statement_timeout_ms=600_000, max_rows=50)
        reader = init_db("postgres/reader", name="reader", settings=short)
        writer = init_db("postgres/writer", read_only=False, name="writer", settings=long)
        default = init_db("postgres/reader", name="environment")
        self.assertIs(reader.settings, short)
        self.assertIs(writer.settings, long)
        self.assertEqual(default.settings, PostgresSettings())
        self.assertEqual(
            [call.args[1] for call in self.postgres.PostgresBackend.call_args_list],
            [short, long, PostgresSettings()],
        )
        self.load_settings.assert_called_once_with()

    def test_supplied_settings_keep_duplicate_initialization_an_error(self) -> None:
        init_db("postgres/reader", settings=PostgresSettings(statement_timeout_ms=200))
        with self.assertRaises(DatabaseConfigurationError):
            init_db("postgres/reader", settings=PostgresSettings(statement_timeout_ms=300))
        self.postgres.PostgresBackend.assert_called_once()

    def test_invalid_supplied_settings_do_not_construct_or_register(self) -> None:
        for settings in (
            {"pool_min": 3, "pool_max": 2}, {"pool_max": 0}, {"statement_timeout_ms": 0},
            {"statement_timeout_ms": 2_147_483_648}, {"max_rows": 0}, {"page_limit": 0},
            {"pool_timeout_seconds": 0.0}, {"pool_max_idle_seconds": -1.0},
            {"statement_timeout_ms": 15.5}, {"max_rows": "10"}, {"pool_max": True},
        ):
            with self.subTest(settings=settings), self.assertRaises(DatabaseConfigurationError):
                init_db("postgres/reader", settings=PostgresSettings(**settings))
        with self.assertRaises(DatabaseConfigurationError):
            init_db("postgres/reader", settings={"statement_timeout_ms": 200})  # type: ignore[arg-type]
        self.postgres.PostgresBackend.assert_not_called()
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_invalid_arguments_do_not_construct_or_register(self) -> None:
        for arguments in (
            {"secret_name": ""}, {"secret_name": "   "}, {"secret_name": None},
            {"secret_name": "postgres/reader", "read_only": "not-a-bool"},
            {"secret_name": "postgres/reader", "name": ""},
        ):
            with self.subTest(arguments=arguments), self.assertRaises(DatabaseConfigurationError):
                init_db(**arguments)
        self.postgres.PostgresBackend.assert_not_called()

    def test_failed_open_does_not_leave_registry_entry(self) -> None:
        self.postgres.PostgresBackend.side_effect = DatabaseConnectError()
        with self.assertRaises(DatabaseConnectError):
            init_db("postgres/reader")
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_close_failure_is_recorded_once_and_keeps_registry_entry(self) -> None:
        from pypostgres.errors import DatabaseError

        database = init_db("postgres/reader")
        self.transport.close_failure = RuntimeError("private-canary-value")
        try:
            with patch("pypostgres.database.log_error") as recorded:
                with self.assertRaises(DatabaseError):
                    close_db()
                recorded.assert_called_once()
            self.assertIs(get_db(), database)
        finally:
            self.transport.close_failure = None


if __name__ == "__main__":
    unittest.main()


class ExitCleanupTests(unittest.TestCase):
    """An exiting process closes the pools the registry still holds, without logging."""

    def setUp(self) -> None:
        from pypostgres import runtime

        self.runtime = runtime
        saved = (dict(runtime._CONNECTION_HOSTS), dict(runtime._IDENTITY_HOSTS),
                 dict(runtime._DATABASES))
        self.addCleanup(self._restore, saved)
        runtime._CONNECTION_HOSTS.clear()
        runtime._IDENTITY_HOSTS.clear()
        runtime._DATABASES.clear()

    def _restore(self, saved: tuple[dict, dict, dict]) -> None:
        for registry, values in zip(
                (self.runtime._CONNECTION_HOSTS, self.runtime._IDENTITY_HOSTS,
                 self.runtime._DATABASES), saved, strict=True):
            registry.clear()
            registry.update(values)

    def test_every_registered_pool_is_closed_and_forgotten(self) -> None:
        general, identity, backend = Mock(), Mock(), Mock()
        self.runtime._CONNECTION_HOSTS["a"] = types.SimpleNamespace(_pool=general)
        self.runtime._IDENTITY_HOSTS["a"] = types.SimpleNamespace(_pool=identity)
        self.runtime._DATABASES["default"] = types.SimpleNamespace(
            backend=types.SimpleNamespace(_pool=backend))
        # No log target is open here: the exit path must not need one.
        self.runtime._close_pools_at_exit()
        for pool in (general, identity, backend):
            pool.close.assert_called_once_with(timeout=2.0)
        self.assertEqual(
            (self.runtime._CONNECTION_HOSTS, self.runtime._IDENTITY_HOSTS, self.runtime._DATABASES),
            ({}, {}, {}))

    def test_a_failing_or_already_closed_pool_does_not_stop_the_rest(self) -> None:
        failing, healthy = Mock(), Mock()
        failing.close.side_effect = RuntimeError("driver refused")
        self.runtime._CONNECTION_HOSTS["closed"] = types.SimpleNamespace(_pool=None)
        self.runtime._CONNECTION_HOSTS["failing"] = types.SimpleNamespace(_pool=failing)
        self.runtime._IDENTITY_HOSTS["healthy"] = types.SimpleNamespace(_pool=healthy)
        self.runtime._close_pools_at_exit()
        healthy.close.assert_called_once_with(timeout=2.0)
