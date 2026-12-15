"""Managed binding, adoption and host lifecycle.

Every operation must run on exactly one connection: the caller's conn, or one
transaction from atomic_write.
"""
from __future__ import annotations

import hashlib
import os
from contextlib import contextmanager
from types import SimpleNamespace
from typing import Any

import pytest

from pyidentity import adoption, binding, host_lifecycle, resolver
from pyidentity import reservations as identity_reservations
from pyidentity.errors import BindingRefused
from pyidentity.generation import ActivationRefused
from pyprocess import (
    CommandResult,
    ProcessIdentity,
    ProcessLink,
    ProcessNotRunning,
    ProcessTree,
    TmuxPane,
    TmuxPaneInventory,
)

UID, EUID = os.getuid(), os.geteuid()
SELF, PARENT = os.getpid(), os.getppid()
HOST, HOST_PARENT, PANE_SHELL = 41000, 40500, 40800
TOKEN = "lease-token-1"
DIGEST = hashlib.sha256(TOKEN.encode()).hexdigest()


def ident(pid: int, ppid: int, start: int, uid: int = UID) -> ProcessIdentity:
    return ProcessIdentity(boot_id="boot", pid_namespace="ns", pid=pid, start_ticks=start,
                           ppid=ppid, real_uid=uid, effective_uid=uid)


class Cursor:
    def __init__(self, one: Any = None, many: list[Any] | None = None, rowcount: int = 0) -> None:
        self.one, self.many, self.rowcount = one, many or [], rowcount

    def fetchone(self) -> Any:
        return self.one

    def fetchall(self) -> list[Any]:
        return self.many


class FakeConn:
    """Answers execute() by the first rule whose needle is in the SQL."""

    def __init__(self, rules: list[tuple[str, Any]] | None = None) -> None:
        self.rules = rules or []
        self.calls: list[tuple[str, Any]] = []

    def execute(self, sql: str, params: Any = None) -> Cursor:
        self.calls.append((sql, params))
        for needle, result in self.rules:
            if needle in sql:
                return result(params) if callable(result) else result
        return Cursor()

    def ran(self, needle: str) -> list[Any]:
        return [params for sql, params in self.calls if needle in sql]


def transactions(conn: FakeConn) -> tuple[Any, list[int]]:
    opened: list[int] = []

    @contextmanager
    def atomic_write() -> Any:
        opened.append(1)
        yield conn

    return atomic_write, opened


def forbidden_atomic_write() -> Any:
    raise AssertionError("a second transaction was opened")


@pytest.fixture
def kernel(monkeypatch: pytest.MonkeyPatch) -> dict[int, ProcessIdentity]:
    table = {
        SELF: ident(SELF, PARENT, 900),
        PARENT: ident(PARENT, 1, 800),
        HOST: ident(HOST, HOST_PARENT, 500),
        HOST_PARENT: ident(HOST_PARENT, PANE_SHELL, 400),
        PANE_SHELL: ident(PANE_SHELL, 1, 300),
        1: ident(1, 0, 1),
    }

    def inspect_process(pid: int) -> ProcessIdentity:
        if pid not in table:
            raise ProcessNotRunning("absent")
        return table[pid]

    def inspect_process_link(pid: int) -> ProcessLink:
        found = inspect_process(pid)
        return ProcessLink(pid=found.pid, ppid=found.ppid, start_ticks=found.start_ticks,
                           real_uid=found.real_uid, effective_uid=found.effective_uid)

    for module in (resolver, binding, adoption, host_lifecycle):
        if hasattr(module, "inspect_process"):
            monkeypatch.setattr(module, "inspect_process", inspect_process)
        if hasattr(module, "inspect_process_link"):
            monkeypatch.setattr(module, "inspect_process_link", inspect_process_link)
    return table


def generation_rules(project: str, *, existing: Any = None, state: str = "live",
                     reservation_id: int = 7) -> list[tuple[str, Any]]:
    return [
        ("WHERE agent_id = %s AND lease_token = %s FOR UPDATE", Cursor(one={
            "reservation_id": reservation_id, "agent_id": "seat-a", "project_path": project,
            "state": state, "unexpired": True})),
        ("SELECT * FROM agent_process_bindings", Cursor(one=existing)),
        ("INSERT INTO agent_process_bindings", Cursor(one={"binding_id": 42})),
    ]


