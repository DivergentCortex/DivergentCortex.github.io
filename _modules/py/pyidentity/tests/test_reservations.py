"""Reservations, launch tokens and the seat guard.

Every operation runs on exactly one connection: the caller's conn, or one atomic_write
transaction per step.
"""
from __future__ import annotations

import inspect
from contextlib import contextmanager
from typing import Any

import pytest

from pyidentity import launch_tokens, reclamation, reservations, seat_guard
from pyidentity.seat_guard import SeatAlreadyLive

SEAT = "proj-syn-claude"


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
                if isinstance(result, BaseException):
                    raise result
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


@contextmanager
def forbidden_atomic_write() -> Any:
    raise AssertionError("a second transaction was opened")
    yield  # pragma: no cover


class Effects:
    """The one host effect a reservation still has: the project row."""

    def __init__(self) -> None:
        self.projects: list[tuple[Any, str]] = []

    def ensure_project(self, conn: Any, project_path: str) -> None:
        self.projects.append((conn, project_path))


@pytest.fixture
def departures(monkeypatch: pytest.MonkeyPatch) -> list[tuple[Any, str, Any, Any, str]]:
    """The presence departure the module records itself on the transition's connection
    (no host effect carries it); its SQL is covered in test_presence.py."""
    calls: list[tuple[Any, str, Any, Any, str]] = []

    def record(conn: Any, agent_id: str, reservation: Any = None, *, provenance: Any = None,
               default_outcome: str = "departed") -> None:
        calls.append((conn, agent_id, reservation, provenance, default_outcome))

    monkeypatch.setattr(reservations, "record_departure", record)
    monkeypatch.setattr(reclamation, "record_departure", record)
    return calls


def inserted(params: Any) -> Cursor:
    return Cursor(one={"reservation_id": 90, "instance_no": params[1], "agent_id": params[2],
                       "project_path": params[3], "tmux_session": params[5], "state": "pending"})


def closure_rules() -> list[tuple[str, Any]]:
    return [("WHERE reservation_id=%s AND closed_at IS NULL FOR UPDATE",
             Cursor(one={"binding_id": 5}))]


# Instance naming

@pytest.mark.parametrize(("seat", "number", "expected"), [
    (SEAT, 1, SEAT),
    (SEAT, 2, "proj-syn-i2-claude"),
    ("solo", 3, "solo-i3-unknown"),
])
def test_instance_agent_id_reuses_the_seat_provider_token(seat: str, number: int,
                                                          expected: str) -> None:
    assert reservations._instance_agent_id(seat, number, "anthropic/claude") == expected


# Allocation

def test_reserve_allocates_the_next_instance_on_one_transaction(tmp_path: Any) -> None:
    conn = FakeConn([
        ("AS presence_fresh", Cursor(many=[])),
        ("COALESCE(MAX(instance_no)", Cursor(one={"max_no": 1})),
        ("SELECT reservation_id, state FROM agent_instance_reservations", Cursor(one=None)),
        ("INSERT INTO agent_instance_reservations", inserted),
    ])
    atomic_write, opened = transactions(conn)
    effects = Effects()
    row = reservations.reserve_agent_instance(
        f" {SEAT} ", str(tmp_path), model_provider="anthropic/claude",
        effects=effects, active_ttl_seconds=90, atomic_write=atomic_write)
    assert opened == [1]
    assert effects.projects == [(conn, str(tmp_path))]
    assert conn.ran("pg_advisory_xact_lock") == [(SEAT,)]
    assert conn.ran("AS presence_fresh") == [(90, SEAT, str(tmp_path))]
    assert row["agent_id"] == "proj-syn-i2-claude" and row["instance_no"] == 2
    assert row["tmux_session"] == "proj-syn-i2-claude"
    assert conn.ran("information_schema.columns") == []


