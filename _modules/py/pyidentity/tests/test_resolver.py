"""Unit tests for pyidentity resolver module.

Tests cover:
- resolve_current_process success (connexon and stdio modes)
- Real recorded-parent traversal through parent links to binding
- Multi-level parent traversal and foreign-owner traversal termination
- Every reachable refusal branch in _find, _recorded_parent_binding, _attach
- Exact generation checks (digest match and mismatch)
- Ancestry and process change verification
- Parent cycle, depth, and birth-time change refusals
- binding_is_open truthiness
- close_open_binding_for_reservation and notification
- detach_current_process
- Error when host DB connection or context manager is missing
"""
from __future__ import annotations

import os
from contextlib import nullcontext
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from pyidentity.errors import BindingRefused
from pyidentity.resolver import (
    _attach,
    _digest,
    _find,
    _notify_binding_closed,
    _owned,
    _recorded_parent_binding,
    _unchanged,
    _use_conn_or_tx,
    binding_is_open,
    close_open_binding_for_reservation,
    detach_current_process,
    resolve_current_process,
)
from pyprocess import ProcessIdentity, ProcessLink


def _make_process(
    pid: int = 1000,
    ppid: int = 500,
    start_ticks: int = 12345,
    real_uid: int | None = None,
    effective_uid: int | None = None,
    boot_id: str = "boot-1",
    pid_namespace: int = 4026531836,
) -> ProcessIdentity:
    uid = os.getuid() if real_uid is None else real_uid
    euid = os.geteuid() if effective_uid is None else effective_uid
    return ProcessIdentity(
        pid=pid,
        ppid=ppid,
        start_ticks=start_ticks,
        real_uid=uid,
        effective_uid=euid,
        boot_id=boot_id,
        pid_namespace=pid_namespace,
    )


def _make_link(
    pid: int = 500,
    ppid: int = 1,
    start_ticks: int = 10000,
    real_uid: int | None = None,
    effective_uid: int | None = None,
) -> ProcessLink:
    uid = os.getuid() if real_uid is None else real_uid
    euid = os.geteuid() if effective_uid is None else effective_uid
    return ProcessLink(
        pid=pid,
        ppid=ppid,
        start_ticks=start_ticks,
        real_uid=uid,
        effective_uid=euid,
    )


def test_use_conn_or_tx_missing_raises() -> None:
    with (
        pytest.raises(ValueError, match="Host database connection or atomic_write context manager required"),
        _use_conn_or_tx(None, None),
    ):
        pass


def test_use_conn_or_tx_yields_conn() -> None:
    conn = Mock()
    with _use_conn_or_tx(conn, None) as c:
        assert c is conn


def test_use_conn_or_tx_yields_atomic_write() -> None:
    conn = Mock()
    with _use_conn_or_tx(None, lambda: nullcontext(conn)) as c:
        assert c is conn


def test_digest() -> None:
    token = "test-lease-token"
    digest = _digest(token)
    assert len(digest) == 64
    assert _digest(token) == digest


def test_owned_passes_when_uids_match() -> None:
    proc = _make_process()
    _owned(proc)


def test_owned_refuses_when_real_uid_differs() -> None:
    proc = _make_process(real_uid=os.getuid() + 1)
    with pytest.raises(BindingRefused, match="process_owner_mismatch"):
        _owned(proc)


def test_owned_refuses_when_effective_uid_differs() -> None:
    proc = _make_process(effective_uid=os.geteuid() + 1)
    with pytest.raises(BindingRefused, match="process_owner_mismatch"):
        _owned(proc)


def test_unchanged_passes_when_inspect_matches(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process()
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    _unchanged(proc)


def test_unchanged_refuses_when_inspect_differs(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process()
    other = _make_process(start_ticks=99999)
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=other))
    with pytest.raises(BindingRefused, match="process_changed"):
        _unchanged(proc)


def test_notify_binding_closed() -> None:
    conn = Mock()
    _notify_binding_closed(conn, 123)
    conn.execute.assert_called_once_with(
        "SELECT pg_notify('process_binding_events', %s)", ("123",)
    )