# ---- managed host binding -------------------------------------------------------

def test_bind_new_host_runs_in_one_transaction(kernel: Any, tmp_path: Any) -> None:
    project = str(tmp_path)
    conn = FakeConn(generation_rules(project))
    atomic_write, opened = transactions(conn)
    assert binding.bind_managed_host(kernel[HOST], "seat-a", TOKEN, project,
                                     atomic_write=atomic_write) == 42
    assert opened == [1]
    assert conn.ran("pg_advisory_xact_lock") == [(f"boot:ns:{HOST}:500",)]
    stored = conn.ran("INSERT INTO agent_process_bindings")[0]
    assert stored[:7] == (7, DIGEST, "boot", "ns", HOST, 500, HOST_PARENT)
    assert stored[7] == 400 and stored[-3:] == (SELF, 900, "managed")


def test_repeat_bind_same_generation_returns_existing(kernel: Any, tmp_path: Any) -> None:
    host = kernel[HOST]
    existing = {**{field: getattr(host, field) for field in binding._HOST_FIELDS},
                "generation_digest": DIGEST, "parent_start_ticks": 400, "binding_id": 9}
    conn = FakeConn(generation_rules(str(tmp_path), existing=existing))
    assert binding.bind_managed_host(host, "seat-a", TOKEN, str(tmp_path), conn=conn) == 9
    assert conn.ran("INSERT INTO agent_process_bindings") == []


@pytest.mark.parametrize(("change", "reason"), [
    ({"pid": 1}, "generation_already_bound"),
    ({"generation_digest": "0" * 64}, "generation_already_bound"),
    ({"parent_start_ticks": 399}, "parent_generation_mismatch"),
])
def test_existing_binding_refusals(kernel: Any, tmp_path: Any, change: dict[str, Any],
                                   reason: str) -> None:
    host = kernel[HOST]
    existing = {**{field: getattr(host, field) for field in binding._HOST_FIELDS},
                "generation_digest": DIGEST, "parent_start_ticks": 400, "binding_id": 9, **change}
    conn = FakeConn(generation_rules(str(tmp_path), existing=existing))
    with pytest.raises(BindingRefused, match=reason):
        binding.bind_managed_host(host, "seat-a", TOKEN, str(tmp_path), conn=conn)


def test_generation_for_another_project_is_refused(kernel: Any, tmp_path: Any) -> None:
    conn = FakeConn(generation_rules("/elsewhere"))
    with pytest.raises(ActivationRefused, match="generation_mismatch"):
        binding.bind_managed_host(kernel[HOST], "seat-a", TOKEN, str(tmp_path), conn=conn)


def test_foreign_host_is_refused(kernel: Any, tmp_path: Any) -> None:
    with pytest.raises(BindingRefused, match="process_owner_mismatch"):
        binding.bind_managed_host(ident(HOST, HOST_PARENT, 500, uid=UID + 1), "seat-a", TOKEN,
                                  str(tmp_path), conn=FakeConn())


def test_bind_requires_a_host_connection(kernel: Any, tmp_path: Any) -> None:
    with pytest.raises(ValueError, match="atomic_write"):
        binding.bind_managed_host(kernel[HOST], "seat-a", TOKEN, str(tmp_path))


# ---- launch handoff ---------------------------------------------------------------

def test_launch_without_live_reservation_is_refused(kernel: Any, tmp_path: Any) -> None:
    with pytest.raises(BindingRefused, match="launch_control_generation_refused"):
        binding.bind_managed_launch("seat-a", TOKEN, str(tmp_path), conn=FakeConn())


