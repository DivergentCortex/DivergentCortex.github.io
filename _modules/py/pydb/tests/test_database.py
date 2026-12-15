"""Query consumer contract against pure transaction fixtures, not a DB client."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path, join_path

add_module_path()

from pydb import (
    DatabaseConnectError,
    DatabaseError,
    DatabaseSettings,
    DuplicateColumnError,
    ReadOnlyViolation,
    RowLimitExceeded,
)
from pydb.database import Database
from pydb.tests.fakes import BackendFake, CursorFake
from pylogger import close_log, init_log


class DatabaseTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "db.test.log"))

    def test_query_preserves_columns_binds_values_and_logs_metrics(self) -> None:
        cursor = CursorFake([(("sql_field", "SQL_NAME"), [(1, "kept")])])
        backend = BackendFake(cursor)
        database = Database(backend, DatabaseSettings(max_rows=2))
        with patch("pydb.database.time.monotonic", side_effect=[10.0, 10.125]):
            rows = database.query("named-read", "SELECT sql_field, SQL_NAME FROM private_sql_name", ("private-canary-value",))
        self.assertEqual(rows, [{"sql_field": 1, "SQL_NAME": "kept"}])
        self.assertEqual(cursor.calls[0], (
            "SELECT sql_field, SQL_NAME FROM private_sql_name", ("private-canary-value",),
        ))
        self.assertEqual(backend.events, [("borrow", True, False), "commit", "release"])
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("name=named-read; params=1", content)
        self.assertIn("duration_ms=125.0", content)
        self.assertNotIn("private-canary-value", content)
        self.assertNotIn("private_sql_name", content)

    def test_query_limit_overflow_is_not_a_truncated_success(self) -> None:
        backend = BackendFake(CursorFake([(("sql_field",), [(1,), (2,), (3,)])]))
        database = Database(backend, DatabaseSettings(max_rows=2))
        with self.assertRaises(RowLimitExceeded):
            database.query("read", "SELECT sql_field")
        self.assertEqual(backend.events[-2:], ["rollback", "release"])

    def test_duplicate_columns_fail_before_dictionary_projection(self) -> None:
        backend = BackendFake(CursorFake([(("sql_field", "sql_field"), [(1, 2)])]))
        with self.assertRaises(DuplicateColumnError):
            Database(backend, DatabaseSettings()).query("read", "SELECT sql_field")
        self.assertIn("rollback", backend.events)

    def test_page_metadata_is_transported_from_sql_in_one_snapshot(self) -> None:
        cursor = CursorFake([
            (("returned", "available", "complete"), [(1, 7, False)]),
            (("sql_field",), [(9,)]),
        ])
        backend = BackendFake(cursor)
        page = Database(backend, DatabaseSettings(max_rows=2)).query_page("page", "SELECT sql_field", limit=2)
        self.assertEqual((page.rows, page.returned, page.available, page.complete), ([{"sql_field": 9}], 1, 7, False))
        self.assertEqual(backend.events, [("borrow", True, True), "commit", "release"])
        self.assertEqual(len(cursor.calls), 2)
        self.assertIn("AS complete", cursor.calls[0][0])
        self.assertEqual(cursor.calls[0][1], (2,))
        self.assertEqual(cursor.calls[1], ("SELECT sql_field", ()))

    def test_empty_page_is_an_explicit_complete_result(self) -> None:
        backend = BackendFake(CursorFake([
            (("returned", "available", "complete"), [(0, 0, 1)]),
            (("sql_field",), []),
        ]))
        page = Database(backend, DatabaseSettings()).query_page("page", "SELECT sql_field")
        self.assertEqual((page.rows, page.returned, page.available, page.complete), ([], 0, 0, True))

    def test_inconsistent_metadata_is_not_silent_success(self) -> None:
        for returned, available, complete in ((2, 2, True), (-1, 2, False), (1, 0, False), (1, 7, True)):
            backend = BackendFake(CursorFake([
                (("returned", "available", "complete"), [(returned, available, complete)]),
                (("sql_field",), [(9,)]),
            ]))
            with self.assertRaises(DatabaseError):
                Database(backend, DatabaseSettings()).query_page("page", "SELECT sql_field")
            self.assertIn("rollback", backend.events)

    def test_read_only_refusal_never_borrows_a_connection(self) -> None:
        backend = BackendFake(CursorFake())
        with self.assertRaises(ReadOnlyViolation):
            Database(backend, DatabaseSettings()).execute("write", "UPDATE named_view SET x = %s", (1,))
        self.assertEqual(backend.events, [])
        self.assertEqual(backend.cursor.calls, [])

    def test_writer_returns_driver_rowcount_after_commit(self) -> None:
        backend = BackendFake(CursorFake(rowcount=4))
        count = Database(backend, DatabaseSettings(), read_only=False).execute("write", "UPDATE named_view SET x = %s", (1,))
        self.assertEqual(count, 4)
        self.assertEqual(backend.events, [("borrow", False, False), "commit", "release"])
        self.assertEqual(backend.cursor.calls[0][1], (1,))

    def test_driver_failure_is_sanitized_and_transaction_released(self) -> None:
        backend = BackendFake(CursorFake(failure=RuntimeError("private-canary-dsn")))
        with self.assertRaises(DatabaseError) as caught:
            Database(backend, DatabaseSettings()).query("read", "SELECT sql_field")
        self.assertNotIn("private-canary-dsn", str(caught.exception))
        self.assertEqual(backend.events[-2:], ["rollback", "release"])
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("Operation failed", content)
        self.assertNotIn("private-canary-dsn", content)

    def test_closed_database_cannot_borrow_and_close_is_idempotent(self) -> None:
        backend = BackendFake(CursorFake())
        database = Database(backend, DatabaseSettings())
        database.close()
        database.close()
        self.assertEqual(backend.events, ["close"])
        with self.assertRaises(DatabaseConnectError):
            database.query("read", "SELECT sql_field")

    def test_context_cleanup_failure_preserves_original_exception(self) -> None:
        backend = BackendFake(CursorFake(), close_failure=RuntimeError("private-canary-dsn"))
        with self.assertRaisesRegex(ValueError, "original"), Database(backend, DatabaseSettings()):
            raise ValueError("original")
        with self.assertRaises(DatabaseError), Database(backend, DatabaseSettings()):
            pass

    def test_scoped_transaction_uses_one_lease_and_invalidates_cursor(self) -> None:
        cursor = CursorFake([(("SQL_NAME",), [(1,), (2,)])], rowcount=2)
        backend = BackendFake(cursor)
        database = Database(backend, DatabaseSettings(), read_only=False)
        with database.transaction("claim") as scoped:
            scoped.execute("lock", "SELECT SQL_NAME FOR UPDATE", ("private-canary",))
            self.assertEqual(scoped.rowcount, 2)
            self.assertEqual(scoped.fetchone(), {"SQL_NAME": 1})
            self.assertEqual(scoped.fetchall(), [{"SQL_NAME": 2}])
            self.assertIsNone(scoped.fetchone())
            scoped.execute("event", "UPDATE event SET state=%s", ("done",))
            self.assertFalse(hasattr(scoped, "connection"))
        self.assertEqual(backend.events, [("borrow", False, False), "commit", "release"])
        with self.assertRaises(DatabaseConnectError):
            scoped.execute("expired", "SELECT SQL_NAME")
        with self.assertRaises(DatabaseConnectError):
            scoped.fetchall()
        content = next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")
        self.assertIn("name=lock; params=1", content)
        self.assertIn("Database transaction committed; name=claim", content)
        self.assertNotIn("private-canary", content)
        self.assertNotIn("FOR UPDATE", content)

    def test_scoped_transaction_refuses_reader_and_closed_database(self) -> None:
        backend = BackendFake(CursorFake())
        database = Database(backend, DatabaseSettings())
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
            with self.assertRaises(expected), Database(backend, DatabaseSettings(), read_only=False).transaction("body"):
                raise failure
            self.assertEqual(backend.events, [("borrow", False, False), "rollback", "release"])

    def test_caught_statement_failure_cannot_commit(self) -> None:
        backend = BackendFake(CursorFake(failure=RuntimeError("private-canary")))
        database = Database(backend, DatabaseSettings(), read_only=False)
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
                Database(backend, DatabaseSettings(max_rows=2), read_only=False).transaction("bounded") as scoped,
            ):
                scoped.execute("result", "SELECT sql_field")
            self.assertIn("rollback", backend.events)

    def test_read_only_scope_binds_without_execution_and_preserves_status(self) -> None:
        raw = CursorFake(statusmessage="SELECT 1", bound_sql="SELECT 'private-canary'")
        backend = BackendFake(raw)
        database = Database(backend, DatabaseSettings())
        with database.transaction("verify", read_only=True) as cursor:
            self.assertEqual(cursor.bind("SELECT %s", ("private-canary",)), raw.bound_sql)
            self.assertEqual(raw.calls, [])
            self.assertEqual(raw.bindings, [("SELECT %s", ("private-canary",))])
            cursor.execute("run", "SELECT %s", ("private-canary",))
            self.assertEqual(cursor.statusmessage, "SELECT 1")
        self.assertEqual(backend.events, [("borrow", True, True), "commit", "release"])
        for operation in (lambda: cursor.bind("SELECT 1"), lambda: cursor.statusmessage):
            with self.assertRaises(DatabaseConnectError):
                operation()
        content = next(Path(self.directory.name).glob("*.log")).read_text()
        self.assertNotIn("private-canary", content)
        self.assertNotIn("SELECT", content)

    def test_bind_failure_is_sanitized_and_prevents_commit(self) -> None:
        raw = CursorFake(failure=RuntimeError("private-canary"))
        backend = BackendFake(raw)
        with self.assertRaises(DatabaseError), Database(backend, DatabaseSettings()).transaction("bind", read_only=True) as cursor:
            with self.assertRaises(DatabaseError) as caught:
                cursor.bind("SELECT %s", ("private-canary",))
            self.assertNotIn("private-canary", str(caught.exception))
        self.assertEqual(raw.calls, [])
        self.assertEqual(backend.events[-2:], ["rollback", "release"])

    def test_sqlstate_survives_canonical_classification(self) -> None:
        from pydb.errors import InvalidStatement, StatementTimeout, classify_error
        from pyerrors import ErrorCode
        from pyerrors import classify_error as public_classification

        class DriverFailure(Exception):
            sqlstate: str = ""

        for state, kind, code in (
            ("25006", ReadOnlyViolation, ErrorCode.FORBIDDEN),
            ("42501", ReadOnlyViolation, ErrorCode.FORBIDDEN),
            ("57014", StatementTimeout, ErrorCode.TIMEOUT),
            ("08006", DatabaseConnectError, ErrorCode.DEPENDENCY_UNAVAILABLE),
            ("42601", InvalidStatement, ErrorCode.INVALID_PARAMETER),
            ("23505", DatabaseError, ErrorCode.INTERNAL_ERROR),
        ):
            with self.subTest(state=state):
                error = DriverFailure("private-canary")
                error.sqlstate = state
                result = classify_error(error)
                self.assertIsInstance(result, kind)
                self.assertEqual(result.sqlstate, state)
                self.assertEqual(public_classification(result).code, code)
                self.assertNotIn("private-canary", str(result))
        self.assertIsNone(classify_error(RuntimeError()).sqlstate)

    def test_sqlite_zero_minimum_and_read_only_use_fake_driver_only(self) -> None:
        from unittest.mock import MagicMock

        from pydb.errors import InvalidStatement
        from pydb.sqlite import SQLiteBackend

        settings = DatabaseSettings(pool_min=0, pool_max=1)
        initial, first, second = (MagicMock() for _ in range(3))
        with patch("pydb.sqlite.sqlite3.connect", side_effect=[initial, first, second]) as connect:
            backend = SQLiteBackend("fake-only.db", settings, read_only=False)
            initial.close.assert_called_once()
            self.assertEqual(backend._connections, set())
            with backend.transaction(read_only=True, snapshot=True) as cursor:
                first.execute.assert_any_call("PRAGMA query_only=ON")
                self.assertIsNone(cursor.statusmessage)
                with self.assertRaises(InvalidStatement):
                    cursor.bind("SELECT ?", (1,))
            first.commit.assert_called_once()
            first.close.assert_called_once()
            self.assertEqual(backend._idle, [])
            with self.assertRaises(ValueError), backend.transaction(read_only=False, snapshot=False):
                second.execute.assert_any_call("PRAGMA query_only=OFF")
                raise ValueError("rollback")
            second.rollback.assert_called_once()
            second.close.assert_called_once()
            self.assertEqual(connect.call_count, 3)
            self.assertEqual(backend._connections, set())
            backend.close()


if __name__ == "__main__":
    unittest.main()
