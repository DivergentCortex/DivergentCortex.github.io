"""Driver-free registry contracts; adapters are replaced before initialization."""
from __future__ import annotations

import sys
import tempfile
import types
import unittest
from unittest.mock import Mock, patch

from pypaths import add_module_path, join_path

add_module_path()

from pydb.errors import DatabaseConfigurationError, DatabaseConnectError
from pydb.runtime import close_db, get_db, init_db
from pydb.settings import DatabaseSettings
from pydb.tests.fakes import BackendFake, CursorFake
from pylogger import close_log, init_log


class RuntimeTests(unittest.TestCase):
    def setUp(self) -> None:
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(directory.name, "pydb.test.log"))
        self.transport = BackendFake(CursorFake())
        self.postgres = types.ModuleType("pydb.postgres")
        self.postgres.PostgresBackend = Mock(return_value=self.transport)
        self.sqlite = types.ModuleType("pydb.sqlite")
        self.sqlite.SQLiteBackend = Mock(return_value=self.transport)
        modules = patch.dict(sys.modules, {"pydb.postgres": self.postgres, "pydb.sqlite": self.sqlite})
        modules.start()
        self.addCleanup(modules.stop)
        settings = patch("pydb.runtime.load_settings", return_value=DatabaseSettings())
        settings.start()
        self.addCleanup(settings.stop)
        self.addCleanup(close_db)

    def test_named_pool_created_once_and_closed_once(self) -> None:
        database = init_db("postgres", secret_name="postgres/reader")
        self.assertIs(get_db(), database)
        self.postgres.PostgresBackend.assert_called_once_with("postgres/reader", DatabaseSettings(), read_only=True)
        with self.assertRaises(DatabaseConfigurationError):
            init_db("postgres", secret_name="postgres/reader")
        close_db()
        close_db()
        self.assertEqual(self.transport.events, ["close"])
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_sqlite_uses_only_path_and_explicit_creation(self) -> None:
        database = init_db("sqlite", path="owner-path.db", read_only=False, create=True)
        self.assertFalse(database.read_only)
        self.sqlite.SQLiteBackend.assert_called_once_with(
            "owner-path.db", DatabaseSettings(), read_only=False, create=True,
        )

    def test_invalid_arguments_do_not_construct_or_register(self) -> None:
        for arguments in (
            {"backend": "unknown"}, {"backend": "postgres"},
            {"backend": "postgres", "secret_name": "postgres/reader", "path": "wrong.db"},
            {"backend": "sqlite"}, {"backend": "sqlite", "path": "a.db", "secret_name": "sqlite/reader"},
            {"backend": "sqlite", "path": "a.db", "create": True},
        ):
            with self.subTest(arguments=arguments), self.assertRaises(DatabaseConfigurationError):
                init_db(**arguments)
        self.postgres.PostgresBackend.assert_not_called()
        self.sqlite.SQLiteBackend.assert_not_called()

    def test_failed_open_does_not_leave_registry_entry(self) -> None:
        self.postgres.PostgresBackend.side_effect = DatabaseConnectError()
        with self.assertRaises(DatabaseConnectError):
            init_db("postgres", secret_name="postgres/reader")
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_close_failure_is_recorded_once_and_keeps_registry_entry(self) -> None:
        from pydb.errors import DatabaseError

        database = init_db("postgres", secret_name="postgres/reader")
        self.transport.close_failure = RuntimeError("private-canary-value")
        try:
            with patch("pydb.database.log_error") as recorded:
                with self.assertRaises(DatabaseError):
                    close_db()
                recorded.assert_called_once()
            self.assertIs(get_db(), database)
        finally:
            self.transport.close_failure = None


if __name__ == "__main__":
    unittest.main()