def test_launch_binds_the_reservation_pane(kernel: Any, tmp_path: Any,
                                           monkeypatch: pytest.MonkeyPatch) -> None:
    project = str(tmp_path)
    conn = FakeConn([("SELECT tmux_session", Cursor(one={"tmux_session": "seat-a"})),
                     *generation_rules(project)])
    commands: list[list[str]] = []

    def run_command(argv: list[str], **_: Any) -> CommandResult:
        commands.append(argv)
        return CommandResult(0, f"{HOST}\n", "")

    monkeypatch.setattr(binding, "run_command", run_command)
    assert binding.bind_managed_launch("seat-a", TOKEN, project, conn=conn) == 42
    assert commands == [["tmux", "display-message", "-p", "-t", "=seat-a", "#{pane_pid}"]]


def test_launch_pane_must_be_verified(kernel: Any, tmp_path: Any,
                                      monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([("SELECT tmux_session", Cursor(one={"tmux_session": "seat-a"}))])
    monkeypatch.setattr(binding, "run_command", lambda *a, **k: CommandResult(1, "", "no pane"))
    with pytest.raises(BindingRefused, match="launch_pane_not_verified"):
        binding.bind_managed_launch("seat-a", TOKEN, str(tmp_path), conn=conn)


def test_launch_child_must_belong_to_controller(kernel: Any, tmp_path: Any) -> None:
    conn = FakeConn([("SELECT tmux_session", Cursor(one={"tmux_session": "seat-a"}))])
    with pytest.raises(BindingRefused, match="launch_child_not_owned_by_controller"):
        binding.bind_managed_launch("seat-a", TOKEN, str(tmp_path), child_pid=HOST, conn=conn)


# ---- inspection and recorded service lookup --------------------------------------

@pytest.mark.parametrize(("row", "expected"), [
    (None, None),
    ({"agent_id": "seat-a", "generation_digest": DIGEST}, True),
    ({"agent_id": "seat-b", "generation_digest": DIGEST}, False),
    ({"agent_id": "seat-a", "generation_digest": "0" * 64}, False),
])
def test_inspect_launch_process_outcomes(kernel: Any, tmp_path: Any,
                                         monkeypatch: pytest.MonkeyPatch, row: Any,
                                         expected: bool | None) -> None:
    if row is not None:
        row = {**row, "project_path": str(tmp_path)}
    monkeypatch.setattr(binding, "_recorded_parent_binding", lambda conn, process: row)
    conn = FakeConn()
    assert binding.inspect_launch_process(HOST, "seat-a", str(tmp_path), TOKEN, conn=conn,
                                          atomic_write=forbidden_atomic_write) is expected
    assert conn.ran("lock_timeout") == [None]


def test_inspect_launch_process_failure_is_inconclusive(kernel: Any, tmp_path: Any,
                                                        monkeypatch: pytest.MonkeyPatch) -> None:
    def broken(conn: Any, process: Any) -> None:
        raise BindingRefused("ambiguous_process_binding")

    monkeypatch.setattr(binding, "_recorded_parent_binding", broken)
    assert binding.inspect_launch_process(HOST, "seat-a", str(tmp_path), TOKEN,
                                          conn=FakeConn()) is None


def _service_row(project: str) -> dict[str, Any]:
    return {"binding_id": 42, "reservation_id": 7, "agent_id": "seat-a", "project_path": project,
            "role": "builder", "lifecycle": "active", "state": "live", "persona": "syn",
            "generation_digest": DIGEST}


@pytest.fixture
def service_lookup(kernel: Any, tmp_path: Any, monkeypatch: pytest.MonkeyPatch) -> dict[str, Any]:
    row = _service_row(str(tmp_path))
    client = SimpleNamespace(chain=(kernel[SELF], kernel[PARENT]), host=kernel[PARENT])
    monkeypatch.setattr(binding, "inspect_stdio_client", lambda parent_transport: client)
    monkeypatch.setattr(binding, "_recorded_parent_binding", lambda conn, host: row)
    return {"row": row, "client": client}


def test_service_lookup_default_shape(service_lookup: Any, tmp_path: Any) -> None:
    result = binding.resolve_parent_service("memexon", expected_project=str(tmp_path),
                                            expected_generation=DIGEST, conn=FakeConn())
    assert len(result) == 11 and "persona" not in result
    assert result["generation"] == DIGEST and result["service_pid"] == PARENT


def test_service_lookup_persona_is_opt_in(service_lookup: Any) -> None:
    result = binding.resolve_parent_service("memexon", include_persona=True, conn=FakeConn())
    assert len(result) == 12 and result["persona"] == "syn"


@pytest.mark.parametrize(("kwargs", "reason"), [
    ({"service_name": ""}, "invalid_service_name"),
    ({"service_name": "x" * 81}, "invalid_service_name"),
    ({"expected_project": " "}, "invalid_expected_project"),
    ({"expected_generation": "A" * 64}, "invalid_expected_generation"),
    ({"expected_generation": "a" * 63}, "invalid_expected_generation"),
    ({"expected_project": "/elsewhere"}, "project_binding_mismatch"),
    ({"expected_generation": "a" * 64}, "reservation_generation_mismatch"),
])
def test_service_lookup_refusals(service_lookup: Any, kwargs: dict[str, Any], reason: str) -> None:
    arguments = {"service_name": "memexon", **kwargs}
    with pytest.raises(BindingRefused, match=reason):
        binding.resolve_parent_service(conn=FakeConn(), **arguments)


def test_service_lookup_refuses_changed_transport(service_lookup: Any, kernel: Any) -> None:
    service_lookup["client"].chain = (kernel[SELF], kernel[HOST])
    with pytest.raises(BindingRefused, match="service_transport_changed"):
        binding.resolve_parent_service("memexon", conn=FakeConn())


def test_service_lookup_without_binding(service_lookup: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(binding, "_recorded_parent_binding", lambda conn, host: None)
    with pytest.raises(BindingRefused, match="no_recorded_process_binding"):
        binding.resolve_parent_service("memexon", conn=FakeConn())


# ---- managed adoption --------------------------------------------------------------

def _panes(monkeypatch: pytest.MonkeyPatch, inventory: TmuxPaneInventory) -> None:
    monkeypatch.setattr(adoption, "list_tmux_panes", lambda **_: inventory)


def _tree(monkeypatch: pytest.MonkeyPatch, rows: dict[int, tuple[int, str]] | None) -> None:
    monkeypatch.setattr(adoption, "process_tree_snapshot",
                        lambda **_: ProcessTree(rows=rows, returncode=0 if rows else 1))


LISTED = TmuxPaneInventory(state="listed", panes=(TmuxPane(PANE_SHELL, False, "seat-a"),))
TREE = {HOST: (HOST_PARENT, "codex"), HOST_PARENT: (PANE_SHELL, "node"),
        PANE_SHELL: (1, "bash"), 1: (0, "systemd")}


@pytest.mark.parametrize("state", ["server_not_running", "socket_missing"])
def test_absent_tmux_adopts_nothing(kernel: Any, monkeypatch: pytest.MonkeyPatch, state: Any) -> None:
    _panes(monkeypatch, TmuxPaneInventory(state=state, returncode=1))
    assert adoption._adopt_managed_tmux(FakeConn(), (kernel[SELF], kernel[HOST])) is None


@pytest.mark.parametrize(("inventory", "reason"), [
    (TmuxPaneInventory(state="unavailable", returncode=1), "managed_process_inventory_unavailable"),
    (TmuxPaneInventory(state="malformed", malformed_row=1), "managed_process_inventory_invalid"),
    (TmuxPaneInventory(state="listed", panes=(TmuxPane(5, False, "a"), TmuxPane(5, True, "b"))),
     "ambiguous_managed_pane"),
])
def test_inventory_refusals(kernel: Any, monkeypatch: pytest.MonkeyPatch, inventory: Any,
                            reason: str) -> None:
    _panes(monkeypatch, inventory)
    with pytest.raises(BindingRefused, match=reason):
        adoption._adopt_managed_tmux(FakeConn(), (kernel[SELF], kernel[HOST]))


@pytest.mark.parametrize(("rows", "reason"), [
    (None, "managed_process_inventory_unavailable"),
    ({HOST: (HOST_PARENT, "codex")}, "managed_process_inventory_changed"),
    ({HOST: (HOST_PARENT, "codex"), HOST_PARENT: (HOST, "node")}, "managed_process_inventory_cycle"),
])
def test_tree_refusals(kernel: Any, monkeypatch: pytest.MonkeyPatch, rows: Any, reason: str) -> None:
    _panes(monkeypatch, LISTED)
    _tree(monkeypatch, rows)
    with pytest.raises(BindingRefused, match=reason):
        adoption._adopt_managed_tmux(FakeConn(), (kernel[SELF], kernel[HOST]))


def test_tree_depth_refusal(kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    _panes(monkeypatch, LISTED)
    _tree(monkeypatch, {pid: (pid + 1, "sh") for pid in range(HOST, HOST + 70)})
    with pytest.raises(BindingRefused, match="managed_process_inventory_depth"):
        adoption._adopt_managed_tmux(FakeConn(), (kernel[SELF], kernel[HOST]))


def test_client_outside_any_pane_adopts_nothing(kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    _panes(monkeypatch, TmuxPaneInventory(state="listed", panes=(TmuxPane(5, False, "a"),)))
    _tree(monkeypatch, TREE)
    assert adoption._adopt_managed_tmux(FakeConn(), (kernel[SELF], kernel[HOST])) is None


def _reservation(state: str = "live", agent: str = "seat-a") -> dict[str, Any]:
    return {"agent_id": agent, "lease_token": TOKEN, "project_path": "/p", "state": state}


@pytest.mark.parametrize(("reservations", "reason"), [
    ([_reservation(), _reservation(agent="seat-b")], "ambiguous_managed_reservation"),
    ([_reservation(state="pending")], "managed_enrollment_not_committed"),
])
def test_reservation_refusals(kernel: Any, monkeypatch: pytest.MonkeyPatch, reservations: Any,
                              reason: str) -> None:
    _panes(monkeypatch, LISTED)
    _tree(monkeypatch, TREE)
    monkeypatch.setattr(adoption, "lock_generation", lambda *a: {})
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=reservations))])
    with pytest.raises(BindingRefused, match=reason):
        adoption._adopt_managed_tmux(conn, (kernel[SELF], kernel[HOST]))