def test_reserve_refuses_a_second_persistent_reservation(tmp_path: Any) -> None:
    conn = FakeConn([
        ("AS presence_fresh", Cursor(many=[])),
        ("COALESCE(MAX(instance_no)", Cursor(one={"max_no": 1})),
        ("SELECT reservation_id, state FROM agent_instance_reservations",
         Cursor(one={"reservation_id": 3, "state": "live"})),
    ])
    with pytest.raises(SeatAlreadyLive, match="already owns a live or pending reservation"):
        reservations.reserve_agent_instance(SEAT, str(tmp_path), effects=Effects(),
                                            active_ttl_seconds=90, conn=conn)
    assert conn.ran("INSERT INTO agent_instance_reservations") == []


@pytest.mark.parametrize(("seat", "lease"), [(" ", 120), (SEAT, 0)])
def test_reserve_rejects_blank_seat_and_non_positive_lease(seat: str, lease: int) -> None:
    with pytest.raises(ValueError):
        reservations.reserve_agent_instance(seat, "/tmp", lease_seconds=lease, effects=Effects(),
                                            active_ttl_seconds=90, atomic_write=forbidden_atomic_write)


def test_reserve_without_provenance_columns_writes_none(tmp_path: Any) -> None:
    conn = FakeConn([
        ("information_schema.columns", Cursor(one=None)),
        ("AS presence_fresh", Cursor(many=[])),
        ("COALESCE(MAX(instance_no)", Cursor(one={"max_no": 0})),
        ("INSERT INTO agent_instance_reservations", inserted),
    ])
    reservations.reserve_agent_instance(SEAT, str(tmp_path), launched_by="advisor",
                                        effects=Effects(), active_ttl_seconds=90, conn=conn)
    (insert_sql, params), = [call for call in conn.calls
                             if "INSERT INTO agent_instance_reservations" in call[0]]
    assert "launched_by" not in insert_sql and len(params) == 9


def test_reserve_abandons_expired_pending_leases_and_marks_them_offline(tmp_path: Any) -> None:
    conn = FakeConn([
        ("lease_expires_at=NULL\n           WHERE seat_key=%s", Cursor(many=[{"agent_id": "old"}])),
        ("AS presence_fresh", Cursor(many=[])),
        ("COALESCE(MAX(instance_no)", Cursor(one={"max_no": 0})),
        ("INSERT INTO agent_instance_reservations", inserted),
    ])
    reservations.reserve_agent_instance(SEAT, str(tmp_path), effects=Effects(),
                                        active_ttl_seconds=90, conn=conn)
    assert conn.ran("WHERE agent_id = ANY(%s)") == [(["old"],)]


@pytest.mark.parametrize(("proof", "resumed"), [
    ({"matches": False, "reason": "no_matching_cli_generation"}, True),
    ({"matches": False, "reason": "no_unique_live_pane"}, False),
    ({"matches": None, "reason": "tmux_inventory_unavailable"}, False),
    ({"matches": True, "reason": "original_cli_generation"}, False),
])
def test_job_resume_requires_the_prior_holder_proven_gone_on_the_same_conn(
        tmp_path: Any, monkeypatch: pytest.MonkeyPatch, proof: dict[str, Any],
        resumed: bool) -> None:
    project = str(tmp_path)
    existing = {"reservation_id": 4, "agent_id": SEAT, "project_path": project,
                "tmux_session": SEAT, "lease_token": "old"}
    conn = FakeConn([
        ("AND project_path=%s AND session_id=%s", Cursor(one=existing)),
        ("WHERE reservation_id=%s RETURNING *",
         Cursor(one={"reservation_id": 4, "instance_no": 1, "state": "pending"})),
        ("COALESCE(MAX(instance_no)", Cursor(one={"max_no": 1})),
        ("INSERT INTO agent_instance_reservations", inserted),
    ])
    seen: list[Any] = []

    def proof_fn(*args: Any, conn: Any = None, atomic_write: Any = None) -> dict[str, Any]:
        seen.append((args, conn, atomic_write))
        return proof

    monkeypatch.setattr(reservations, "inspect_launch_generation", proof_fn)
    row = reservations.reserve_agent_instance(SEAT, project, session_id="s-1", job_launch=True,
                                              effects=Effects(), active_ttl_seconds=90, conn=conn)
    assert seen == [((SEAT, project, SEAT, "old"), conn, None)]
    assert conn.ran("AS presence_fresh") == []
    assert (row["reservation_id"] == 4) is resumed


