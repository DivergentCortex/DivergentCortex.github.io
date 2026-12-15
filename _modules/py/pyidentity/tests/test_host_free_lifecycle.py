"""Operations that complete the identity lifecycle with no host object.

An MCP server calls init_identity with a stored credential name and nothing else, then
admits a connection, verifies it, records tool service, closes a dead host's binding and
reclaims stale reservations. None of those needs host effects; the ones that do (a
reservation's project row, registration, enrollment, a launch association) raise
IdentityHostRequired instead of failing somewhere deeper. No database: a recording
connection answers the SQL, and the real presence and release code runs on it.
"""
from __future__ import annotations

import hashlib
import inspect
import os
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

import pytest

import pyidentity
from pyidentity import (
    activation,
    adoption,
    binding,
    connection,
    control,
    generation,
    generation_proof,
    host_lifecycle,
    labels,
    launch_tokens,
    presence,
    reclamation,
    registration,
    reservations,
    resolver,
    runtime,
    seat_guard,
    service_bootstrap,
    watch,
)
from pyidentity.errors import BindingRefused
from pyprocess import ProcessNotRunning

EUID = os.geteuid()
TOKEN = "lease-token-3"
DIGEST = hashlib.sha256(TOKEN.encode()).hexdigest()


class Cursor:
    def __init__(self, one: Any = None, many: list[Any] | None = None, rowcount: int = 0) -> None:
        self.one, self.many, self.rowcount = one, many or [], rowcount

    def fetchone(self) -> Any:
        return self.one

    def fetchall(self) -> list[Any]:
        return self.many


class FakeConn:
    def __init__(self, rules: list[tuple[str, Any]] | None = None) -> None:
        self.rules = rules or []
        self.calls: list[tuple[str, Any]] = []

    def execute(self, sql: str, params: Any = None) -> Cursor:
        self.calls.append((sql, params))
        for needle, result in self.rules:
            if needle in sql:
                return result
        return Cursor()

    def ran(self, needle: str) -> list[Any]:
        return [params for sql, params in self.calls if needle in sql]


class UnusedConn:
    """A connection a host-requiring operation must refuse before ever touching."""

    def execute(self, sql: str, params: Any = None) -> Any:
        raise AssertionError("the operation reached the database before refusing")


def transactions(conn: FakeConn) -> Any:
    @contextmanager
    def atomic_write() -> Any:
        yield conn

    return atomic_write


@pytest.fixture(autouse=True)
def no_host() -> Iterator[None]:
    """What a consumer's startup does: a credential name, and no host object."""
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300)
    yield
    pyidentity.close_identity()


def test_init_identity_takes_no_host_and_names_the_requirement_when_one_is_needed() -> None:
    assert runtime.is_initialized()
    with pytest.raises(pyidentity.IdentityHostRequired, match="needs host effects") as refused:
        runtime.host_effects()
    # Callers that catch the not-initialized refusal, or ValueError, keep catching it.
    assert isinstance(refused.value, pyidentity.IdentityNotInitialized)
    assert isinstance(refused.value, ValueError)
    assert runtime.host_effects("caller effects") == "caller effects"


def test_before_init_the_refusal_is_not_initialized_not_host_required() -> None:
    pyidentity.close_identity()
    with pytest.raises(pyidentity.IdentityNotInitialized) as refused:
        runtime.host_effects()
    assert not isinstance(refused.value, pyidentity.IdentityHostRequired)


# The operations that genuinely need the host's effects refuse without one, untouched DB

def test_reserve_register_and_activate_refuse_without_a_host() -> None:
    with pytest.raises(pyidentity.IdentityHostRequired):
        pyidentity.reserve_agent_instance("seat-a-claude", "/tmp", conn=UnusedConn())
    with pytest.raises(pyidentity.IdentityHostRequired):
        pyidentity.register_agent_identity("seat-a-claude", "/tmp", conn=UnusedConn())
    with pytest.raises(pyidentity.IdentityHostRequired):
        pyidentity.activate_launch_identity("seat-a-claude", TOKEN, "/tmp", conn=UnusedConn())


def test_the_control_verbs_that_carry_host_policy_refuse_without_a_host(tmp_path: Any,
                                                                        monkeypatch: Any) -> None:
    atomic_write = transactions(FakeConn())
    project = str(tmp_path)
    for request in (
            {"action": "enroll", "seat_key": "seat-a-claude", "project_path": project,
             "role": "builder"},
            {"action": "provider_session", "project_path": project}):
        with pytest.raises(pyidentity.IdentityHostRequired):
            control.handle_control(request, atomic_write=atomic_write)
    monkeypatch.setattr(control, "bind_managed_launch", lambda *a, **k: 12)
    with pytest.raises(pyidentity.IdentityHostRequired):
        control.handle_control(
            {"action": "bind", "agent_id": "seat-a-claude", "lease_token": TOKEN,
             "project_path": project, "launch_id": 31}, atomic_write=atomic_write)


# The control verbs that do not