def test_adoption_binds_on_the_same_connection(kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    _panes(monkeypatch, LISTED)
    _tree(monkeypatch, TREE)
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=[_reservation()]))])
    seen: dict[str, Any] = {}
    monkeypatch.setattr(adoption, "lock_generation", lambda c, *a: seen.setdefault("lock", (c, a)))
    monkeypatch.setattr(adoption, "_bind_managed_host",
                        lambda c, host, *a: seen.setdefault("bind", (c, host, a)))
    monkeypatch.setattr(adoption, "_find", lambda c, chain: {"binding_id": 42})
    assert adoption._adopt_managed_tmux(conn, (kernel[SELF], kernel[HOST])) == {"binding_id": 42}
    assert seen["lock"][0] is conn and seen["bind"][0] is conn
    assert seen["bind"][1] == kernel[HOST] and seen["bind"][2] == ("seat-a", TOKEN, "/p")
    assert conn.ran("FROM agent_instance_reservations") == [(["seat-a"],)]


def test_bootstrap_logs_recorded_provider_without_provider_argument(
        kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    row = {"binding_id": 42, "agent_id": "seat-a", "model_provider": "anthropic/claude"}
    messages: list[str] = []
    monkeypatch.setattr(adoption, "_recorded_parent_binding", lambda conn, requester: row)
    monkeypatch.setattr(adoption, "_attach", lambda conn, found, service: found)
    monkeypatch.setattr(adoption, "log", lambda message, *args, **kwargs: messages.append(message))
    atomic_write, _ = transactions(FakeConn())
    assert adoption.bootstrap_parent_host("/p", atomic_write=atomic_write) == row
    assert "client=" not in messages[0]
    assert "client=anthropic/claude" in messages[-1]


def test_bootstrap_refuses_unknown_provider(kernel: Any) -> None:
    with pytest.raises(BindingRefused, match="invalid_provider"):
        adoption.bootstrap_parent_host("/p", "chatgpt", atomic_write=forbidden_atomic_write)


def test_bootstrap_waits_then_refuses_unrecorded_host(kernel: Any,
                                                      monkeypatch: pytest.MonkeyPatch) -> None:
    clock = iter([0.0, 0.5, 1.0, 2.5])
    monkeypatch.setattr(adoption, "monotonic", lambda: next(clock))
    monkeypatch.setattr(adoption, "sleep", lambda seconds: None)
    monkeypatch.setattr(adoption, "_recorded_parent_binding", lambda conn, requester: None)
    monkeypatch.setattr(adoption, "inspect_stdio_client",
                        lambda parent_transport: SimpleNamespace(chain=(kernel[SELF],)))
    monkeypatch.setattr(adoption, "_find", lambda conn, chain: None)
    monkeypatch.setattr(adoption, "_adopt_managed_tmux", lambda conn, chain: None)
    atomic_write, opened = transactions(FakeConn())
    with pytest.raises(BindingRefused, match="no_launcher_recorded_identity"):
        adoption.bootstrap_parent_host("/p", "codex", atomic_write=atomic_write)
    assert len(opened) == 3


@pytest.mark.parametrize("parent_transport", [True, False])
def test_bootstrap_reads_the_transport_the_caller_names(
        kernel: Any, monkeypatch: pytest.MonkeyPatch, parent_transport: bool) -> None:
    """With no recorded parent host, the stdio client is found through the launcher's
    transport or this process's own, as the entry point says."""
    asked: list[bool] = []

    def client(parent_transport: bool) -> SimpleNamespace:
        asked.append(parent_transport)
        return SimpleNamespace(chain=(kernel[SELF],))

    monkeypatch.setattr(adoption, "_recorded_parent_binding", lambda conn, requester: None)
    monkeypatch.setattr(adoption, "inspect_stdio_client", client)
    monkeypatch.setattr(adoption, "_find", lambda conn, chain: {"binding_id": 3})
    monkeypatch.setattr(adoption, "_attach", lambda conn, row, service: row)
    atomic_write, _ = transactions(FakeConn())
    adoption.bootstrap_parent_host("/p", "codex", atomic_write=atomic_write,
                                   parent_transport=parent_transport)
    assert asked == [parent_transport]


def test_bootstrap_refuses_a_non_boolean_transport_choice() -> None:
    with pytest.raises(TypeError, match="parent_transport must be boolean"):
        adoption.bootstrap_parent_host("/p", "codex", atomic_write=object(), parent_transport="yes")


def test_bootstrap_attaches_recorded_host(kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(adoption, "_recorded_parent_binding", lambda conn, requester: {"binding_id": 42})
    monkeypatch.setattr(adoption, "_attach", lambda conn, row, service: {"binding_id": 42,
                                                                         "service": service})
    atomic_write, opened = transactions(FakeConn())
    assert adoption.bootstrap_parent_host("/p", "claude", atomic_write=atomic_write) == {
        "binding_id": 42, "service": "bootstrap"}
    assert opened == [1]


# ---- dead-host release ---------------------------------------------------------------

@pytest.fixture
def presence(monkeypatch: pytest.MonkeyPatch) -> list[tuple[Any, ...]]:
    """The presence record the closure writes itself: no host effect carries it. The
    module's own presence functions are recorded here; their SQL is covered in
    test_presence.py and on real PostgreSQL."""
    calls: list[tuple[Any, ...]] = []
    monkeypatch.setattr(
        identity_reservations, "record_departure",
        lambda conn, agent_id, reservation=None, *, provenance=None, default_outcome="departed":
        calls.append(("departure", conn, agent_id, default_outcome)))
    monkeypatch.setattr(host_lifecycle, "mark_agent_offline",
                        lambda conn, agent_id: calls.append(("offline", conn, agent_id)))
    return calls


def _binding_row(pid: int = 49999, state: str = "live", digest: str = DIGEST,
                 uid: int = EUID) -> dict[str, Any]:
    return {"binding_id": 42, "agent_id": "seat-a", "lease_token": TOKEN, "state": state,
            "generation_digest": digest, "effective_uid": uid, "pid": pid, "boot_id": "boot",
            "pid_namespace": "ns", "start_ticks": 500}


def _closure_conn(row: Any, release: bool = True) -> FakeConn:
    released = {"reservation_id": 9, "seat_key": "seat"} if release else None
    return FakeConn([
        ("FROM agent_process_bindings b", Cursor(one=row)),
        ("UPDATE agent_instance_reservations SET state='closed'", Cursor(one=released)),
    ])


@pytest.mark.parametrize("row", [None, _binding_row(uid=EUID + 1), _binding_row(pid=HOST)])
def test_closure_skips_without_presence(kernel: Any, presence: Any, row: Any) -> None:
    conn = _closure_conn(row)
    assert host_lifecycle.close_binding_if_host_dead(42, conn=conn) is False
    assert presence == [] and conn.ran("UPDATE agent_process_bindings") == []


def test_stale_generation_closes_without_touching_replacement(kernel: Any, presence: Any) -> None:
    conn = _closure_conn(_binding_row(digest="0" * 64))
    assert host_lifecycle.close_binding_if_host_dead(42, conn=conn) is False
    assert presence == []
    assert conn.ran("UPDATE agent_process_bindings") == [(42,)]
    assert conn.ran("pg_notify") == [("42",)]


def test_dead_host_releases_on_one_connection(kernel: Any, presence: Any) -> None:
    conn = _closure_conn(_binding_row())
    atomic_write, opened = transactions(conn)
    assert host_lifecycle.close_binding_if_host_dead(42, atomic_write=atomic_write) is True
    assert opened == [1]
    assert presence == [("departure", conn, "seat-a", "disconnected"),
                        ("offline", conn, "seat-a")]
    assert conn.ran("UPDATE agent_instance_reservations SET state='closed'") == [("seat-a", TOKEN)]
    assert conn.ran("UPDATE agent_mcp_processes") == [(42,)]
    assert conn.ran("UPDATE agent_process_bindings") == [(42,)]
    assert conn.ran("pg_notify") == [("42",)]


def test_refused_release_defers_closure(kernel: Any, presence: Any) -> None:
    conn = _closure_conn(_binding_row(state="pending"), release=False)
    assert host_lifecycle.close_binding_if_host_dead(42, conn=conn) is False
    assert presence == []
    assert conn.ran("UPDATE agent_instance_reservations SET state='closed'") == [("seat-a", TOKEN)]
    assert conn.ran("UPDATE agent_process_bindings") == []


def test_closed_reservation_skips_release(kernel: Any, presence: Any) -> None:
    conn = _closure_conn(_binding_row(state="closed"))
    assert host_lifecycle.close_binding_if_host_dead(42, conn=conn) is True
    assert [call[0] for call in presence] == ["offline"]


def test_unknown_process_evidence_is_not_death(kernel: Any, presence: Any,
                                               monkeypatch: pytest.MonkeyPatch) -> None:
    from pyprocess import ProcessInspectionError

    def unreadable(pid: int) -> ProcessIdentity:
        raise ProcessInspectionError("unreadable")

    monkeypatch.setattr(host_lifecycle, "inspect_process", unreadable)
    with pytest.raises(ProcessInspectionError):
        host_lifecycle.close_binding_if_host_dead(42, conn=_closure_conn(_binding_row()))
    assert presence == []


def test_sweep_isolates_each_binding(kernel: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([("SELECT b.binding_id, r.agent_id FROM agent_process_bindings",
                      Cursor(many=[{"binding_id": 1, "agent_id": "agent-one"},
                                   {"binding_id": 2, "agent_id": "agent-two"},
                                   {"binding_id": 3, "agent_id": "agent-three"}]))])
    atomic_write, _opened = transactions(conn)
    outcomes = {1: True, 2: RuntimeError("database unavailable"), 3: False}

    def close(binding_id: int, **kwargs: Any) -> bool:
        assert kwargs["atomic_write"] is atomic_write
        outcome = outcomes[binding_id]
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    monkeypatch.setattr(host_lifecycle, "close_binding_if_host_dead", close)
    assert host_lifecycle.sweep_dead_process_bindings(atomic_write=atomic_write) == 1
    assert conn.ran("SELECT b.binding_id, r.agent_id FROM agent_process_bindings") == [(EUID,)]