def test_binding_is_open(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = {"closed_at": None}
    assert binding_is_open(1, conn=conn) is True

    conn.execute.return_value.fetchone.return_value = {"closed_at": "2026-11-09T00:00:00Z"}
    assert binding_is_open(1, conn=conn) is False

    conn.execute.return_value.fetchone.return_value = None
    assert binding_is_open(1, conn=conn) is False


def test_close_open_binding_for_reservation_when_open(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = {"binding_id": 42}
    close_open_binding_for_reservation(10, conn=conn)
    assert conn.execute.call_count == 3  # SELECT, UPDATE, pg_notify


def test_close_open_binding_for_reservation_when_no_open_binding() -> None:
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = None
    close_open_binding_for_reservation(10, conn=conn)
    conn.execute.assert_called_once()  # Only SELECT


def test_find_refuses_ambiguous_binding() -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"binding_id": 1}, {"binding_id": 2}]
    chain = (_make_process(),)
    with pytest.raises(BindingRefused, match="ambiguous_process_binding"):
        _find(conn, chain)


def test_find_returns_none_when_empty() -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = []
    chain = (_make_process(),)
    assert _find(conn, chain) is None


def test_find_refuses_ancestry_changed(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000, start_ticks=100)
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 1000, "binding_id": 1}]
    monkeypatch.setattr(
        "pyidentity.resolver.inspect_process",
        Mock(return_value=_make_process(pid=1000, start_ticks=200)),
    )
    with pytest.raises(BindingRefused, match="process_ancestry_changed"):
        _find(conn, (proc,))


def test_find_refuses_binding_mismatch(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000)
    conn = Mock()
    row = {
        "pid": 1000,
        "binding_id": 1,
        "boot_id": "boot-2",
        "pid_namespace": proc.pid_namespace,
        "start_ticks": proc.start_ticks,
        "ppid": proc.ppid,
        "real_uid": proc.real_uid,
        "effective_uid": proc.effective_uid,
    }
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    with pytest.raises(BindingRefused, match="process_binding_mismatch"):
        _find(conn, (proc,))


def test_find_refuses_parent_generation_mismatch(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000, ppid=500)
    parent = _make_link(pid=500, start_ticks=100)
    conn = Mock()
    row = {
        "pid": 1000,
        "binding_id": 1,
        "boot_id": proc.boot_id,
        "pid_namespace": proc.pid_namespace,
        "start_ticks": proc.start_ticks,
        "ppid": proc.ppid,
        "real_uid": proc.real_uid,
        "effective_uid": proc.effective_uid,
        "parent_start_ticks": 200,
    }
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=parent))
    with pytest.raises(BindingRefused, match="parent_generation_mismatch"):
        _find(conn, (proc,))


def test_find_refuses_nonlive_state(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000, ppid=500)
    parent = _make_link(pid=500, start_ticks=100)
    token = "tok"
    conn = Mock()
    row = {
        "pid": 1000,
        "binding_id": 1,
        "boot_id": proc.boot_id,
        "pid_namespace": proc.pid_namespace,
        "start_ticks": proc.start_ticks,
        "ppid": proc.ppid,
        "real_uid": proc.real_uid,
        "effective_uid": proc.effective_uid,
        "parent_start_ticks": 100,
        "state": "stale",
        "role": "tester",
        "lease_token": token,
        "generation_digest": _digest(token),
    }
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=parent))
    with pytest.raises(BindingRefused, match="reservation_generation_refused"):
        _find(conn, (proc,))


def test_find_refuses_empty_role(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000, ppid=500)
    parent = _make_link(pid=500, start_ticks=100)
    token = "tok"
    conn = Mock()
    row = {
        "pid": 1000,
        "binding_id": 1,
        "boot_id": proc.boot_id,
        "pid_namespace": proc.pid_namespace,
        "start_ticks": proc.start_ticks,
        "ppid": proc.ppid,
        "real_uid": proc.real_uid,
        "effective_uid": proc.effective_uid,
        "parent_start_ticks": 100,
        "state": "live",
        "role": "",
        "lease_token": token,
        "generation_digest": _digest(token),
    }
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=parent))
    with pytest.raises(BindingRefused, match="reservation_generation_refused"):
        _find(conn, (proc,))


