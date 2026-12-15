"""Pinned contract tests for the canonical resolver.

pyidentity is the only implementation: Synapse imports these functions. Each test
pins the behavior as literal expected values:

- canonicalize normalization
- the generation digest (sha256 hex of the lease)
- the resolved dict and the SQL statement sequence of a successful Connexon admission
- exception types and reason strings across the refusal fixtures
- open-binding inspection and reservation-closure notification
- the character-for-character refusal of an invalid connection state
"""
from __future__ import annotations

import hashlib
import os
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from pyidentity import resolver
from pyidentity.connection import (
    ConnectionBindingState,
    canonicalize,
    verify_process_binding,
)
from pyidentity.errors import BindingRefused
from pyidentity.resolver import (
    _digest,
    binding_is_open,
    close_open_binding_for_reservation,
)
from pyprocess import ProcessIdentity, ProcessLink


class ScriptedConn:
    def __init__(self, rules):
        self.rules = [(needle, list(results)) for needle, results in rules]
        self.calls = []

    def execute(self, sql, params=None):
        self.calls.append((sql, params))
        for needle, results in self.rules:
            if needle in sql and results:
                return results.pop(0)
        return SimpleNamespace(fetchall=list, fetchone=lambda: None, rowcount=0)


def _res(fetchall=None, fetchone=None, rowcount=0):
    return SimpleNamespace(
        fetchall=lambda: fetchall if fetchall is not None else [],
        fetchone=lambda: fetchone,
        rowcount=rowcount,
    )


@pytest.mark.parametrize(
    "raw_input,expected",
    [
        ("", ""),
        ("   ", ""),
        ("A::B", "a-b"),
        ("Agent_123", "agent-123"),
        ("---test__agent...name---", "test-agent-name"),
        ("   mixedCASE-with_underscores   ", "mixedcase-with-underscores"),
        ("alpha.beta/gamma:delta", "alpha-beta-gamma-delta"),
        ("---", ""),
        ("seat-fixture-1", "seat-fixture-1"),
        ("UPPER_UNDERSCORES", "upper-underscores"),
    ],
)
def test_canonicalize_normalization(raw_input: str, expected: str) -> None:
    assert canonicalize(raw_input) == expected


def test_digest_is_sha256_hex_of_the_lease() -> None:
    for token in ["token-1", "secret-xyz", "a" * 64, ""]:
        assert _digest(token) == hashlib.sha256(token.encode()).hexdigest()


def test_resolve_connexon_success(monkeypatch: pytest.MonkeyPatch) -> None:
    uid, euid = os.getuid(), os.geteuid()
    proc = ProcessIdentity(
        pid=1000,
        ppid=500,
        start_ticks=12345,
        real_uid=uid,
        effective_uid=euid,
        boot_id="boot-1",
        pid_namespace=4026531836,
    )
    parent = ProcessLink(
        pid=500, ppid=1, start_ticks=10000, real_uid=uid, effective_uid=euid
    )
    token = "lease-token"
    row = {
        "binding_id": 456,
        "pid": 1000,
        "ppid": 500,
        "start_ticks": 12345,
        "parent_start_ticks": 10000,
        "real_uid": uid,
        "effective_uid": euid,
        "boot_id": "boot-1",
        "pid_namespace": 4026531836,
        "agent_id": "agent-1",
        "project_path": "/repo",
        "lease_token": token,
        "state": "live",
        "role": "builder",
        "lifecycle": "active",
        "persona": "claude",
        "generation_digest": hashlib.sha256(token.encode()).hexdigest(),
    }
    rules = [
        ("SELECT pid FROM agent_process_bindings", [_res(fetchall=[{"pid": 1000}])]),
        ("SELECT b.*", [_res(fetchall=[dict(row)])]),
        ("SELECT binding_id FROM agent_mcp_processes", [_res(fetchone=None)]),
        ("INSERT INTO agent_mcp_processes", [_res()]),
        ("FROM agent_mcp_processes WHERE binding_id", [_res(fetchall=[])]),
    ]
    conn = ScriptedConn(rules)
    monkeypatch.setattr(resolver, "inspect_process", lambda pid=None: proc)
    monkeypatch.setattr(resolver, "inspect_process_link", lambda pid=None: parent)

    result = resolver.resolve_current_process(
        "connexon", internal_credential=True, conn=conn
    )

    expected = {
        key: value
        for key, value in row.items()
        if key not in ("lease_token", "generation_digest", "persona")
    }
    expected.update(generation=row["generation_digest"], mcp_processes=[], lease_token=token)
    assert result == expected
    needles = [
        "SET LOCAL lock_timeout",
        "SELECT pid FROM agent_process_bindings",
        "SELECT b.*",
        "SELECT binding_id FROM agent_mcp_processes",
        "INSERT INTO agent_mcp_processes",
        "FROM agent_mcp_processes WHERE binding_id",
    ]
    assert len(conn.calls) == len(needles)
    for (sql, _params), needle in zip(conn.calls, needles, strict=True):
        assert needle in sql
    insert_params = conn.calls[4][1]
    assert insert_params == (456, "boot-1", 4026531836, 1000, 12345, 500, uid, euid, "connexon")


