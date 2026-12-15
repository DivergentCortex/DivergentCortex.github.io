"""Execute only through Cortex-PG's reviewed pydb-postgres disposable suite."""
from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path
from unittest.mock import patch

import psycopg
import pytest
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier
from pyconfig import require_env
from pydb.database import Database
from pydb.errors import (
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    InvalidStatement,
    ReadOnlyViolation,
    RowLimitExceeded,
    StatementTimeout,
)
from pydb.postgres import PostgresBackend, SecretConnection
from pydb.settings import load_settings
from pylogger import close_log, init_log
from pypaths import join_path
from pysecrets.tests.fakes import FakeBackend

_READER = "pydb-test/reader"
_WRITER = "pydb-test/writer"
_CANARY = "private-pydb-canary"


@pytest.fixture
def databases(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[tuple[Database, Database]]:
    init_log(join_path(tmp_path, "pydb.test.log"))
    init_log(join_path(tmp_path, "pysecrets.test.log"), target_name="pysecrets")
    monkeypatch.setattr("pysecrets.audit._initialized", True)
    monkeypatch.setattr("pysecrets.audit._hardened", True)
    for key, value in (
        ("PYDB_POOL_MIN", "1"), ("PYDB_POOL_MAX", "1"),
        ("PYDB_POOL_TIMEOUT_S", "0.2"), ("PYDB_STATEMENT_TIMEOUT_MS", "100"),
        ("PYDB_MAX_ROWS", "3"), ("PYDB_PAGE_LIMIT", "2"),
    ):
        monkeypatch.setenv(key, value)
    reader_role = require_env("CORTEX_TEST_READER")
    writer_role = require_env("CORTEX_TEST_WRITER")
    vault = FakeBackend()
    for name, role in ((_READER, reader_role), (_WRITER, writer_role)):
        info = make_conninfo(
            host=require_env("PGHOST"), port=require_env("PGPORT"),
            dbname=require_env("PGDATABASE"), user=role,
        )
        vault.set(name, info.encode(), {})
    monkeypatch.setattr("pysecrets.credentials._backend_instance", vault)
    settings = load_settings()
    writer = Database(PostgresBackend(_WRITER, settings, read_only=False), settings, read_only=False)
    reader: Database | None = None
    try:
        writer.execute("fixture-create", "CREATE TABLE pydb_fixture(id integer primary key, sql_field text)")
        writer.execute("fixture-seed", "INSERT INTO pydb_fixture VALUES (%s,%s),(%s,%s),(%s,%s)",
                       (1, "one", 2, "two", 3, "three"))
        writer.execute("fixture-grant", SQL("GRANT SELECT ON pydb_fixture TO {}").format(Identifier(reader_role)).as_string())
        reader = Database(PostgresBackend(_READER, settings, read_only=True), settings)
        yield writer, reader
    finally:
        if reader is not None:
            reader.close()
        writer.execute("fixture-drop", "DROP TABLE IF EXISTS pydb_fixture")
        writer.close()
        close_log()
        close_log("pysecrets")


def test_binding_keys_and_sql_completeness(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    assert reader.query("binding", 'SELECT %s::text AS "SQL_NAME"', (_CANARY,)) == [{"SQL_NAME": _CANARY}]
    page = reader.query_page("page", "SELECT id, sql_field FROM pydb_fixture ORDER BY id")
    assert page.rows == [{"id": 1, "sql_field": "one"}, {"id": 2, "sql_field": "two"}]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    empty = reader.query_page("empty", "SELECT id FROM pydb_fixture WHERE id=%(id)s", {"id": 9})
    assert (empty.rows, empty.returned, empty.available, empty.complete) == ([], 0, 0, True)
    page = reader.query_page("all", "SELECT id FROM pydb_fixture ORDER BY id", limit=3)
    assert (page.returned, page.available, page.complete) == (3, 3, True)


def test_reader_role_refuses_writes(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    with pytest.raises(ReadOnlyViolation):
        reader.execute("write", "DELETE FROM pydb_fixture")
    with pytest.raises(ReadOnlyViolation), reader.backend.transaction(read_only=False, snapshot=False) as cursor:
        cursor.execute("DELETE FROM pydb_fixture", ())
    assert reader.query("unchanged", "SELECT id FROM pydb_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_rollback_and_snapshot(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with pytest.raises(ValueError), writer.backend.transaction(read_only=False, snapshot=False) as cursor:
        cursor.execute("UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("rolled-back", 1))
        raise ValueError("rollback-test")
    with reader.backend.transaction(read_only=True, snapshot=True) as cursor:
        cursor.execute("SELECT sql_field FROM pydb_fixture WHERE id=%s", (1,))
        assert cursor.fetchmany(1) == [("one",)]
        writer.execute("concurrent-write", "UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("changed", 1))
        cursor.execute("SELECT sql_field FROM pydb_fixture WHERE id=%s", (1,))
        assert cursor.fetchmany(1) == [("one",)]
    assert reader.query("new-snapshot", "SELECT sql_field FROM pydb_fixture WHERE id=%s", (1,)) == [{"sql_field": "changed"}]


def test_timeout_exhaustion_release_and_close(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    with pytest.raises(StatementTimeout):
        reader.query("deadline", "SELECT pg_sleep(%s)", (1,))
    with reader.backend.transaction(read_only=True, snapshot=False), pytest.raises(StatementTimeout):
        reader.query("exhaustion", "SELECT id FROM pydb_fixture")
    assert reader.query("released", "SELECT id FROM pydb_fixture WHERE id=%s", (1,)) == [{"id": 1}]
    for sql, failure in (
        ("SELECT 1 AS same, 2 AS same", DuplicateColumnError),
        ("SELECT 1; SELECT 2", InvalidStatement),
        ("SELECT id FROM generate_series(1,4) AS id", RowLimitExceeded),
        ("SELECT missing_column FROM pydb_fixture", DatabaseError),
    ):
        with pytest.raises(failure):
            reader.query("failure", sql)
    reader.close()
    reader.close()
    with pytest.raises(DatabaseConnectError):
        reader.query("closed", "SELECT id FROM pydb_fixture")


def test_secret_resolution_and_safe_logs(
    databases: tuple[Database, Database], tmp_path: Path, caplog: pytest.LogCaptureFixture,
) -> None:
    _, reader = databases
    reader.query("canary", "SELECT %s::text AS sql_field", (_CANARY,))
    with (
        patch("pydb.postgres.get_secret", side_effect=RuntimeError(_CANARY)),
        pytest.raises(DatabaseConnectError) as caught,
    ):
        SecretConnection.connect(secret_name=_READER)
    assert _CANARY not in str(caught.value)
    with (
        patch.object(psycopg.Connection, "connect", side_effect=RuntimeError(_CANARY)),
        pytest.raises(DatabaseConnectError),
    ):
        SecretConnection.connect(secret_name=_READER)
    content = "\n".join(path.read_text() for path in tmp_path.glob("*.log"))
    assert "name=canary; params=1" in content
    assert "duration_ms=" in content
    assert "event=reveal" in content
    assert _CANARY not in content + caplog.text
    assert "host=" not in content + caplog.text


def test_page_snapshot_survives_commit_between_statements(databases: tuple[Database, Database]) -> None:
    from pydb.postgres import PostgresCursor
    from pydb.statements import Params

    writer, reader = databases
    original = PostgresCursor.execute
    committed: list[bool] = []

    def execute(cursor: PostgresCursor, sql: str, params: Params) -> None:
        original(cursor, sql, params)
        if "AS complete" in sql:
            writer.execute("between-statements", "INSERT INTO pydb_fixture VALUES (%s,%s)", (0, "new"))
            committed.append(True)

    with patch.object(PostgresCursor, "execute", execute):
        page = reader.query_page("snapshot-page", "SELECT id, sql_field FROM pydb_fixture ORDER BY id")
    assert committed == [True]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    assert page.rows == [{"id": 1, "sql_field": "one"}, {"id": 2, "sql_field": "two"}]


def test_public_registry_uses_actual_secret_named_pool(databases: tuple[Database, Database]) -> None:
    from pydb.runtime import close_db, get_db, init_db

    database = init_db("postgres", secret_name=_READER, name="registry-probe")
    try:
        assert get_db("registry-probe") is database
        assert database.query("registry", "SELECT id FROM pydb_fixture WHERE id=%s", (1,)) == [{"id": 1}]
    finally:
        close_db("registry-probe")
    with pytest.raises(DatabaseConnectError):
        get_db("registry-probe")


def test_caller_transaction_commit_ddl_and_rollback(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with writer.transaction("atomic-event") as cursor:
        cursor.execute("claim", "SELECT id FROM pydb_fixture WHERE id=%s FOR UPDATE", (1,))
        assert cursor.fetchone() == {"id": 1}
        cursor.execute("ddl", "CREATE TABLE pydb_transaction_event(id integer)")
        cursor.execute("event", "INSERT INTO pydb_transaction_event VALUES (%s)", (1,))
        assert cursor.rowcount == 1
    try:
        assert writer.query("event", "SELECT id FROM pydb_transaction_event") == [{"id": 1}]
        with pytest.raises(DatabaseError), writer.transaction("rollback") as cursor:
            cursor.execute("update", "UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("rollback", 1))
            cursor.execute("ddl", "CREATE TABLE pydb_rollback_event(id integer)")
            cursor.execute("fail", "SELECT missing_column FROM pydb_fixture")
        assert reader.query("preserved", "SELECT sql_field FROM pydb_fixture WHERE id=%s", (1,)) == [{"sql_field": "one"}]
        assert writer.query("ddl-rollback", "SELECT to_regclass(%s) AS relation", ("pydb_rollback_event",)) == [{"relation": None}]
        with pytest.raises(ReadOnlyViolation), reader.transaction("reader"):
            pytest.fail("Reader acquired a writer transaction")
    finally:
        writer.execute("drop-event", "DROP TABLE pydb_transaction_event")


def test_caller_transaction_holds_row_lock_across_statements(databases: tuple[Database, Database]) -> None:
    writer, _ = databases
    contender = Database(PostgresBackend(_WRITER, writer.settings, read_only=False), writer.settings, read_only=False)
    try:
        with writer.transaction("lock-owner") as cursor:
            cursor.execute("claim", "SELECT id FROM pydb_fixture WHERE id=%s FOR UPDATE", (1,))
            assert cursor.fetchall() == [{"id": 1}]
            cursor.execute("event", "UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("held", 1))
            with contender.transaction("skip-locked") as other:
                other.execute("skip", "SELECT id FROM pydb_fixture WHERE id=%s FOR UPDATE SKIP LOCKED", (1,))
                assert other.fetchall() == []
        with contender.transaction("released") as other:
            other.execute("claim", "SELECT id FROM pydb_fixture WHERE id=%s FOR UPDATE SKIP LOCKED", (1,))
            assert other.fetchall() == [{"id": 1}]
    finally:
        contender.close()


def test_r4_binding_is_driver_adapted_without_execution_or_logs(
    databases: tuple[Database, Database], tmp_path: Path,
) -> None:
    _, reader = databases
    value = "private-bind-canary'; SELECT 99; --"
    sql = "SELECT %(value)s::text AS sql_field, %(empty)s::text AS empty"
    params = {"value": value, "empty": None}
    with reader.transaction("verify-then-read", read_only=True) as cursor:
        bound = cursor.bind(sql, params)
        assert "'private-bind-canary''; SELECT 99; --'" in bound
        assert "NULL" in bound
        assert cursor.statusmessage is None
        cursor.execute("parameterized", sql, params)
        assert cursor.fetchall() == [{"sql_field": value, "empty": None}]
        cursor.execute("bound-equivalent", bound)
        assert cursor.fetchall() == [{"sql_field": value, "empty": None}]
        assert cursor.statusmessage == "SELECT 1"
    content = "\n".join(path.read_text() for path in tmp_path.glob("*.log"))
    assert "private-bind-canary" not in content
    assert bound not in content


def test_r4_read_only_scope_pins_connection_snapshot_and_refuses_writes(
    databases: tuple[Database, Database],
) -> None:
    writer, reader = databases
    with reader.transaction("snapshot", read_only=True) as cursor:
        cursor.execute("before", "SELECT pg_backend_pid() AS pid, sql_field FROM pydb_fixture WHERE id=%s", (1,))
        before = cursor.fetchone()
        writer.execute("concurrent", "UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("changed", 1))
        cursor.execute("after", "SELECT pg_backend_pid() AS pid, sql_field FROM pydb_fixture WHERE id=%s", (1,))
        assert cursor.fetchone() == before
        assert before is not None and before["sql_field"] == "one"
    with pytest.raises(ReadOnlyViolation) as caught, writer.transaction("read-only-writer", read_only=True) as cursor:
        cursor.execute("refused", "DELETE FROM pydb_fixture")
    assert caught.value.sqlstate == "25006"
    assert reader.query("preserved", "SELECT id FROM pydb_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_r4_zero_minimum_closes_each_physical_lease(
    databases: tuple[Database, Database], monkeypatch: pytest.MonkeyPatch,
) -> None:
    _, reader = databases
    monkeypatch.setenv("PYDB_POOL_MIN", "0")
    settings = load_settings()
    backend = PostgresBackend(_READER, settings, read_only=True)
    try:
        with backend.transaction(read_only=True, snapshot=False) as cursor:
            connection = cursor._cursor.connection
            cursor.execute("SELECT pg_backend_pid()", ())
            pid = cursor.fetchmany(1)[0][0]
        assert connection.closed
        assert reader.query("released-session", "SELECT pid FROM pg_stat_activity WHERE pid=%s", (pid,)) == []
        with pytest.raises(ValueError), backend.transaction(read_only=True, snapshot=False) as cursor:
            next_connection = cursor._cursor.connection
            assert next_connection is not connection
            raise ValueError("rollback")
        assert next_connection.closed
        with backend.transaction(read_only=True, snapshot=False) as cursor:
            cursor.execute("SELECT 1", ())
            assert cursor.fetchmany(1) == [(1,)]
    finally:
        backend.close()


def test_r4_status_and_sqlstate_keep_canonical_safe_errors(databases: tuple[Database, Database]) -> None:
    from pyerrors import ErrorCode, classify_error

    writer, reader = databases
    with writer.transaction("status") as cursor:
        cursor.execute("insert", "INSERT INTO pydb_fixture VALUES (%s,%s)", (4, "four"))
        assert cursor.statusmessage == "INSERT 0 1"
        cursor.execute("update", "UPDATE pydb_fixture SET sql_field=%s WHERE id=%s", ("four", 4))
        assert cursor.statusmessage == "UPDATE 1"
        cursor.execute("delete", "DELETE FROM pydb_fixture WHERE id=%s", (4,))
        assert cursor.statusmessage == "DELETE 1"
    for sql, params, state, code in (
        ("SELECT missing_private_canary FROM pydb_fixture", (), "42703", ErrorCode.INTERNAL_ERROR),
        ("SELECT pg_sleep(%s)", (1,), "57014", ErrorCode.TIMEOUT),
        ("SELECT 1; SELECT 2", (), "42601", ErrorCode.INVALID_PARAMETER),
    ):
        with pytest.raises(DatabaseError) as caught:
            reader.query("driver-failure", sql, params)
        assert caught.value.sqlstate == state
        assert classify_error(caught.value).code == code
        assert "private_canary" not in str(caught.value)
