"""SQLite query consumer contract against pure transaction fixtures."""
from __future__ import annotations

import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path, join_path

add_module_path()

from pyerrors import ErrorCode
from pyerrors import classify_error as public_classification
from pylogger import close_log, init_log
from pysqlite import (
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    ReadOnlyViolation,
    RowLimitExceeded,
    SQLiteSettings,
    StatementTimeout,
)
from pysqlite.database import Database
from pysqlite.errors import classify_error
from pysqlite.tests.fakes import BackendFake, CursorFake


class DatabaseTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        # The metric and statement records these tests read back are debug records, which the
        # file gate drops unless the log is opened at debug; the test must not depend on CMLOG_LEVEL.
        init_log(join_path(self.directory.name, "pysqlite.test.log"), level="debug")

    def test_query_preserves_columns_binds_values_and_logs_metrics(self) -> None:
        cursor = CursorFake([(("sql_field", "SQL_NAME"), [(1, "kept")])])
        backend = BackendFake(cursor)
        database = Database(backend, SQLiteSettings(max_rows=2))
        with patch("pysqlite.database.time.monotonic", side_effect=[10.0, 10.125]):
            rows = database.query(
                "named-read", "SELECT sql_field, SQL_NAME FROM private_sql_name", ("private-canary-value",)
            )
        self.assertEqual(rows, [{"sql_field": 1, "SQL_NAME": "kept"}])
        self.assertEqual(cursor.calls[0], (
            "SELECT sql_field, SQL_NAME FROM private_sql_name", ("private-canary-value",),
        ))
        self.assertEqual(backend.events, [("borrow", True), "commit", "release"])
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("name=named-read; params=1", content)
        self.assertIn("duration_ms=125.0", content)
        self.assertNotIn("private-canary-value", content)
        self.assertNotIn("private_sql_name", content)

    def test_query_limit_overflow_is_not_a_truncated_success(self) -> None:
        backend = BackendFake(CursorFake([(("sql_field",), [(1,), (2,), (3,)])]))
        database = Database(backend, SQLiteSettings(max_rows=2))
        with self.assertRaises(RowLimitExceeded):
            database.query("read", "SELECT sql_field")
        self.assertEqual(backend.events[-2:], ["rollback", "release"])

    def test_duplicate_columns_fail_before_dictionary_projection(self) -> None:
        backend = BackendFake(CursorFake([(("sql_field", "sql_field"), [(1, 2)])]))
        with self.assertRaises(DuplicateColumnError):
            Database(backend, SQLiteSettings()).query("read", "SELECT sql_field")
        self.assertIn("rollback", backend.events)

    def test_page_metadata_is_transported_from_sql_in_one_snapshot(self) -> None:
        cursor = CursorFake([
            (("returned", "available", "complete"), [(1, 7, False)]),
            (("sql_field",), [(9,)]),
        ])
        backend = BackendFake(cursor)
        page = Database(backend, SQLiteSettings(max_rows=2)).query_page("page", "SELECT sql_field", limit=2)
        self.assertEqual((page.rows, page.returned, page.available, page.complete), ([{"sql_field": 9}], 1, 7, False))
        self.assertEqual(backend.events, [("borrow", True), "commit", "release"])
        self.assertEqual(len(cursor.calls), 2)
        self.assertIn("AS complete", cursor.calls[0][0])
        self.assertEqual(cursor.calls[0][1], (2,))
        self.assertEqual(cursor.calls[1], ("SELECT sql_field", ()))

    def test_empty_page_is_an_explicit_complete_result(self) -> None:
        backend = BackendFake(CursorFake([
            (("returned", "available", "complete"), [(0, 0, 1)]),
            (("sql_field",), []),
        ]))
        page = Database(backend, SQLiteSettings()).query_page("page", "SELECT sql_field")
        self.assertEqual((page.rows, page.returned, page.available, page.complete), ([], 0, 0, True))

    def test_inconsistent_metadata_is_not_silent_success(self) -> None:
        for returned, available, complete in ((2, 2, True), (-1, 2, False), (1, 0, False), (1, 7, True)):
            backend = BackendFake(CursorFake([
                (("returned", "available", "complete"), [(returned, available, complete)]),
                (("sql_field",), [(9,)]),
            ]))
            with self.assertRaises(DatabaseError):
                Database(backend, SQLiteSettings()).query_page("page", "SELECT sql_field")
            self.assertIn("rollback", backend.events)

    def test_read_only_refusal_never_borrows_a_connection(self) -> None:
        backend = BackendFake(CursorFake())
        with self.assertRaises(ReadOnlyViolation):
            Database(backend, SQLiteSettings()).execute("write", "UPDATE named_view SET x = ?", (1,))
        self.assertEqual(backend.events, [])
        self.assertEqual(backend.cursor.calls, [])

    def test_writer_returns_driver_rowcount_after_commit(self) -> None:
        backend = BackendFake(CursorFake(rowcount=4))
        count = Database(backend, SQLiteSettings(), read_only=False).execute(
            "write", "UPDATE named_view SET x = ?", (1,)
        )
        self.assertEqual(count, 4)
        self.assertEqual(backend.events, [("borrow", False), "commit", "release"])
        self.assertEqual(backend.cursor.calls[0][1], (1,))

    def test_driver_failure_is_sanitized_and_transaction_released(self) -> None:
        backend = BackendFake(CursorFake(failure=RuntimeError("private-canary-dsn")))
        with self.assertRaises(DatabaseError) as caught:
            Database(backend, SQLiteSettings()).query("read", "SELECT sql_field")
        self.assertNotIn("private-canary-dsn", str(caught.exception))
        self.assertEqual(backend.events[-2:], ["rollback", "release"])
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("Operation failed", content)
        self.assertNotIn("private-canary-dsn", content)

    def test_closed_database_cannot_borrow_and_close_is_idempotent(self) -> None:
        backend = BackendFake(CursorFake())
        database = Database(backend, SQLiteSettings())
        database.close()
        database.close()
        self.assertEqual(backend.events, ["close"])
        with self.assertRaises(DatabaseConnectError):
            database.query("read", "SELECT sql_field")

    def test_context_cleanup_failure_preserves_original_exception(self) -> None:
        backend = BackendFake(CursorFake(), close_failure=RuntimeError("private-canary-dsn"))
        with self.assertRaisesRegex(ValueError, "original"), Database(backend, SQLiteSettings()):
            raise ValueError("original")
        with self.assertRaises(DatabaseError), Database(backend, SQLiteSettings()):
            pass

    def test_scoped_transaction_uses_one_lease_and_invalidates_cursor(self) -> None:
        cursor = CursorFake([(("SQL_NAME",), [(1,), (2,)])], rowcount=2)
        backend = BackendFake(cursor)
        database = Database(backend, SQLiteSettings(), read_only=False)
        with database.transaction("claim") as scoped:
            scoped.execute("lock", "SELECT SQL_NAME FROM named_view", ("private-canary",))
            self.assertEqual(scoped.rowcount, 2)
            self.assertEqual(scoped.fetchone(), {"SQL_NAME": 1})
            self.assertEqual(scoped.fetchall(), [{"SQL_NAME": 2}])
            self.assertIsNone(scoped.fetchone())
            scoped.execute("event", "UPDATE event SET state=?", ("done",))
            self.assertFalse(hasattr(scoped, "connection"))
        self.assertEqual(backend.events, [("borrow", False), "commit", "release"])
        with self.assertRaises(DatabaseConnectError):
            scoped.execute("expired", "SELECT SQL_NAME")
        with self.assertRaises(DatabaseConnectError):
            scoped.fetchall()
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("name=lock; params=1", content)
        self.assertIn("Database transaction committed (database=default); name=claim", content)
        self.assertNotIn("private-canary", content)

    def test_scoped_transaction_refuses_reader_and_closed_database(self) -> None:
        backend = BackendFake(CursorFake())
        database = Database(backend, SQLiteSettings())
        with self.assertRaises(ReadOnlyViolation), database.transaction("reader"):
            self.fail("Reader borrowed a connection")
        self.assertEqual(backend.events, [])
        database.close()
        with self.assertRaises(DatabaseConnectError), database.transaction("closed"):
            self.fail("Closed database borrowed a connection")

    def test_scoped_transaction_rolls_back_body_failure_and_cancellation(self) -> None:
        for failure in (ValueError("private-canary"), KeyboardInterrupt()):
            backend = BackendFake(CursorFake())
            expected = DatabaseError if isinstance(failure, Exception) else KeyboardInterrupt
            with self.assertRaises(expected), Database(
                backend, SQLiteSettings(), read_only=False
            ).transaction("body"):
                raise failure
            self.assertEqual(backend.events, [("borrow", False), "rollback", "release"])

    def test_caught_statement_failure_cannot_commit(self) -> None:
        backend = BackendFake(CursorFake(failure=RuntimeError("private-canary")))
        database = Database(backend, SQLiteSettings(), read_only=False)
        with self.assertRaises(DatabaseError), database.transaction("failed") as scoped:
            with self.assertRaises(DatabaseError) as caught:
                scoped.execute("bad", "SELECT sql_field")
            self.assertNotIn("private-canary", str(caught.exception))
        self.assertEqual(backend.events[-2:], ["rollback", "release"])

    def test_scoped_result_overflow_and_duplicate_names_roll_back(self) -> None:
        for names, rows, expected in (
            (("sql_field",), [(1,), (2,), (3,)], RowLimitExceeded),
            (("same", "same"), [(1, 2)], DuplicateColumnError),
        ):
            backend = BackendFake(CursorFake([(names, rows)]))
            with (
                self.assertRaises(expected),
                Database(backend, SQLiteSettings(max_rows=2), read_only=False).transaction("bounded") as scoped,
            ):
                scoped.execute("result", "SELECT sql_field")
            self.assertIn("rollback", backend.events)

    def test_scoped_cursor_exposes_no_postgresql_only_surface(self) -> None:
        backend = BackendFake(CursorFake())
        with Database(backend, SQLiteSettings()).transaction("surface", read_only=True) as cursor:
            self.assertFalse(hasattr(cursor, "bind"))
            self.assertFalse(hasattr(cursor, "statusmessage"))

    def test_sqlite_error_codes_survive_canonical_classification(self) -> None:
        class DriverFailure(sqlite3.OperationalError):
            sqlite_errorcode = 0

        # SQLite primary result codes: PERM 3, BUSY 5, LOCKED 6, READONLY 8,
        # INTERRUPT 9, AUTH 23; CONSTRAINT 19 is deliberately unmapped.
        for code, kind, expected in (
            (8, ReadOnlyViolation, ErrorCode.FORBIDDEN),
            (23, ReadOnlyViolation, ErrorCode.FORBIDDEN),
            (3, ReadOnlyViolation, ErrorCode.FORBIDDEN),
            (9, StatementTimeout, ErrorCode.TIMEOUT),
            (5, StatementTimeout, ErrorCode.TIMEOUT),
            (6, StatementTimeout, ErrorCode.TIMEOUT),
            (19, DatabaseError, ErrorCode.INTERNAL_ERROR),
        ):
            with self.subTest(code=code):
                error = DriverFailure("private-canary")
                error.sqlite_errorcode = code
                result = classify_error(error)
                self.assertIsInstance(result, kind)
                self.assertEqual(public_classification(result).code, expected)
                self.assertNotIn("private-canary", str(result))
        self.assertIs(type(classify_error(RuntimeError())), DatabaseError)