def test_find_refuses_wrong_generation_digest(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = _make_process(pid=1000, ppid=500)
    parent = _make_link(pid=500, start_ticks=100)
    conn = Mock()
    row = {
        "pid": 1000,
        "binding_id": 1,
        "boot_id": proc.boot_id,
        "pid_namespace": proc.pid_namespace,
        "start_ticks": proc.start_ticks,
        "ppid": proc.ppid,
        "real_uid": proc.real_uid,
        "effective_uid": proc.effective_uid,
        "parent_start_ticks": 100,
        "state": "live",
        "role": "tester",
        "lease_token": "valid-token",
        "generation_digest": "wrong_digest_000000000000000000000000000000000000000000000000000000",
    }
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=parent))
    with pytest.raises(BindingRefused, match="reservation_generation_refused"):
        _find(conn, (proc,))


def test_attach_refuses_invalid_service_name() -> None:
    conn = Mock()
    row = {"binding_id": 1}
    with pytest.raises(BindingRefused, match="invalid_service_name"):
        _attach(conn, row, "")
    with pytest.raises(BindingRefused, match="invalid_service_name"):
        _attach(conn, row, "x" * 81)


def test_attach_refuses_service_already_bound(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = {"binding_id": 999}
    proc = _make_process(pid=os.getpid())
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))

    row = {"binding_id": 101}
    with pytest.raises(BindingRefused, match="service_already_bound"):
        _attach(conn, row, "connexon")


def test_resolve_current_process_connexon_success(monkeypatch: pytest.MonkeyPatch) -> None:
    uid, euid = os.getuid(), os.geteuid()
    proc = _make_process(pid=1000, ppid=500, real_uid=uid, effective_uid=euid)
    parent = _make_link(pid=500, ppid=1, real_uid=uid, effective_uid=euid, start_ticks=10000)
    grandparent = _make_link(pid=1, ppid=0, real_uid=uid, effective_uid=euid, start_ticks=100)

    token = "connexon-lease"
    row = {
        "binding_id": 456,
        "reservation_id": 789,
        "pid": 500,
        "ppid": 1,
        "start_ticks": 10000,
        "parent_start_ticks": 100,
        "real_uid": uid,
        "effective_uid": euid,
        "boot_id": "boot-1",
        "pid_namespace": 4026531836,
        "agent_id": "myelindrite-fixture-claude",
        "project_path": "/repo",
        "lease_token": token,
        "state": "live",
        "role": "builder",
        "lifecycle": "active",
        "persona": "claude",
        "generation_digest": _digest(token),
    }

    def fake_inspect_process(pid=None):
        if pid in (None, 1000, os.getpid()):
            return proc
        return _make_process(pid=pid, real_uid=uid, effective_uid=euid)

    def fake_inspect_link(pid):
        if pid == 500:
            return parent
        if pid == 1:
            return grandparent
        return _make_link(pid=pid, real_uid=uid, effective_uid=euid)

    monkeypatch.setattr("pyidentity.resolver.inspect_process", fake_inspect_process)
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", fake_inspect_link)
    monkeypatch.setattr("pyidentity.resolver._unchanged", lambda p: None)

    def execute_sql(sql, params=None):
        m = Mock()
        if "SELECT pid FROM agent_process_bindings" in sql:
            m.fetchall.return_value = [{"pid": 500}]
        elif "SELECT b.*" in sql:
            m.fetchall.return_value = [dict(row)]
        elif (
            ("agent_mcp_processes" in sql and "SELECT binding_id" in sql)
            or "INSERT INTO agent_mcp_processes" in sql
        ):
            m.fetchone.return_value = None
        elif "SELECT pid,start_ticks" in sql:
            m.fetchall.return_value = [
                {
                    "pid": 1000,
                    "start_ticks": 12345,
                    "ppid": 500,
                    "real_uid": uid,
                    "effective_uid": euid,
                    "service_name": "connexon",
                    "detached_at": None,
                }
            ]
        return m

    conn = Mock()
    conn.execute = Mock(side_effect=execute_sql)

    result = resolve_current_process("connexon", internal_credential=True, conn=conn)
    assert result["agent_id"] == "myelindrite-fixture-claude"
    assert result["binding_id"] == 456
    assert result["reservation_id"] == 789
    assert result["lease_token"] == token
    assert result["generation"] == _digest(token)