# Tokens

def test_lookup_strips_the_token_from_the_returned_row() -> None:
    conn = FakeConn([("WHERE r.lease_token = %s",
                      Cursor(one={"agent_id": "a", "lease_token": "t", "token_valid": True}))])
    assert launch_tokens.lookup_launch_token(" t ", conn=conn) == {"agent_id": "a",
                                                                   "token_valid": True}
    assert conn.ran("WHERE r.lease_token = %s") == [("t",)]


@pytest.mark.parametrize(("row", "reason"), [
    (None, "unknown_token"),
    ({"token_valid": False, "state": "pending"}, "expired"),
    ({"token_valid": False, "state": "closed"}, "closed"),
    ({"token_valid": False, "state": "abandoned"}, "abandoned"),
    ({"token_valid": True, "state": "live"}, None),
])
def test_verify_launch_token_reasons(row: dict[str, Any] | None, reason: str | None) -> None:
    if row is not None:
        row = {**row, "agent_id": "a", "reservation_id": 1, "seat_key": "s",
               "project_path": "/p", "lease_expires_at": None, "lease_token": "t"}
    result = launch_tokens.verify_launch_token(
        "t", conn=FakeConn([("WHERE r.lease_token = %s", Cursor(one=row))]))
    assert result["reason"] == reason and result["valid"] is (reason is None)
    assert "lease_token" not in result


def test_verify_blank_token_needs_no_database() -> None:
    assert launch_tokens.verify_launch_token("  ", atomic_write=forbidden_atomic_write) == {
        "valid": False, "reason": "missing_token"}


# Lifecycle

def closed_row() -> dict[str, Any]:
    return {"reservation_id": 12, "seat_key": SEAT, "agent_id": SEAT, "state": "closed"}


def test_release_standalone_closes_the_binding_in_the_reservations_transaction(
        departures: Any) -> None:
    conn = FakeConn([("SET state='closed'", Cursor(one=closed_row())), *closure_rules()])
    atomic_write, opened = transactions(conn)
    row = reservations.release_agent_instance(SEAT, "tok", provenance={"by": "op"},
                                              atomic_write=atomic_write)
    assert row == closed_row() and opened == [1]
    assert departures == [(conn, SEAT, closed_row(), {"by": "op"}, "departed")]
    assert conn.ran("SET status = 'offline'") == [(SEAT,)]
    assert conn.ran("SET closed_at=clock_timestamp() WHERE binding_id=%s") == [(5,)]


def test_release_on_a_caller_conn_closes_the_binding_on_that_conn(departures: Any) -> None:
    conn = FakeConn([("SET state='closed'", Cursor(one=closed_row())), *closure_rules()])
    reservations.release_agent_instance(SEAT, conn=conn, atomic_write=forbidden_atomic_write)
    assert conn.ran("SET closed_at=clock_timestamp() WHERE binding_id=%s") == [(5,)]


def test_release_with_no_open_reservation_touches_nothing_else(departures: Any) -> None:
    conn = FakeConn()
    assert reservations.release_agent_instance(SEAT, conn=conn) is None
    assert departures == [] and conn.ran("SET status = 'offline'") == []
    assert conn.ran("FOR UPDATE") == []


def test_abandon_records_launch_failed_and_closes_the_binding(departures: Any) -> None:
    conn = FakeConn([("WHERE agent_id=%s AND lease_token=%s AND state='pending'",
                      Cursor(one=closed_row())), *closure_rules()])
    atomic_write, opened = transactions(conn)
    assert reservations.abandon_agent_instance(SEAT, "tok", atomic_write=atomic_write) is True
    assert opened == [1]
    assert departures[0][4] == "launch_failed"