class DefaultGateLoggingTests(unittest.TestCase):
    """What a service at the default info gate can read after a write, a commit or a close."""

    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pysqlite.gate.log"), level="info")

    def _written(self) -> str:
        return next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")

    def test_committed_write_and_transaction_are_on_the_info_record_with_the_database_name(self) -> None:
        backend = BackendFake(CursorFake(rowcount=3))
        database = Database(backend, SQLiteSettings(), read_only=False, name="orders")
        self.assertEqual(database.execute("apply-write", "UPDATE named_view SET x = ?", (1,)), 3)
        with database.transaction("apply-claim") as scoped:
            scoped.execute("claim", "UPDATE event SET state = ?", ("done",))
        content = self._written()
        self.assertIn("Database write completed (database=orders); name=apply-write; rows=3", content)
        self.assertIn("Database transaction committed (database=orders); name=apply-claim", content)

    def test_per_statement_started_and_completed_records_stay_below_the_info_gate(self) -> None:
        backend = BackendFake(CursorFake([(("sql_field",), [(1,)])]))
        Database(backend, SQLiteSettings(), name="orders").query("quiet-read", "SELECT sql_field")
        self.assertNotIn("quiet-read", self._written())

    def test_close_records_closing_and_closed_with_the_database_name(self) -> None:
        Database(BackendFake(CursorFake()), SQLiteSettings(), name="orders").close()
        content = self._written()
        self.assertIn("Closing database backend (database=orders)", content)
        self.assertIn("Database backend closed (database=orders)", content)

    def test_failed_backend_close_is_an_error_record_naming_the_database(self) -> None:
        backend = BackendFake(CursorFake(), close_failure=RuntimeError("private-canary"))
        with self.assertRaises(DatabaseError):
            Database(backend, SQLiteSettings(), name="orders").close()
        content = self._written()
        self.assertIn("Database backend close failed (database=orders; error_type=RuntimeError)", content)
        self.assertNotIn("private-canary", content)


if __name__ == "__main__":
    unittest.main()