def test_resolve_current_process_multi_level_parent_traversal(monkeypatch: pytest.MonkeyPatch) -> None:
    uid, euid = os.getuid(), os.geteuid()
    proc = _make_process(pid=1000, ppid=500, real_uid=uid, effective_uid=euid, start_ticks=30000)
    p1 = _make_link(pid=500, ppid=200, real_uid=uid, effective_uid=euid, start_ticks=20000)
    p2 = _make_link(pid=200, ppid=1, real_uid=uid, effective_uid=euid, start_ticks=10000)
    p3 = _make_link(pid=1, ppid=0, real_uid=uid, effective_uid=euid, start_ticks=100)

    token = "multi-hop-lease"
    row = {
        "binding_id": 999,
        "pid": 200,
        "ppid": 1,
        "start_ticks": 10000,
        "parent_start_ticks": 100,
        "real_uid": uid,
        "effective_uid": euid,
        "boot_id": "boot-1",
        "pid_namespace": 4026531836,
        "agent_id": "multi-hop-agent",
        "project_path": "/repo",
        "lease_token": token,
        "state": "live",
        "role": "tester",
        "lifecycle": "active",
        "persona": "codex",
        "generation_digest": _digest(token),
    }

    links = {500: p1, 200: p2, 1: p3}
    monkeypatch.setattr("pyidentity.resolver.inspect_process", lambda pid=None: proc)
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", lambda ppid: links[ppid])
    monkeypatch.setattr("pyidentity.resolver._unchanged", lambda p: None)

    def execute_sql(sql, params=None):
        m = Mock()
        if "SELECT pid FROM agent_process_bindings" in sql:
            m.fetchall.return_value = [{"pid": 200}]
        elif "SELECT b.*" in sql:
            m.fetchall.return_value = [dict(row)]
        elif (
            ("agent_mcp_processes" in sql and "SELECT binding_id" in sql)
            or "INSERT INTO agent_mcp_processes" in sql
        ):
            m.fetchone.return_value = None
        elif "SELECT pid,start_ticks" in sql:
            m.fetchall.return_value = []
        return m

    conn = Mock()
    conn.execute = Mock(side_effect=execute_sql)

    result = resolve_current_process("connexon", internal_credential=True, conn=conn)
    assert result["agent_id"] == "multi-hop-agent"
    assert result["binding_id"] == 999


def test_resolve_current_process_foreign_owner_traversal_termination(monkeypatch: pytest.MonkeyPatch) -> None:
    uid, euid = os.getuid(), os.geteuid()
    proc = _make_process(pid=1000, ppid=500, real_uid=uid, effective_uid=euid)
    foreign_parent = _make_link(pid=500, ppid=1, real_uid=uid + 10, effective_uid=euid + 10)

    monkeypatch.setattr("pyidentity.resolver.inspect_process", lambda pid=None: proc)
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", lambda ppid: foreign_parent)

    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 500}]

    with pytest.raises(BindingRefused, match="no_recorded_process_binding"):
        resolve_current_process("connexon", conn=conn)


def test_resolve_current_process_refuses_when_no_binding(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    monkeypatch.setattr("pyidentity.resolver._recorded_parent_binding", Mock(return_value=None))

    with pytest.raises(BindingRefused, match="no_recorded_process_binding"):
        resolve_current_process("connexon", conn=conn)


def test_resolve_current_process_stdio_client(monkeypatch: pytest.MonkeyPatch) -> None:
    token = "stdio-lease"
    row = {
        "binding_id": 789,
        "agent_id": "stdio-agent",
        "project_path": "/repo",
        "lease_token": token,
        "generation_digest": _digest(token),
    }
    client = SimpleNamespace(chain=(_make_process(pid=100),))
    conn = Mock()
    monkeypatch.setattr("pyidentity.resolver._unchanged", Mock())
    monkeypatch.setattr("pyidentity.resolver.inspect_stdio_client", Mock(return_value=client))
    monkeypatch.setattr("pyidentity.resolver._find", Mock(return_value=row))
    monkeypatch.setattr(
        "pyidentity.resolver._attach",
        Mock(return_value={
            "binding_id": 789,
            "agent_id": "stdio-agent",
            "project_path": "/repo",
            "generation": _digest(token),
        }),
    )

    result = resolve_current_process("other-service", conn=conn)
    assert result["agent_id"] == "stdio-agent"
    assert result["binding_id"] == 789


def test_recorded_parent_binding_empty_pids() -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = []
    assert _recorded_parent_binding(conn, _make_process()) is None


def test_recorded_parent_binding_refuses_cycle(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 9999}]
    curr = _make_process(pid=1000, ppid=2000, start_ticks=100)
    p1 = _make_link(pid=2000, ppid=1000, start_ticks=90)
    monkeypatch.setattr("pyidentity.resolver._unchanged", Mock())
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=p1))

    with pytest.raises(BindingRefused, match="recorded_host_parent_cycle"):
        _recorded_parent_binding(conn, curr)


