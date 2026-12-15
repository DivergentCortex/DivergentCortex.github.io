"""Driver-free SQLite registry contracts; adapters are replaced before initialization."""
from __future__ import annotations

import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log
from pysqlite.errors import DatabaseConfigurationError, DatabaseConnectError
from pysqlite.runtime import close_db, get_db, init_db
from pysqlite.settings import SQLiteSettings
from pysqlite.tests.fakes import BackendFake, CursorFake


class RuntimeTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pysqlite.test.log"), level="info")
        self.transport = BackendFake(CursorFake())
        self.sqlite = types.ModuleType("pysqlite.sqlite")
        self.sqlite.SQLiteBackend = Mock(return_value=self.transport)
        modules = patch.dict(sys.modules, {"pysqlite.sqlite": self.sqlite})
        modules.start()
        self.addCleanup(modules.stop)
        settings = patch("pysqlite.runtime.load_settings", return_value=SQLiteSettings())
        settings.start()
        self.addCleanup(settings.stop)
        self.addCleanup(close_db)

    def test_named_reader_created_once_and_closed_once(self) -> None:
        database = init_db("owner.db")
        self.assertIs(get_db(), database)
        self.sqlite.SQLiteBackend.assert_called_once_with(
            "owner.db", SQLiteSettings(), read_only=True, create=False
        )
        with self.assertRaises(DatabaseConfigurationError):
            init_db("owner.db")
        close_db()
        close_db()
        self.assertEqual(self.transport.events, ["close"])
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_writer_creation_carries_read_only_false_and_create(self) -> None:
        database = init_db("owner.db", read_only=False, create=True, name="writer")
        self.assertFalse(database.read_only)
        self.sqlite.SQLiteBackend.assert_called_once_with(
            "owner.db", SQLiteSettings(), read_only=False, create=True
        )

    def test_invalid_arguments_do_not_construct_or_register(self) -> None:
        for arguments in (
            {"path": ""}, {"path": "   "}, {"path": None},
            {"path": "owner.db", "read_only": True, "create": True},
            {"path": "owner.db", "read_only": "not-a-bool"},
            {"path": "owner.db", "name": ""},
        ):
            with self.subTest(arguments=arguments), self.assertRaises(DatabaseConfigurationError):
                init_db(**arguments)
        self.sqlite.SQLiteBackend.assert_not_called()

    def _written(self) -> str:
        return next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")

    def test_init_and_close_are_on_the_default_gate_record_with_the_name(self) -> None:
        init_db("owner.db", read_only=False, create=True, name="orders")
        close_db("orders")
        content = self._written()
        self.assertIn("SQLite initialized; name=orders; read_only=False; create=True", content)
        self.assertIn("SQLite registry entry closed and removed; name=orders", content)

    def test_read_only_create_refusal_is_an_error_record_naming_the_database(self) -> None:
        with self.assertRaises(DatabaseConfigurationError):
            init_db("owner.db", read_only=True, create=True, name="orders")
        content = self._written()
        self.assertIn("SQLite initialization rejected; name=orders; reason=read_only_create", content)
        self.assertNotIn("owner.db", content)

    def test_failed_open_does_not_leave_registry_entry(self) -> None:
        self.sqlite.SQLiteBackend.side_effect = DatabaseConnectError()
        with self.assertRaises(DatabaseConnectError):
            init_db("owner.db")
        with self.assertRaises(DatabaseConnectError):
            get_db()

    def test_close_failure_is_recorded_once_and_keeps_registry_entry(self) -> None:
        from pysqlite.errors import DatabaseError

        database = init_db("owner.db")
        self.transport.close_failure = RuntimeError("private-canary-value")
        try:
            with patch("pysqlite.database.log_error") as recorded:
                with self.assertRaises(DatabaseError):
                    close_db()
                recorded.assert_called_once()
            self.assertIs(get_db(), database)
        finally:
            self.transport.close_failure = None


if __name__ == "__main__":
    unittest.main()
