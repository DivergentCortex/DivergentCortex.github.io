"""Real disposable SQLite tests for the authorized SQLite runner only.

Native execution waits on the operator's choice of authorized runner. The registered
pysqlite-contract suite does not run this file; it ships unrun so the proof
path is ready when the operator names the authorized runner.
"""
from __future__ import annotations

import sqlite3
from collections.abc import Iterator
from pathlib import Path

import pytest

from pylogger import close_log, init_log
from pypaths import join_path
from pysqlite.database import Database
from pysqlite.errors import (
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    ReadOnlyViolation,
    RowLimitExceeded,
    StatementTimeout,
)
from pysqlite.settings import load_settings
from pysqlite.sqlite import SQLiteBackend


@pytest.fixture
def databases(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[tuple[Database, Database]]:
    # test_duplicate_columns_overflow_errors_and_logs reads back a debug record, which the file gate
    # drops unless the log is opened at debug.
    init_log(join_path(tmp_path, "pysqlite.test.log"), level="debug")
    for key, value in (
        ("PYSQLITE_POOL_MAX", "1"), ("PYSQLITE_POOL_TIMEOUT_S", "0.05"),
        ("PYSQLITE_STATEMENT_TIMEOUT_MS", "50"), ("PYSQLITE_BUSY_MS", "20"),
        ("PYSQLITE_MAX_ROWS", "3"), ("PYSQLITE_PAGE_LIMIT", "2"),
    ):
        monkeypatch.setenv(key, value)
    settings = load_settings()
    path = join_path(tmp_path, "fixture ?#.db")
    writer = Database(SQLiteBackend(path, settings, read_only=False, create=True), settings, read_only=False)
    reader: Database | None = None
    try:
        writer.execute("create", "CREATE TABLE pysqlite_fixture(id integer primary key, sql_field text)")
        writer.execute("seed", "INSERT INTO pysqlite_fixture VALUES (?,?),(?,?),(?,?)", (1, "one", 2, "two", 3, "three"))
        reader = Database(SQLiteBackend(path, settings, read_only=True), settings)
        yield writer, reader
    finally:
        if reader is not None:
            reader.close()
        writer.close()
        close_log()


def test_binding_names_and_sql_completeness(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    assert reader.query("binding", 'SELECT ? AS "SQL_NAME"', ("private-canary",)) == [{"SQL_NAME": "private-canary"}]
    page = reader.query_page("page", "SELECT id FROM pysqlite_fixture ORDER BY id")
    assert page.rows == [{"id": 1}, {"id": 2}]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    page = reader.query_page("mapping", "SELECT id FROM pysqlite_fixture WHERE id=:id", {"id": 1})
    assert (page.rows, page.returned, page.available, page.complete) == ([{"id": 1}], 1, 1, True)
    page = reader.query_page("empty", "SELECT id FROM pysqlite_fixture WHERE id=?", (99,))
    assert (page.rows, page.returned, page.available, page.complete) == ([], 0, 0, True)


def test_read_only_enforced_by_transport(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with pytest.raises(ReadOnlyViolation):
        reader.execute("delete", "DELETE FROM pysqlite_fixture")
    with pytest.raises(ReadOnlyViolation), reader.backend.transaction(read_only=False) as cursor:
        cursor.execute("DELETE FROM pysqlite_fixture", ())
    with pytest.raises(ReadOnlyViolation), writer.backend.transaction(read_only=True) as cursor:
        cursor.execute("DELETE FROM pysqlite_fixture", ())
    assert reader.query("preserved", "SELECT id FROM pysqlite_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_rollback_release_pool_timeout_and_config(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with pytest.raises(ValueError), writer.backend.transaction(read_only=False) as cursor:
        cursor.execute("UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("rolled-back", 1))
        raise ValueError("rollback-test")
    assert reader.query("rollback", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,)) == [{"sql_field": "one"}]
    with reader.backend.transaction(read_only=True) as cursor:
        cursor.execute("PRAGMA busy_timeout", ())
        assert cursor.fetchmany(1) == [(20,)]
        with pytest.raises(StatementTimeout):
            reader.query("exhausted", "SELECT id FROM pysqlite_fixture")
    assert reader.query("released", "SELECT id FROM pysqlite_fixture WHERE id=?", (1,)) == [{"id": 1}]


def test_lock_timeout_and_progress_deadline(databases: tuple[Database, Database], tmp_path: Path) -> None:
    from contextlib import closing

    _, reader = databases
    with closing(sqlite3.connect(join_path(tmp_path, "fixture ?#.db"), isolation_level=None)) as locker:
        try:
            locker.execute("BEGIN EXCLUSIVE")
            with pytest.raises(StatementTimeout):
                reader.query("locked", "SELECT id FROM pysqlite_fixture")
        finally:
            locker.rollback()
    with pytest.raises(StatementTimeout):
        reader.query(
            "deadline", "WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n WHERE x<100000000) SELECT sum(x) FROM n",
        )


def test_duplicate_columns_overflow_errors_and_logs(databases: tuple[Database, Database], tmp_path: Path) -> None:
    _, reader = databases
    with pytest.raises(DuplicateColumnError):
        reader.query("duplicate", "SELECT 1 AS same, 2 AS same")
    with pytest.raises(RowLimitExceeded):
        reader.query("overflow", "SELECT id FROM pysqlite_fixture UNION ALL SELECT 4")
    with pytest.raises(DatabaseError):
        reader.query("multiple", "SELECT 1; SELECT 2")
    reader.query("canary", "SELECT ? AS sql_field", ("private-canary",))
    content = "\n".join(path.read_text() for path in tmp_path.glob("*.log"))
    assert "name=canary; params=1" in content
    assert "duration_ms=" in content
    assert "private-canary" not in content


def test_missing_file_not_created_and_close_is_final(tmp_path: Path) -> None:
    init_log(join_path(tmp_path, "pysqlite.test.log"))
    settings = load_settings()
    path = join_path(tmp_path, "missing.db")
    try:
        with pytest.raises(DatabaseConnectError):
            SQLiteBackend(path, settings, read_only=True)
        with pytest.raises(DatabaseConnectError):
            SQLiteBackend(path, settings, read_only=False)
        assert not Path(path).exists()
        connection = sqlite3.connect(path)
        connection.close()
        database = Database(SQLiteBackend(path, settings, read_only=True), settings)
        database.close()
        database.close()
        with pytest.raises(DatabaseConnectError):
            database.query("closed", "SELECT 1")
    finally:
        close_log()


def test_page_snapshot_survives_commit_between_statements(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    from contextlib import closing

    writer, reader = databases
    with closing(sqlite3.connect(join_path(tmp_path, "fixture ?#.db"))) as setup:
        setup.execute("PRAGMA journal_mode=WAL")
    sql = "SELECT id, sql_field FROM pysqlite_fixture ORDER BY id"
    committed: list[bool] = []
    errors: list[str] = []

    def concurrent_commit(statement: str) -> None:
        if statement == sql:
            try:
                writer.execute("between-statements", "INSERT INTO pysqlite_fixture VALUES (?,?)", (0, "new"))
                committed.append(True)
            except Exception as error:  # noqa: BLE001 - trace callbacks swallow exceptions
                errors.append(type(error).__name__)

    connection = reader.backend._idle[0]
    connection.set_trace_callback(concurrent_commit)
    try:
        page = reader.query_page("snapshot-page", sql)
    finally:
        connection.set_trace_callback(None)
    assert errors == []
    assert committed == [True]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    assert page.rows == [{"id": 1, "sql_field": "one"}, {"id": 2, "sql_field": "two"}]


def test_public_registry_uses_actual_read_only_file(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    from pysqlite.runtime import close_db, get_db, init_db

    database = init_db(join_path(tmp_path, "fixture ?#.db"), name="registry-probe")
    try:
        assert get_db("registry-probe") is database
        assert database.query("registry", "SELECT id FROM pysqlite_fixture WHERE id=?", (1,)) == [{"id": 1}]
    finally:
        close_db("registry-probe")
    with pytest.raises(DatabaseConnectError):
        get_db("registry-probe")


def test_rollback_failure_preserves_original_and_closes_backend(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    from typing import Any
    from unittest.mock import patch

    class RollbackFailure(sqlite3.Connection):
        def rollback(self) -> None:
            raise sqlite3.OperationalError("private-rollback-canary")

    original = sqlite3.connect

    def connect(*args: Any, **kwargs: Any) -> sqlite3.Connection:
        return original(*args, factory=RollbackFailure, **kwargs)

    _, reader = databases
    with patch("pysqlite.sqlite.sqlite3.connect", side_effect=connect):
        backend = SQLiteBackend(join_path(tmp_path, "fixture ?#.db"), reader.settings, read_only=True)
    try:
        with pytest.raises(ValueError, match="original"), backend.transaction(read_only=True) as cursor:
            cursor.execute("SELECT id FROM pysqlite_fixture", ())
            raise ValueError("original")
        with pytest.raises(DatabaseConnectError), backend.transaction(read_only=True):
            pass
        content = "\n".join(path.read_text() for path in tmp_path.glob("*.log"))
        assert "SQLite backend closed to new leases after a failed rollback (file=fixture ?#.db" in content
        assert "private-rollback-canary" not in content
    finally:
        backend.close()


def test_caller_transaction_commit_ddl_and_rollback(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with writer.transaction("atomic-event") as cursor:
        cursor.execute("claim", "SELECT id FROM pysqlite_fixture WHERE id=?", (1,))
        assert cursor.fetchone() == {"id": 1}
        cursor.execute("ddl", "CREATE TABLE pysqlite_transaction_event(id integer)")
        cursor.execute("event", "INSERT INTO pysqlite_transaction_event VALUES (?)", (1,))
        assert cursor.rowcount == 1
    assert writer.query("event", "SELECT id FROM pysqlite_transaction_event") == [{"id": 1}]
    with pytest.raises(DatabaseError), writer.transaction("rollback") as cursor:
        cursor.execute("update", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("rollback", 1))
        cursor.execute("ddl", "CREATE TABLE pysqlite_rollback_event(id integer)")
        cursor.execute("fail", "SELECT missing_column FROM pysqlite_fixture")
    assert reader.query("preserved", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,)) == [{"sql_field": "one"}]
    assert writer.query("ddl-rollback", "SELECT name FROM sqlite_master WHERE name=?", ("pysqlite_rollback_event",)) == []
    with pytest.raises(ReadOnlyViolation), reader.transaction("reader"):
        pytest.fail("Reader acquired a writer transaction")


def test_caller_transaction_holds_writer_lock_across_statements(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    writer, _ = databases
    backend = SQLiteBackend(join_path(tmp_path, "fixture ?#.db"), writer.settings, read_only=False)
    contender = Database(backend, writer.settings, read_only=False)
    try:
        with writer.transaction("lock-owner") as cursor:
            cursor.execute("claim", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("held", 1))
            cursor.execute("read", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,))
            assert cursor.fetchall() == [{"sql_field": "held"}]
            with pytest.raises(StatementTimeout), contender.transaction("blocked") as other:
                other.execute("write", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("blocked", 1))
        with contender.transaction("released") as other:
            other.execute("write", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("released", 1))
            assert other.rowcount == 1
    finally:
        contender.close()


def test_r4_read_only_scope_preserves_one_snapshot_and_refuses_writes(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    from contextlib import closing

    writer, reader = databases
    with closing(sqlite3.connect(join_path(tmp_path, "fixture ?#.db"))) as setup:
        setup.execute("PRAGMA journal_mode=WAL")
    with reader.transaction("snapshot", read_only=True) as cursor:
        cursor.execute("before", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,))
        assert cursor.fetchone() == {"sql_field": "one"}
        writer.execute("concurrent", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("changed", 1))
        cursor.execute("after", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,))
        assert cursor.fetchone() == {"sql_field": "one"}
    with pytest.raises(ReadOnlyViolation), writer.transaction("read-only", read_only=True) as cursor:
        cursor.execute("refused", "DELETE FROM pysqlite_fixture")
    assert reader.query("preserved", "SELECT id FROM pysqlite_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_writer_scope_takes_the_write_lock_before_its_first_read(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    writer, reader = databases
    backend = SQLiteBackend(join_path(tmp_path, "fixture ?#.db"), writer.settings, read_only=False)
    contender = Database(backend, writer.settings, read_only=False)
    try:
        with writer.transaction("reads-first") as cursor:
            cursor.execute("read", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,))
            assert cursor.fetchall() == [{"sql_field": "one"}]
            with pytest.raises(StatementTimeout), contender.transaction("blocked") as other:
                other.execute("write", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("blocked", 1))
            cursor.execute("write", "UPDATE pysqlite_fixture SET sql_field=? WHERE id=?", ("after-read", 1))
            assert cursor.rowcount == 1
    finally:
        contender.close()
    assert reader.query("committed", "SELECT sql_field FROM pysqlite_fixture WHERE id=?", (1,)) == [
        {"sql_field": "after-read"}
    ]


def test_r4_zero_minimum_closes_sqlite_leases(
    databases: tuple[Database, Database], tmp_path: Path, monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("PYSQLITE_POOL_MIN", "0")
    settings = load_settings()
    backend = SQLiteBackend(join_path(tmp_path, "fixture ?#.db"), settings, read_only=True)
    try:
        assert not backend._connections
        with backend.transaction(read_only=True) as cursor:
            connection = cursor._cursor.connection
            cursor.execute("SELECT id FROM pysqlite_fixture WHERE id=?", (1,))
            assert cursor.fetchmany(1) == [(1,)]
        with pytest.raises(sqlite3.ProgrammingError):
            connection.execute("SELECT 1")
        assert not backend._connections and not backend._idle
        with pytest.raises(ValueError), backend.transaction(read_only=True) as cursor:
            next_connection = cursor._cursor.connection
            assert next_connection is not connection
            raise ValueError("rollback")
        with pytest.raises(sqlite3.ProgrammingError):
            next_connection.execute("SELECT 1")
        assert not backend._connections and not backend._idle
    finally:
        backend.close()