def test_release_abandon_and_shutdown_take_no_host_effects() -> None:
    for operation in (reservations.release_agent_instance, reservations.abandon_agent_instance,
                      reservations.shutdown_generation):
        assert "effects" not in inspect.signature(operation).parameters


def test_finalize_activates_only_the_exact_unexpired_token() -> None:
    conn = FakeConn([("SET state='live'", Cursor(one={"reservation_id": 1, "seat_key": SEAT}))])
    assert reservations.finalize_agent_instance(SEAT, "tok", conn=conn) is not None
    (sql, params), = conn.calls
    assert "lease_token=%s AND state='pending'" in sql and params == (SEAT, "tok")


# Relief intent and first tool service

class UndefinedColumn(Exception):
    sqlstate = "42703"


def test_relief_intent_without_provenance_columns_returns_none() -> None:
    conn = FakeConn([("SET relieved_by=%s", UndefinedColumn("no column"))])
    assert reservations.record_relief_intent(SEAT, initiated_by="op", mechanism="Conduxon",
                                             conn=conn) is None
    assert reservations.clear_relief_intent(
        SEAT, conn=FakeConn([("SET relieved_by=NULL", UndefinedColumn("x"))])) == 0


def test_relief_intent_other_failures_propagate() -> None:
    conn = FakeConn([("SET relieved_by=%s", RuntimeError("down"))])
    with pytest.raises(RuntimeError):
        reservations.record_relief_intent(SEAT, initiated_by="op", mechanism="m", conn=conn)


def test_relief_intent_records_and_clears() -> None:
    row = {"reservation_id": 3, "agent_id": SEAT}
    conn = FakeConn([("SET relieved_by=%s", Cursor(one=row)),
                     ("SET relieved_by=NULL", Cursor(rowcount=1))])
    assert reservations.record_relief_intent(SEAT, initiated_by="op", mechanism="m",
                                             operation_id="o", reason="r", conn=conn) == row
    assert conn.ran("SET relieved_by=%s") == [("op", "m", "o", "r", SEAT)]
    assert reservations.clear_relief_intent(SEAT, conn=conn) == 1


def test_record_tool_service_marks_reservation_then_agent() -> None:
    assert reservations.record_tool_service("", conn=FakeConn()) is False
    conn = FakeConn([("RETURNING reservation_id", Cursor(one={"reservation_id": 1}))])
    assert reservations.record_tool_service(SEAT, "tok", conn=conn) is True
    assert conn.ran("UPDATE agents SET first_tool_at") == [(SEAT,)]


# Reclamation

def test_reclaim_abandons_only_proven_gone_generations(monkeypatch: pytest.MonkeyPatch,
                                                       departures: Any) -> None:
    candidates = [
        {"reservation_id": 1, "state": "pending", "agent_id": "p", "project_path": "/p",
         "tmux_session": "p", "lease_token": "t1"},
        {"reservation_id": 2, "state": "live", "agent_id": "gone", "project_path": "/p",
         "tmux_session": "gone", "lease_token": "t2"},
        {"reservation_id": 3, "state": "live", "agent_id": "bound", "project_path": "/p",
         "tmux_session": "bound", "lease_token": "t3"},
        {"reservation_id": 4, "state": "live", "agent_id": "unknown", "project_path": "/p",
         "tmux_session": "unknown", "lease_token": "t4"},
    ]
    conn = FakeConn([
        ("FOR UPDATE OF r SKIP LOCKED", Cursor(many=candidates)),
        ("generation_digest=encode", lambda params: Cursor(
            one={"binding_id": 8} if params[0] == 3 else None)),
        ("WHERE reservation_id = ANY(%s) AND state='pending'", Cursor(rowcount=1)),
        ("WHERE reservation_id = ANY(%s) AND state='live'", Cursor(rowcount=1)),
        *closure_rules(),
    ])
    atomic_write, opened = transactions(conn)
    swept: list[Any] = []
    proofs: list[Any] = []

    def proof_fn(agent_id: str, *args: Any, conn: Any = None,
                 atomic_write: Any = None) -> dict[str, Any]:
        proofs.append((agent_id, conn))
        return ({"matches": False, "reason": "no_matching_cli_generation"} if agent_id == "gone"
                else {"matches": None, "reason": "tmux_inventory_unavailable"})

    monkeypatch.setattr(reclamation, "inspect_launch_generation", proof_fn)
    monkeypatch.setattr(reclamation, "sweep_dead_process_bindings",
                        lambda **kwargs: swept.append(kwargs))
    total = reclamation.reclaim_stale_reservations(
        "/p", active_ttl_seconds=90, atomic_write=atomic_write)
    assert total == 2
    assert swept == [{"atomic_write": atomic_write}]
    assert proofs == [("gone", conn), ("unknown", conn)]
    assert conn.ran("WHERE reservation_id = ANY(%s) AND state='live'") == [([2],)]
    assert conn.ran("FOR UPDATE OF r SKIP LOCKED") == [(90, "/p")]
    assert [d[1] for d in departures] == ["p", "gone"]
    assert {d[4] for d in departures} == {"expired"}
    assert all(d[0] is conn for d in departures)
    assert opened == [1, 1]