def test_recorded_parent_binding_refuses_parent_changed(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 9999}]
    curr = _make_process(pid=1000, ppid=2000, start_ticks=100)
    p1 = _make_link(pid=2000, ppid=1, start_ticks=200)
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", Mock(return_value=p1))

    with pytest.raises(BindingRefused, match="recorded_host_parent_changed"):
        _recorded_parent_binding(conn, curr)


def test_recorded_parent_binding_refuses_depth(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 9999}]
    curr = _make_process(pid=1000, ppid=1001, start_ticks=1000)
    links = {
        i: _make_link(pid=i, ppid=i + 1, start_ticks=1000 - (i - 1000))
        for i in range(1001, 1075)
    }
    monkeypatch.setattr("pyidentity.resolver._unchanged", Mock())
    monkeypatch.setattr("pyidentity.resolver.inspect_process_link", lambda ppid: links[ppid])

    with pytest.raises(BindingRefused, match="recorded_host_parent_depth"):
        _recorded_parent_binding(conn, curr)


def test_detach_current_process(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    cursor = Mock(rowcount=1)
    conn.execute.return_value = cursor
    proc = _make_process(pid=os.getpid())
    monkeypatch.setattr("pyidentity.resolver.inspect_process", Mock(return_value=proc))

    detach_current_process(conn=conn)
    conn.execute.assert_called_once()
    assert "UPDATE agent_mcp_processes" in conn.execute.call_args[0][0]


# Release version on the attachment row

from pyidentity import resolver  # noqa: E402 - the cases below reach a private helper

class _ReleaseConn:
    """Answers the column probe and records every statement."""

    def __init__(self, column_present: bool) -> None:
        self.column_present = column_present
        self.statements: list[tuple[str, tuple[Any, ...]]] = []

    def execute(self, sql: str, params: tuple[Any, ...] = ()) -> Any:
        self.statements.append((" ".join(sql.split()), params))
        present = self.column_present
        return SimpleNamespace(fetchone=lambda: {"?column?": 1} if present else None)


def _process() -> ProcessIdentity:
    return ProcessIdentity("boot", "namespace", 40, 400, 30, 1000, 1000)


def test_the_startup_release_is_written_onto_the_attachment_row(
        monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("pyidentity.runtime.release_version", lambda: "2026.11.12.8253")
    conn = _ReleaseConn(column_present=True)
    resolver._record_release_version(conn, _process(), "connexon")
    update = [params for sql, params in conn.statements
              if sql.startswith("UPDATE agent_mcp_processes SET release_version")]
    assert update == [("2026.11.12.8253", "boot", "namespace", 40, 400)]


def test_a_database_without_the_column_keeps_attaching_and_names_the_migration(
        monkeypatch: pytest.MonkeyPatch) -> None:
    records: list[str] = []
    monkeypatch.setattr("pyidentity.runtime.release_version", lambda: "2026.11.12.8253")
    monkeypatch.setattr(resolver, "log", lambda message, *args, **options: records.append(message))
    conn = _ReleaseConn(column_present=False)
    resolver._record_release_version(conn, _process(), "memexon")
    assert not any(sql.startswith("UPDATE") for sql, _ in conn.statements)
    assert any("20261113_mcp_process_release_version.sql" in record for record in records)


def test_a_service_that_named_no_release_touches_nothing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("pyidentity.runtime.release_version", lambda: None)
    conn = _ReleaseConn(column_present=True)
    resolver._record_release_version(conn, _process(), "conduxon")
    assert conn.statements == []
