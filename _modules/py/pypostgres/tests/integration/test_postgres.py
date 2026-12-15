"""Execute only through Cortex-PG's reviewed pypostgres-real disposable suite."""
from __future__ import annotations

import hashlib
import os
import time
from collections.abc import Iterator
from pathlib import Path
from unittest.mock import patch

import psycopg
import pyidentity
import pytest
from psycopg.conninfo import make_conninfo
from psycopg.sql import SQL, Identifier
from pyconfig import require_env
from pylogger import close_log, init_log
from pypaths import join_path
from pypostgres import identity_host
from pypostgres.database import Database
from pypostgres.errors import (
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    IdentityHostError,
    InvalidStatement,
    ReadOnlyViolation,
    RowLimitExceeded,
    StatementTimeout,
)
from pypostgres.postgres import PostgresBackend, SecretConnection
from pypostgres.settings import load_settings
from pyprocess import inspect_process, inspect_process_link
from pysecrets.tests.fakes import FakeBackend

_READER = "pypostgres-test/reader"
_WRITER = "pypostgres-test/writer"
_CANARY = "private-pypostgres-canary"
_AGENT = "pypostgres-test-agent"
_LEASE = "pypostgres-test-lease"
_RESERVATION_ID = 991001
_BINDING_ID = 991002