def test_resolve_refusal_no_binding(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = ProcessIdentity(
        pid=1000,
        ppid=1,
        start_ticks=100,
        real_uid=os.getuid(),
        effective_uid=os.geteuid(),
        boot_id="b",
        pid_namespace=1,
    )
    conn = ScriptedConn([("SELECT pid FROM agent_process_bindings", [_res(fetchall=[])])])
    monkeypatch.setattr(resolver, "inspect_process", lambda pid=None: proc)
    with pytest.raises(BindingRefused) as exc:
        resolver.resolve_current_process("connexon", conn=conn)
    assert str(exc.value) == "no_recorded_process_binding"


def test_binding_is_open() -> None:
    conn_open = Mock()
    conn_open.execute.return_value.fetchone.return_value = {"closed_at": None}
    assert binding_is_open(100, conn=conn_open) is True

    conn_closed = Mock()
    conn_closed.execute.return_value.fetchone.return_value = {"closed_at": "timestamp"}
    assert binding_is_open(100, conn=conn_closed) is False

    conn_missing = Mock()
    conn_missing.execute.return_value.fetchone.return_value = None
    assert binding_is_open(100, conn=conn_missing) is False


def test_close_open_binding() -> None:
    calls = []
    conn = Mock()
    conn.execute = Mock(
        side_effect=lambda sql, params=None: calls.append((sql, params))
        or _res(fetchone={"binding_id": 789})
    )

    close_open_binding_for_reservation(55, conn=conn)
    assert any("SELECT binding_id FROM agent_process_bindings" in c[0] for c in calls)
    assert any("UPDATE agent_process_bindings SET closed_at" in c[0] for c in calls)
    assert any(
        "SELECT pg_notify('process_binding_events', %s)" in c[0] and c[1] == ("789",)
        for c in calls
    )


def test_find_ancestry_changed(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = ProcessIdentity(
        pid=1000, ppid=500, start_ticks=100, real_uid=os.getuid(), effective_uid=os.geteuid(),
        boot_id="boot-1", pid_namespace=4026531836,
    )
    changed = ProcessIdentity(
        pid=1000, ppid=500, start_ticks=200, real_uid=os.getuid(), effective_uid=os.geteuid(),
        boot_id="boot-1", pid_namespace=4026531836,
    )
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [{"pid": 1000, "binding_id": 1}]
    monkeypatch.setattr(resolver, "inspect_process", lambda pid=None: changed)
    with pytest.raises(BindingRefused) as exc:
        resolver._find(conn, (proc,))
    assert str(exc.value) == "process_ancestry_changed"


def test_find_parent_generation_mismatch(monkeypatch: pytest.MonkeyPatch) -> None:
    proc = ProcessIdentity(
        pid=1000, ppid=500, start_ticks=100, real_uid=os.getuid(), effective_uid=os.geteuid(),
        boot_id="boot-1", pid_namespace=4026531836,
    )
    parent = ProcessLink(
        pid=500, ppid=1, start_ticks=100, real_uid=os.getuid(), effective_uid=os.geteuid(),
    )
    row = {
        "pid": 1000, "binding_id": 1, "boot_id": "boot-1", "pid_namespace": 4026531836,
        "start_ticks": 100, "ppid": 500, "real_uid": os.getuid(), "effective_uid": os.geteuid(),
        "parent_start_ticks": 999,
    }
    conn = Mock()
    conn.execute.return_value.fetchall.return_value = [row]
    monkeypatch.setattr(resolver, "inspect_process", lambda pid=None: proc)
    monkeypatch.setattr(resolver, "inspect_process_link", lambda pid=None: parent)
    with pytest.raises(BindingRefused) as exc:
        resolver._find(conn, (proc,))
    assert str(exc.value) == "parent_generation_mismatch"


def test_attach_projection(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = None
    conn.execute.return_value.fetchall.return_value = []
    proc = ProcessIdentity(
        pid=os.getpid(), ppid=os.getppid(), start_ticks=123, real_uid=os.getuid(),
        effective_uid=os.geteuid(), boot_id="boot-1", pid_namespace=4026531836,
    )
    raw_row = {
        "binding_id": 77, "agent_id": "agent-007", "project_path": "/path/to/project",
        "lease_token": "secret-token", "generation_digest": "abcdef123456",
        "persona": "private-persona", "role": "specialist",
    }
    monkeypatch.setattr(resolver, "inspect_process", lambda pid=None: proc)
    monkeypatch.setattr(resolver, "_unchanged", lambda p: None)

    result = resolver._attach(conn, raw_row, "connexon")

    assert result == {
        "binding_id": 77, "agent_id": "agent-007", "project_path": "/path/to/project",
        "role": "specialist", "generation": "abcdef123456", "mcp_processes": [],
    }


@pytest.mark.parametrize(
    "revoked,seat_id,bound_os_pid,listener_alive",
    [
        (True, "agent-1", os.getpid(), True),
        (False, None, os.getpid(), True),
        (False, "agent-1", os.getpid() + 10, True),
        (False, "agent-1", os.getpid(), False),
        (True, None, os.getpid() + 10, False),
    ],
)
def test_verify_process_binding_refusal_message(
    revoked: bool,
    seat_id: str | None,
    bound_os_pid: int | None,
    listener_alive: bool,
) -> None:
    expected_refusal = (
        "Connexon tool call refused because this connection's process binding "
        "was revoked or its revocation listener is not active; reconnect Connexon "
        "to establish a fresh binding."
    )
    thread = Mock(is_alive=Mock(return_value=listener_alive))
    state = ConnectionBindingState(
        seat_id=seat_id,
        binding_id=100,
        bound_os_pid=bound_os_pid,
        revoked=revoked,
        listener_thread=thread,
    )
    with pytest.raises(ValueError) as exc_info:
        verify_process_binding(state, service_name="Connexon")
    assert str(exc_info.value) == expected_refusal
