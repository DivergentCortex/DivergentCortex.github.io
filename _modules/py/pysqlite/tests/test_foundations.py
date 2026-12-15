"""SQLite foundations without sockets, live credentials or a database file."""
from __future__ import annotations

import tempfile
import unittest
from dataclasses import FrozenInstanceError
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path, join_path

add_module_path()

from pyerrors import ErrorCode, classify_error, public_error
from pylogger import close_log, init_log
from pysqlite import (
    DatabaseConfigurationError,
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    InvalidStatement,
    Page,
    ReadOnlyViolation,
    RowLimitExceeded,
    SQLiteSettings,
    StatementTimeout,
    load_settings,
)


class FoundationTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pysqlite.test.log"))

    def test_defaults_are_the_single_settings_baseline(self) -> None:
        with patch.dict("os.environ", {}, clear=True):
            self.assertEqual(load_settings(), SQLiteSettings())

    def test_environment_limits_are_read_and_validated(self) -> None:
        values = {
            "PYSQLITE_POOL_MIN": "0", "PYSQLITE_POOL_MAX": "8",
            "PYSQLITE_POOL_TIMEOUT_S": "0.5", "PYSQLITE_STATEMENT_TIMEOUT_MS": "200",
            "PYSQLITE_MAX_ROWS": "20", "PYSQLITE_PAGE_LIMIT": "5", "PYSQLITE_BUSY_MS": "25",
        }
        with patch.dict("os.environ", values, clear=True):
            settings = load_settings()
        self.assertEqual(settings, SQLiteSettings(0, 8, 0.5, 200, 20, 5, 25))
        with self.assertRaises(FrozenInstanceError):
            settings.__setattr__("pool_max", 99)

    def test_invalid_settings_fail_with_safe_logs_and_errors(self) -> None:
        for name, value in (
            ("PYSQLITE_POOL_MIN", "-1"), ("PYSQLITE_POOL_MAX", "0"),
            ("PYSQLITE_POOL_MAX", "1.5"), ("PYSQLITE_POOL_TIMEOUT_S", "nan"),
            ("PYSQLITE_POOL_TIMEOUT_S", "inf"), ("PYSQLITE_POOL_TIMEOUT_S", "0"),
            ("PYSQLITE_STATEMENT_TIMEOUT_MS", "2147483648"),
            ("PYSQLITE_MAX_ROWS", "0"), ("PYSQLITE_PAGE_LIMIT", "0"),
            ("PYSQLITE_BUSY_MS", "-1"),
            ("PYSQLITE_POOL_MAX", "private-canary-value"),
        ):
            with self.subTest(name=name), patch.dict("os.environ", {name: value}, clear=True):
                with self.assertRaises(DatabaseConfigurationError) as caught:
                    load_settings()
                self.assertNotIn("private-canary-value", str(caught.exception))
                self.assertNotIn("private-canary-value", str(public_error(caught.exception)))
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("SQLite settings rejected", content)
        self.assertNotIn("private-canary-value", content)

    def test_pool_min_cannot_exceed_pool_max(self) -> None:
        with (
            patch.dict("os.environ", {"PYSQLITE_POOL_MIN": "6", "PYSQLITE_POOL_MAX": "5"}, clear=True),
            self.assertRaises(DatabaseConfigurationError),
        ):
            load_settings()

    def test_domain_errors_share_canonical_public_taxonomy(self) -> None:
        for error, code in (
            (DatabaseError(), ErrorCode.INTERNAL_ERROR),
            (DatabaseConfigurationError(), ErrorCode.INTERNAL_ERROR),
            (DatabaseConnectError(), ErrorCode.DEPENDENCY_UNAVAILABLE),
            (ReadOnlyViolation(), ErrorCode.FORBIDDEN),
            (RowLimitExceeded(), ErrorCode.RESOURCE_EXHAUSTED),
            (StatementTimeout(), ErrorCode.TIMEOUT),
            (DuplicateColumnError(), ErrorCode.INTERNAL_ERROR),
            (InvalidStatement(), ErrorCode.INVALID_PARAMETER),
        ):
            self.assertEqual(classify_error(error).code, code)
        self.assertFalse(hasattr(DatabaseError(), "sqlstate"))

    def test_page_preserves_supplied_rows_and_sql_metadata(self) -> None:
        rows = [{"sql_field_name": 3}]
        page = Page(rows, returned=1, available=2, complete=False)
        self.assertIs(page.rows, rows)
        self.assertEqual(page.rows[0], {"sql_field_name": 3})
        self.assertEqual((page.returned, page.available, page.complete), (1, 2, False))
        with self.assertRaises(FrozenInstanceError):
            page.__setattr__("complete", True)


if __name__ == "__main__":
    unittest.main()