@pytest.fixture
def databases(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[tuple[Database, Database]]:
    init_log(join_path(tmp_path, "pypostgres.test.log"), target_name="pypostgres", level="debug")
    init_log(join_path(tmp_path, "pysecrets.test.log"), target_name="pysecrets")
    monkeypatch.setattr("pysecrets.audit._initialized", True)
    monkeypatch.setattr("pysecrets.audit._hardened", True)
    for key, value in (
        ("PYPOSTGRES_POOL_MIN", "1"), ("PYPOSTGRES_POOL_MAX", "1"),
        ("PYPOSTGRES_POOL_TIMEOUT_S", "0.2"), ("PYPOSTGRES_STATEMENT_TIMEOUT_MS", "100"),
        ("PYPOSTGRES_MAX_ROWS", "3"), ("PYPOSTGRES_PAGE_LIMIT", "2"),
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
        writer.execute("fixture-create", "CREATE TABLE pypostgres_fixture(id integer primary key, sql_field text)")
        writer.execute("fixture-seed", "INSERT INTO pypostgres_fixture VALUES (%s,%s),(%s,%s),(%s,%s)",
                       (1, "one", 2, "two", 3, "three"))
        writer.execute("fixture-grant", SQL("GRANT SELECT ON pypostgres_fixture TO {}").format(Identifier(reader_role)).as_string())
        reader = Database(PostgresBackend(_READER, settings, read_only=True), settings)
        yield writer, reader
    finally:
        if reader is not None:
            reader.close()
        writer.execute("fixture-drop", "DROP TABLE IF EXISTS pypostgres_fixture")
        writer.close()
        close_log()
        close_log("pysecrets")


def _create_identity_schema(writer: Database) -> None:
    for name, sql in (
        (
            "identity-agents",
            "CREATE TABLE agents (agent_id text PRIMARY KEY, role text, lifecycle text, persona text, model_provider text)",
        ),
        (
            "identity-reservations",
            (
                "CREATE TABLE agent_instance_reservations (reservation_id integer PRIMARY KEY, "
                "agent_id text, project_path text, lease_token text, state text)"
            ),
        ),
        (
            "identity-bindings",
            (
                "CREATE TABLE agent_process_bindings (binding_id integer PRIMARY KEY, "
                "reservation_id integer NOT NULL, pid integer NOT NULL, start_ticks bigint NOT NULL, "
                "ppid integer NOT NULL, real_uid integer NOT NULL, effective_uid integer NOT NULL, "
                "boot_id text NOT NULL, pid_namespace text NOT NULL, parent_start_ticks bigint NOT NULL, "
                "generation_digest text NOT NULL, closed_at timestamptz)"
            ),
        ),
        (
            "identity-attachments",
            (
                "CREATE TABLE agent_mcp_processes (binding_id integer NOT NULL, boot_id text NOT NULL, "
                "pid_namespace text NOT NULL, pid integer NOT NULL, start_ticks bigint NOT NULL, "
                "ppid integer NOT NULL, real_uid integer NOT NULL, effective_uid integer NOT NULL, "
                "service_name text NOT NULL, attached_at timestamptz NOT NULL DEFAULT clock_timestamp(), "
                "detached_at timestamptz, UNIQUE (boot_id, pid_namespace, pid, start_ticks))"
            ),
        ),
    ):
        writer.execute(name, sql)


def _seed_identity_binding(writer: Database) -> None:
    process = inspect_process(os.getpid())
    parent = inspect_process_link(process.ppid)
    digest = hashlib.sha256(_LEASE.encode()).hexdigest()
    writer.execute(
        "identity-agent",
        "INSERT INTO agents(agent_id, role, lifecycle, persona) VALUES (%s,%s,%s,%s)",
        (_AGENT, "builder", "active", "pypostgres-test"),
    )
    writer.execute(
        "identity-reservation",
        "INSERT INTO agent_instance_reservations"
        "(reservation_id, agent_id, project_path, lease_token, state) VALUES (%s,%s,%s,%s,%s)",
        (_RESERVATION_ID, _AGENT, "/srv/pypostgres-test-project", _LEASE, "live"),
    )
    writer.execute(
        "identity-binding",
        "INSERT INTO agent_process_bindings (binding_id, reservation_id, pid, start_ticks, ppid, "
        "real_uid, effective_uid, boot_id, pid_namespace, parent_start_ticks, generation_digest) "
        "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
        (_BINDING_ID, _RESERVATION_ID, process.pid, process.start_ticks, process.ppid,
         process.real_uid, process.effective_uid, process.boot_id, process.pid_namespace,
         parent.start_ticks, digest),
    )


def _drop_identity_schema(writer: Database) -> None:
    writer.execute(
        "identity-drop",
        "DROP TABLE IF EXISTS agent_mcp_processes, agent_process_bindings, "
        "agent_instance_reservations, agents",
    )


def test_binding_keys_and_sql_completeness(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    assert reader.query("binding", 'SELECT %s::text AS "SQL_NAME"', (_CANARY,)) == [{"SQL_NAME": _CANARY}]
    page = reader.query_page("page", "SELECT id, sql_field FROM pypostgres_fixture ORDER BY id")
    assert page.rows == [{"id": 1, "sql_field": "one"}, {"id": 2, "sql_field": "two"}]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    empty = reader.query_page("empty", "SELECT id FROM pypostgres_fixture WHERE id=%(id)s", {"id": 9})
    assert (empty.rows, empty.returned, empty.available, empty.complete) == ([], 0, 0, True)
    page = reader.query_page("all", "SELECT id FROM pypostgres_fixture ORDER BY id", limit=3)
    assert (page.returned, page.available, page.complete) == (3, 3, True)


def test_reader_role_refuses_writes(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    with pytest.raises(ReadOnlyViolation):
        reader.execute("write", "DELETE FROM pypostgres_fixture")
    with pytest.raises(ReadOnlyViolation), reader.backend.transaction(read_only=False, snapshot=False) as cursor:
        cursor.execute("DELETE FROM pypostgres_fixture", ())
    assert reader.query("unchanged", "SELECT id FROM pypostgres_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_rollback_and_snapshot(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with pytest.raises(ValueError), writer.backend.transaction(read_only=False, snapshot=False) as cursor:
        cursor.execute("UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("rolled-back", 1))
        raise ValueError("rollback-test")
    with reader.backend.transaction(read_only=True, snapshot=True) as cursor:
        cursor.execute("SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,))
        assert cursor.fetchmany(1) == [("one",)]
        writer.execute("concurrent-write", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("changed", 1))
        cursor.execute("SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,))
        assert cursor.fetchmany(1) == [("one",)]
    assert reader.query("new-snapshot", "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)) == [{"sql_field": "changed"}]


def test_timeout_exhaustion_release_and_close(databases: tuple[Database, Database]) -> None:
    _, reader = databases
    with pytest.raises(StatementTimeout):
        reader.query("deadline", "SELECT pg_sleep(%s)", (1,))
    with reader.backend.transaction(read_only=True, snapshot=False), pytest.raises(StatementTimeout):
        reader.query("exhaustion", "SELECT id FROM pypostgres_fixture")
    assert reader.query("released", "SELECT id FROM pypostgres_fixture WHERE id=%s", (1,)) == [{"id": 1}]
    for sql, failure in (
        ("SELECT 1 AS same, 2 AS same", DuplicateColumnError),
        ("SELECT 1; SELECT 2", InvalidStatement),
        ("SELECT id FROM generate_series(1,4) AS id", RowLimitExceeded),
        ("SELECT missing_column FROM pypostgres_fixture", DatabaseError),
    ):
        with pytest.raises(failure):
            reader.query("failure", sql)
    reader.close()
    reader.close()
    with pytest.raises(DatabaseConnectError):
        reader.query("closed", "SELECT id FROM pypostgres_fixture")


def test_secret_resolution_and_safe_logs(
    databases: tuple[Database, Database], tmp_path: Path, caplog: pytest.LogCaptureFixture,
) -> None:
    _, reader = databases
    reader.query("canary", "SELECT %s::text AS sql_field", (_CANARY,))
    with (
        patch("pypostgres.postgres.get_secret", side_effect=RuntimeError(_CANARY)),
        pytest.raises(DatabaseConnectError) as caught,
    ):
        SecretConnection.connect(secret_name=_READER)
    assert _CANARY not in str(caught.value)
    with (
        patch.object(psycopg.Connection, "connect", side_effect=RuntimeError(_CANARY)),
        pytest.raises(DatabaseConnectError),
    ):
        SecretConnection.connect(secret_name=_READER)
    with patch("pypostgres.postgres.get_secret") as resolver:
        for arguments in ({}, {"conninfo": _CANARY, "secret_name": _READER}):
            with pytest.raises(ValueError, match="requires secret_name and accepts no conninfo"):
                SecretConnection.connect(**arguments)
        resolver.assert_not_called()
    content = "\n".join(path.read_text() for path in tmp_path.glob("*.log"))
    assert "name=canary; params=1" in content
    assert "secret_name_supplied=False; conninfo_supplied=False" in content
    assert "duration_ms=" in content
    assert "event=reveal" in content
    assert _CANARY not in content + caplog.text
    assert "host=" not in content + caplog.text


def test_page_snapshot_survives_commit_between_statements(databases: tuple[Database, Database]) -> None:
    from pypostgres.postgres import PostgresCursor
    from pypostgres.statements import Params

    writer, reader = databases
    original = PostgresCursor.execute
    committed: list[bool] = []

    def execute(cursor: PostgresCursor, sql: str, params: Params) -> None:
        original(cursor, sql, params)
        if "AS complete" in sql:
            writer.execute("between-statements", "INSERT INTO pypostgres_fixture VALUES (%s,%s)", (0, "new"))
            committed.append(True)

    with patch.object(PostgresCursor, "execute", execute):
        page = reader.query_page("snapshot-page", "SELECT id, sql_field FROM pypostgres_fixture ORDER BY id")
    assert committed == [True]
    assert (page.returned, page.available, page.complete) == (2, 3, False)
    assert page.rows == [{"id": 1, "sql_field": "one"}, {"id": 2, "sql_field": "two"}]


def test_public_registry_uses_actual_secret_named_pool(databases: tuple[Database, Database]) -> None:
    from pypostgres.runtime import close_db, get_db, init_db

    database = init_db(_READER, name="registry-probe")
    try:
        assert get_db("registry-probe") is database
        assert database.query("registry", "SELECT id FROM pypostgres_fixture WHERE id=%s", (1,)) == [{"id": 1}]
    finally:
        close_db("registry-probe")
    with pytest.raises(DatabaseConnectError):
        get_db("registry-probe")


def test_init_db_instances_enforce_their_own_statement_timeout(
    databases: tuple[Database, Database],
) -> None:
    from pypostgres.runtime import close_db, init_db
    from pypostgres.settings import PostgresSettings

    short = PostgresSettings(pool_max=1, pool_timeout_seconds=5.0, statement_timeout_ms=200)
    long = PostgresSettings(pool_max=1, pool_timeout_seconds=5.0, statement_timeout_ms=5000)
    names = ("timeout-short", "timeout-long", "timeout-environment")
    try:
        instances = {
            "timeout-short": init_db(_READER, name="timeout-short", settings=short),
            "timeout-long": init_db(_READER, name="timeout-long", settings=long),
            "timeout-environment": init_db(_READER, name="timeout-environment"),
        }
        configured = {
            name: database.query("configured", "SELECT current_setting('statement_timeout') AS value")[0]["value"]
            for name, database in instances.items()
        }
        assert configured == {"timeout-short": "200ms", "timeout-long": "5s", "timeout-environment": "100ms"}
        sleeping = "SELECT 1 AS done FROM pg_sleep(%s)"
        with pytest.raises(StatementTimeout):
            instances["timeout-short"].query("sleep-short", sleeping, (0.6,))
        assert instances["timeout-long"].query("sleep-long", sleeping, (0.6,)) == [{"done": 1}]
        with pytest.raises(StatementTimeout):
            instances["timeout-environment"].query("sleep-environment", sleeping, (0.3,))
    finally:
        for name in names:
            close_db(name)


def test_caller_transaction_commit_ddl_and_rollback(databases: tuple[Database, Database]) -> None:
    writer, reader = databases
    with writer.transaction("atomic-event") as cursor:
        cursor.execute("claim", "SELECT id FROM pypostgres_fixture WHERE id=%s FOR UPDATE", (1,))
        assert cursor.fetchone() == {"id": 1}
        cursor.execute("ddl", "CREATE TABLE pypostgres_transaction_event(id integer)")
        cursor.execute("event", "INSERT INTO pypostgres_transaction_event VALUES (%s)", (1,))
        assert cursor.rowcount == 1
    try:
        assert writer.query("event", "SELECT id FROM pypostgres_transaction_event") == [{"id": 1}]
        with pytest.raises(DatabaseError), writer.transaction("rollback") as cursor:
            cursor.execute("update", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("rollback", 1))
            cursor.execute("ddl", "CREATE TABLE pypostgres_rollback_event(id integer)")
            cursor.execute("fail", "SELECT missing_column FROM pypostgres_fixture")
        assert reader.query("preserved", "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)) == [{"sql_field": "one"}]
        assert writer.query("ddl-rollback", "SELECT to_regclass(%s) AS relation", ("pypostgres_rollback_event",)) == [{"relation": None}]
        with pytest.raises(ReadOnlyViolation), reader.transaction("reader"):
            pytest.fail("Reader acquired a writer transaction")
    finally:
        writer.execute("drop-event", "DROP TABLE pypostgres_transaction_event")


def test_caller_exception_rolls_back_without_rewriting(databases: tuple[Database, Database]) -> None:
    class CallerRefusal(Exception):
        pass

    writer, reader = databases
    refusal = CallerRefusal("admission refused")
    with pytest.raises(CallerRefusal) as caught, writer.transaction("caller-refusal") as cursor:
        cursor.execute("update", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("changed", 1))
        raise refusal
    assert caught.value is refusal
    assert str(caught.value) == "admission refused"
    assert reader.query("preserved", "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)) == [
        {"sql_field": "one"}
    ]

    with pytest.raises(DatabaseError) as driver_error, writer.transaction("driver-refusal"):
        raise psycopg.OperationalError(_CANARY)
    assert _CANARY not in str(driver_error.value)


def test_caller_transaction_holds_row_lock_across_statements(databases: tuple[Database, Database]) -> None:
    writer, _ = databases
    contender = Database(PostgresBackend(_WRITER, writer.settings, read_only=False), writer.settings, read_only=False)
    try:
        with writer.transaction("lock-owner") as cursor:
            cursor.execute("claim", "SELECT id FROM pypostgres_fixture WHERE id=%s FOR UPDATE", (1,))
            assert cursor.fetchall() == [{"id": 1}]
            cursor.execute("event", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("held", 1))
            with contender.transaction("skip-locked") as other:
                other.execute("skip", "SELECT id FROM pypostgres_fixture WHERE id=%s FOR UPDATE SKIP LOCKED", (1,))
                assert other.fetchall() == []
        with contender.transaction("released") as other:
            other.execute("claim", "SELECT id FROM pypostgres_fixture WHERE id=%s FOR UPDATE SKIP LOCKED", (1,))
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
        cursor.execute("before", "SELECT pg_backend_pid() AS pid, sql_field FROM pypostgres_fixture WHERE id=%s", (1,))
        before = cursor.fetchone()
        writer.execute("concurrent", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("changed", 1))
        cursor.execute("after", "SELECT pg_backend_pid() AS pid, sql_field FROM pypostgres_fixture WHERE id=%s", (1,))
        assert cursor.fetchone() == before
        assert before is not None and before["sql_field"] == "one"
    with pytest.raises(ReadOnlyViolation) as caught, writer.transaction("read-only-writer", read_only=True) as cursor:
        cursor.execute("refused", "DELETE FROM pypostgres_fixture")
    assert caught.value.sqlstate == "25006"
    assert reader.query("preserved", "SELECT id FROM pypostgres_fixture ORDER BY id") == [{"id": 1}, {"id": 2}, {"id": 3}]


def test_r4_zero_minimum_closes_each_physical_lease(
    databases: tuple[Database, Database], monkeypatch: pytest.MonkeyPatch,
) -> None:
    _, reader = databases
    monkeypatch.setenv("PYPOSTGRES_POOL_MIN", "0")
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
        cursor.execute("insert", "INSERT INTO pypostgres_fixture VALUES (%s,%s)", (4, "four"))
        assert cursor.statusmessage == "INSERT 0 1"
        cursor.execute("update", "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("four", 4))
        assert cursor.statusmessage == "UPDATE 1"
        cursor.execute("delete", "DELETE FROM pypostgres_fixture WHERE id=%s", (4,))
        assert cursor.statusmessage == "DELETE 1"
    for sql, params, state, code in (
        ("SELECT missing_private_canary FROM pypostgres_fixture", (), "42703", ErrorCode.INTERNAL_ERROR),
        ("SELECT pg_sleep(%s)", (1,), "57014", ErrorCode.TIMEOUT),
        ("SELECT 1; SELECT 2", (), "42601", ErrorCode.INVALID_PARAMETER),
    ):
        with pytest.raises(DatabaseError) as caught:
            reader.query("driver-failure", sql, params)
        assert caught.value.sqlstate == state
        assert classify_error(caught.value).code == code
        assert "private_canary" not in str(caught.value)


def test_r6_atomic_write_commits_rolls_back_and_returns_named_rows(
    databases: tuple[Database, Database],
) -> None:
    _, reader = databases
    host = identity_host(_WRITER)
    try:
        with host.atomic_write() as connection:
            row = connection.execute(
                "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)
            ).fetchone()
            assert row == {"sql_field": "one"}
            connection.execute(
                "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("atomic", 1)
            )
        assert reader.query("atomic-committed", "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)) == [
            {"sql_field": "atomic"}
        ]
        with pytest.raises(ValueError), host.atomic_write() as connection:
            connection.execute(
                "UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", ("rolled-back", 1)
            )
            raise ValueError("rollback-test")
        assert reader.query("atomic-rolled-back", "SELECT sql_field FROM pypostgres_fixture WHERE id=%s", (1,)) == [
            {"sql_field": "atomic"}
        ]
    finally:
        host.close()
        host.close()


def test_r6_nested_atomic_write_composes_one_transaction(
    databases: tuple[Database, Database],
) -> None:
    """Separate calls that each open host.atomic_write commit or roll back together.

    The fixture pool holds one connection with a 0.2 s lease timeout, so a nested
    call that leased instead of joining would fail with IdentityHostError.
    """
    _, reader = databases
    host = identity_host(_WRITER)

    def first_write(value: str) -> None:
        with host.atomic_write() as connection:
            connection.execute("UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", (value, 1))

    def second_write(value: str) -> None:
        with host.atomic_write() as connection:
            connection.execute("UPDATE pypostgres_fixture SET sql_field=%s WHERE id=%s", (value, 2))

    def fields() -> list[dict[str, object]]:
        return reader.query("composed", "SELECT sql_field FROM pypostgres_fixture WHERE id IN (1,2) ORDER BY id")

    try:
        with host.atomic_write() as outer:
            first_write("joined-one")
            assert host.current_connection() is outer
            second_write("joined-two")
            assert fields() == [{"sql_field": "one"}, {"sql_field": "two"}]
        assert fields() == [{"sql_field": "joined-one"}, {"sql_field": "joined-two"}]
        with pytest.raises(RuntimeError, match="late failure"), host.atomic_write():
            first_write("lost-one")
            second_write("lost-two")
            raise RuntimeError("late failure")
        assert fields() == [{"sql_field": "joined-one"}, {"sql_field": "joined-two"}]
        assert host.current_connection() is None
    finally:
        host.close()


def test_r6_connect_fn_is_autocommit_and_delivers_notify(
    databases: tuple[Database, Database],
) -> None:
    host = identity_host(_WRITER)
    try:
        with host.connect_fn() as listener, host.connect_fn() as sender:
            assert listener.autocommit is True
            listener.execute("LISTEN pypostgres_identity_probe")
            sender.execute("SELECT pg_notify('pypostgres_identity_probe', %s)", ("payload",))
            received = next(listener.notifies(timeout=5.0))
            assert received.payload == "payload"
    finally:
        host.close()


def test_r6_connect_fn_credential_failure_is_sanitized(
    databases: tuple[Database, Database],
) -> None:
    host = identity_host(_WRITER)
    try:
        with (
            patch("pypostgres.postgres.get_secret", side_effect=RuntimeError(_CANARY)),
            pytest.raises(DatabaseConnectError) as caught,
            host.connect_fn(),
        ):
            pass
        assert _CANARY not in str(caught.value)
    finally:
        host.close()


def test_r6_identity_host_round_trip_and_revocation(databases: tuple[Database, Database]) -> None:
    writer, _ = databases
    _create_identity_schema(writer)
    _seed_identity_binding(writer)
    host = identity_host(_WRITER)
    state = pyidentity.ConnectionBindingState()
    try:
        seat = pyidentity.auto_register(
            service_name="connexon",
            state=state,
            atomic_write=host.atomic_write,
            connect_fn=host.connect_fn,
        )
        assert seat == _AGENT, f"admission refused: {type(state.last_refusal).__name__}"
        pyidentity.verify_process_binding(state, service_name="pypostgres-test")
        assert writer.query(
            "identity-attached",
            "SELECT service_name, detached_at FROM agent_mcp_processes WHERE binding_id=%s",
            (_BINDING_ID,),
        ) == [{"service_name": "connexon", "detached_at": None}]
        assert pyidentity.binding_is_open(_BINDING_ID, atomic_write=host.atomic_write) is True
        writer.execute(
            "identity-notify",
            "SELECT pg_notify('process_binding_events', %s)",
            (str(_BINDING_ID),),
        )
        deadline = time.monotonic() + 5.0
        while not state.revoked and time.monotonic() < deadline:
            time.sleep(0.01)
        assert state.revoked is True
        with pytest.raises(ValueError, match="process binding was revoked"):
            pyidentity.verify_process_binding(state, service_name="pypostgres-test")
    finally:
        pyidentity.reset_binding_state(state)
        host.close()
        _drop_identity_schema(writer)


def test_r6_atomic_write_failure_inside_auto_register_fails_closed(
    databases: tuple[Database, Database],
) -> None:
    writer, _ = databases
    _create_identity_schema(writer)
    _seed_identity_binding(writer)
    host = identity_host(_WRITER)
    state = pyidentity.ConnectionBindingState()
    real_atomic_write = host.atomic_write
    calls = 0

    def failing_atomic_write() -> object:
        nonlocal calls
        calls += 1
        if calls == 2:
            host.close()
        return real_atomic_write()

    try:
        seat = pyidentity.auto_register(
            service_name="connexon",
            state=state,
            atomic_write=failing_atomic_write,
            connect_fn=host.connect_fn,
        )
        assert seat is None
        assert isinstance(state.last_refusal, IdentityHostError)
        assert state.listener_thread is not None
        assert state.listener_thread.is_alive() is False
        assert state.listener_conn is None
    finally:
        pyidentity.reset_binding_state(state)
        host.close()
        _drop_identity_schema(writer)