# Seat guard

def test_seat_guard_refuses_a_pending_launch() -> None:
    conn = FakeConn([("AS presence_fresh", Cursor(many=[
        {"state": "pending", "agent_id": SEAT, "presence_fresh": False}]))])
    with pytest.raises(SeatAlreadyLive, match="reason=pending_launch"):
        seat_guard.require_available_seat(conn, SEAT, "/p", active_ttl_seconds=90,
                                          caller="advisor")


def test_seat_guard_refuses_fresh_live_presence(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([("AS presence_fresh", Cursor(many=[
        {"state": "live", "agent_id": SEAT, "project_path": "/p", "tmux_session": SEAT,
         "lease_token": "t", "presence_fresh": True, "reservation_id": 6}]))])
    monkeypatch.setattr(seat_guard, "inspect_launch_generation",
                        lambda *a, **k: {"matches": None, "reason": "tmux_inventory_unavailable"})
    with pytest.raises(SeatAlreadyLive, match="caller=launcher reason=fresh_presence"):
        seat_guard.require_available_seat(conn, SEAT, "/p", active_ttl_seconds=90)


def test_seat_guard_reclaims_a_dead_live_generation_on_the_allocator_conn(
        monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([
        ("AS presence_fresh", Cursor(many=[
            {"state": "live", "agent_id": SEAT, "project_path": "/p", "tmux_session": SEAT,
             "lease_token": "t", "presence_fresh": False, "reservation_id": 6}])),
        ("WHERE reservation_id=%s AND state='live'", Cursor(rowcount=1)),
        *closure_rules(),
    ])
    seen: list[Any] = []

    def proof_fn(*args: Any, conn: Any = None, atomic_write: Any = None) -> dict[str, Any]:
        seen.append((conn, atomic_write))
        return {"matches": False, "reason": "no_matching_cli_generation"}

    monkeypatch.setattr(seat_guard, "inspect_launch_generation", proof_fn)
    seat_guard.require_available_seat(conn, SEAT, "/p", active_ttl_seconds=90)
    assert seen == [(conn, None)]
    assert conn.ran("SET closed_at=clock_timestamp() WHERE binding_id=%s") == [(5,)]


def test_seat_guard_raises_when_the_stale_row_changed_under_it(
        monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([
        ("AS presence_fresh", Cursor(many=[
            {"state": "live", "agent_id": SEAT, "project_path": "/p", "tmux_session": SEAT,
             "lease_token": "t", "presence_fresh": False, "reservation_id": 6}])),
        ("WHERE reservation_id=%s AND state='live'", Cursor(rowcount=0)),
    ])
    monkeypatch.setattr(seat_guard, "inspect_launch_generation",
                        lambda *a, **k: {"matches": False, "reason": "no_matching_cli_generation"})
    with pytest.raises(RuntimeError, match="retry the launch"):
        seat_guard.require_available_seat(conn, SEAT, "/p", active_ttl_seconds=90)