def test_resolve_release_and_a_plain_bind_run_without_a_host(tmp_path: Any,
                                                             monkeypatch: Any) -> None:
    atomic_write = transactions(FakeConn())
    with pytest.raises(BindingRefused, match="unsupported_resolution_fields"):
        control.handle_control({"action": "resolve", "service_name": "connexon",
                                "agent_hint": "x"}, atomic_write=atomic_write)
    assert control.handle_control(
        {"action": "release", "agent_id": "seat-a-claude", "lease_token": TOKEN},
        atomic_write=atomic_write) == {"ok": False, "already_closed": False}
    monkeypatch.setattr(control, "bind_managed_launch", lambda *a, **k: 12)
    assert control.handle_control(
        {"action": "bind", "agent_id": "seat-a-claude", "lease_token": TOKEN,
         "project_path": str(tmp_path)}, atomic_write=atomic_write) == {
        "ok": True, "binding_id": 12}


# The operations an MCP server calls

def dead_host_row(state: str = "live") -> dict[str, Any]:
    return {"binding_id": 42, "agent_id": "seat-a-claude", "lease_token": TOKEN, "state": state,
            "generation_digest": DIGEST, "effective_uid": EUID, "pid": 49999, "boot_id": "boot",
            "pid_namespace": "ns", "start_ticks": 500}


def test_close_binding_if_host_dead_releases_and_records_presence_with_no_host(
        monkeypatch: pytest.MonkeyPatch) -> None:
    def gone(pid: int) -> Any:
        raise ProcessNotRunning("absent")

    monkeypatch.setattr(host_lifecycle, "inspect_process", gone)
    conn = FakeConn([
        ("FROM agent_process_bindings b", Cursor(one=dead_host_row())),
        ("UPDATE agent_instance_reservations SET state='closed'",
         Cursor(one={"reservation_id": 9, "seat_key": "seat"})),
        ("WHERE reservation_id=%s AND closed_at IS NULL FOR UPDATE", Cursor(one={"binding_id": 5})),
    ])
    assert pyidentity.close_binding_if_host_dead(42, atomic_write=transactions(conn)) is True
    # The module's own presence code locked the agent on this connection twice: once for
    # the release's departure and once for the offline transition.
    assert conn.ran("FROM agents WHERE agent_id = %s FOR UPDATE") == [
        (300, "seat-a-claude"), (300, "seat-a-claude")]
    assert conn.ran("UPDATE agent_mcp_processes") == [(42,)]
    assert conn.ran("UPDATE agent_process_bindings") == [(5,), (42,)]


def test_reclaim_stale_reservations_abandons_and_records_presence_with_no_host() -> None:
    pending = {"reservation_id": 1, "state": "pending", "agent_id": "p", "project_path": "/p",
               "tmux_session": "p", "lease_token": "t1"}
    conn = FakeConn([
        ("SELECT binding_id FROM agent_process_bindings", Cursor(many=[])),
        ("FOR UPDATE OF r SKIP LOCKED", Cursor(many=[pending])),
        ("AND state='pending' AND lease_expires_at < NOW()", Cursor(rowcount=1)),
    ])
    assert pyidentity.reclaim_stale_reservations("/p", atomic_write=transactions(conn)) == 1
    assert conn.ran("FOR UPDATE OF r SKIP LOCKED") == [(300, "/p")]
    assert conn.ran("FROM agents WHERE agent_id = %s FOR UPDATE") == [(300, "p")]


def test_first_tool_service_and_reservation_reads_need_no_host() -> None:
    conn = FakeConn([
        ("RETURNING reservation_id", Cursor(one={"reservation_id": 1})),
        ("SELECT * FROM agent_instance_reservations", Cursor(one={"agent_id": "seat-a-claude"})),
    ])
    assert pyidentity.record_tool_service("seat-a-claude", TOKEN, conn=conn) is True
    assert pyidentity.get_agent_instance_reservation("seat-a-claude", conn=conn) == {
        "agent_id": "seat-a-claude"}


def test_verification_of_an_unadmitted_connection_refuses_as_a_binding_refusal_not_a_host_one() -> None:
    state = pyidentity.ConnectionBindingState()
    with pytest.raises(ValueError) as refused:
        pyidentity.verify_process_binding(state, service_name="connexon")
    assert not isinstance(refused.value, pyidentity.IdentityHostRequired)


# Structural: the modules every consumer calls never reach for the host

HOST_FREE = (connection, resolver, adoption, binding, host_lifecycle, reclamation, presence,
             service_bootstrap, watch, generation, generation_proof, seat_guard, launch_tokens,
             labels)


@pytest.mark.parametrize("module", HOST_FREE, ids=lambda module: module.__name__)
def test_host_free_modules_never_ask_for_host_effects(module: Any) -> None:
    assert "host_effects" not in inspect.getsource(module)


def test_only_the_operations_that_carry_host_policy_ask_for_it() -> None:
    for module in (registration, activation, control, reservations):
        assert "host_effects" in inspect.getsource(module)
    assert "host_effects" in inspect.getsource(reservations.reserve_agent_instance)
    for operation in (reservations.release_agent_instance, reservations.abandon_agent_instance,
                      reservations.shutdown_generation, reclamation.reclaim_stale_reservations,
                      reclamation.reap_tmux_dead_reservations,
                      host_lifecycle.close_binding_if_host_dead,
                      host_lifecycle.sweep_dead_process_bindings,
                      service_bootstrap.serve_recorded_host):
        assert "effects" not in inspect.signature(operation).parameters
        assert "binding_effects" not in inspect.signature(operation).parameters
