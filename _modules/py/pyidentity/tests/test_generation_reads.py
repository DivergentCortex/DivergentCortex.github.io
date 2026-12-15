"""Module-owned generation reads: the digest SQL, the launch boundary, the
token-free live proof and the tmux reap decision.

No consumer restates them: no consumer selects lease_token into
application code, and the generation digest is defined once, in generation.py.
"""
from __future__ import annotations

from contextlib import contextmanager
from datetime import UTC, datetime
from typing import Any

import pytest

from pyidentity import generation, generation_proof, reclamation, runtime
from pyidentity.errors import BindingRefused

TOKEN = "lease-token-9"


class Cursor:
    def __init__(self, one: Any = None, many: list[Any] | None = None) -> None:
        self.one, self.many = one, many or []

    def fetchone(self) -> Any:
        return self.one

    def fetchall(self) -> list[Any]:
        return self.many


class FakeConn:
    def __init__(self, rules: list[tuple[str, Any]]) -> None:
        self.rules = rules
        self.calls: list[tuple[str, Any]] = []

    def execute(self, sql: str, params: Any = None) -> Cursor:
        self.calls.append((sql, params))
        for needle, result in self.rules:
            if needle in sql:
                if isinstance(result, BaseException):
                    raise result
                return result
        return Cursor()

    def sql(self) -> str:
        return " ".join(statement for statement, _ in self.calls)


def transactions(conn: FakeConn) -> tuple[Any, list[int]]:
    opened: list[int] = []

    @contextmanager
    def atomic_write() -> Any:
        opened.append(1)
        yield conn

    return atomic_write, opened


# generation_digest_sql

def test_digest_sql_is_the_one_sha256_hex_definition() -> None:
    assert generation.generation_digest_sql() == (
        "encode(sha256(convert_to(lease_token, 'UTF8')), 'hex')")
    assert generation.generation_digest_sql("r") == (
        "encode(sha256(convert_to(r.lease_token, 'UTF8')), 'hex')")


@pytest.mark.parametrize("alias", ["r; DROP TABLE agents", "a b", "1x", "r.x", "'"])
def test_digest_sql_refuses_a_non_identifier_alias(alias: str) -> None:
    with pytest.raises(ValueError, match="identifier"):
        generation.generation_digest_sql(alias)


def test_live_generation_read_composes_the_same_definition() -> None:
    conn = FakeConn([("agent_instance_reservations", Cursor(many=[]))])
    assert generation.get_live_generation(conn, "seat-a") is None
    assert generation.generation_digest_sql() in conn.sql()


# get_launch_boundary

def test_launch_boundary_is_the_newest_reservation_created_at() -> None:
    stamp = datetime(2026, 11, 12, 9, 0, tzinfo=UTC)
    conn = FakeConn([("SELECT created_at", Cursor(one={"created_at": stamp}))])
    assert generation.get_launch_boundary(conn, "seat-a") == stamp
    assert "ORDER BY reservation_id DESC LIMIT 1" in conn.sql()


def test_launch_boundary_is_none_without_a_reservation() -> None:
    assert generation.get_launch_boundary(FakeConn([]), "seat-a") is None


def test_launch_boundary_failure_propagates() -> None:
    conn = FakeConn([("SELECT created_at", RuntimeError("database unavailable"))])
    with pytest.raises(RuntimeError, match="database unavailable"):
        generation.get_launch_boundary(conn, "seat-a")


# inspect_live_generation

def _live_row(**fields: Any) -> dict[str, Any]:
    return {"reservation_id": 7, "project_path": "/p", "tmux_session": "seat-a",
            "lease_token": TOKEN, **fields}


def test_live_proof_hands_the_token_to_the_proof_and_never_to_the_caller(
        monkeypatch: pytest.MonkeyPatch) -> None:
    seen: dict[str, Any] = {}

    def proof(agent_id: str, project_path: str, tmux_session: str, lease_token: str | None, *,
              conn: Any = None, atomic_write: Any = None) -> dict[str, Any]:
        seen.update(agent_id=agent_id, project=project_path, session=tmux_session,
                    token=lease_token, conn=conn)
        return {"matches": True, "reason": "original_cli_generation", "pid": 4242}

    monkeypatch.setattr(generation_proof, "inspect_launch_generation", proof)
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=[_live_row()]))])
    result = generation_proof.inspect_live_generation("seat-a", "/p", "seat-a", conn=conn)
    assert result == {"matches": True, "reason": "original_cli_generation", "pid": 4242,
                      "reservation_id": 7, "project_path": "/p", "tmux_session": "seat-a"}
    assert "lease_token" not in result and TOKEN not in repr(result)
    assert seen == {"agent_id": "seat-a", "project": "/p", "session": "seat-a", "token": TOKEN,
                    "conn": conn}
    assert "FOR SHARE" not in conn.sql()
    assert "state = 'live'" in conn.sql()


def test_live_proof_can_pin_the_generation(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(generation_proof, "inspect_launch_generation",
                        lambda *a, **k: {"matches": None, "reason": "tmux_inventory_unavailable"})
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=[_live_row()]))])
    result = generation_proof.inspect_live_generation("seat-a", "/p", "seat-a", conn=conn,
                                                      lock=True)
    assert result["matches"] is None and result["reservation_id"] == 7
    assert conn.sql().rstrip().endswith("FOR SHARE")


def test_live_proof_without_a_live_reservation_is_not_a_match(
        monkeypatch: pytest.MonkeyPatch) -> None:
    def forbidden(*args: Any, **kwargs: Any) -> None:
        raise AssertionError("no process proof without a live generation")

    monkeypatch.setattr(generation_proof, "inspect_launch_generation", forbidden)
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=[]))])
    assert generation_proof.inspect_live_generation("seat-a", "/p", "seat-a", conn=conn) == {
        "matches": False, "reason": "no_live_generation"}


def test_live_proof_refuses_two_live_generations() -> None:
    conn = FakeConn([("FROM agent_instance_reservations",
                      Cursor(many=[_live_row(), _live_row(reservation_id=8)]))])
    with pytest.raises(BindingRefused, match="ambiguous_live_generation"):
        generation_proof.inspect_live_generation("seat-a", "/p", "seat-a", conn=conn)


@pytest.mark.parametrize("agent_id", ["", "  ", None])
def test_live_proof_refuses_a_missing_agent(agent_id: Any) -> None:
    with pytest.raises(BindingRefused, match="missing_agent_id"):
        generation_proof.inspect_live_generation(agent_id, "/p", "seat-a", conn=FakeConn([]))


def test_live_proof_lookup_failure_is_not_absence() -> None:
    conn = FakeConn([("FROM agent_instance_reservations", RuntimeError("pool_timeout"))])
    with pytest.raises(RuntimeError, match="pool_timeout"):
        generation_proof.inspect_live_generation("seat-a", "/p", "seat-a", conn=conn)


def test_live_proof_needs_a_host_connection() -> None:
    with pytest.raises(ValueError, match="atomic_write"):
        generation_proof.inspect_live_generation("seat-a", "/p", "seat-a")


# reap_tmux_dead_reservations

LIVE = [
    {"reservation_id": 1, "agent_id": "seat-a", "tmux_session": "a", "lease_token": "ta"},
    {"reservation_id": 2, "agent_id": "seat-b", "tmux_session": "b", "lease_token": "tb"},
    {"reservation_id": 3, "agent_id": "seat-c", "tmux_session": "c", "lease_token": "tc"},
]


class Recorder:
    def __init__(self, failing: str | None = None) -> None:
        self.released: list[tuple[str, str, Any]] = []
        self.failing = failing

    def __call__(self, agent_id: str, lease_token: str, *, conn: Any) -> dict[str, Any]:
        if agent_id == self.failing:
            raise RuntimeError("database unavailable")
        self.released.append((agent_id, lease_token, conn))
        return {"agent_id": agent_id}


def _reap_setup(monkeypatch: pytest.MonkeyPatch, failing: str | None = None
                ) -> tuple[FakeConn, Any, list[int], Recorder]:
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=LIVE))])
    atomic_write, opened = transactions(conn)
    recorder = Recorder(failing)
    monkeypatch.setattr(reclamation, "release_agent_instance", recorder)
    return conn, atomic_write, opened, recorder


def test_reap_releases_only_the_sessions_confirmed_gone(monkeypatch: pytest.MonkeyPatch) -> None:
    conn, atomic_write, opened, recorder = _reap_setup(monkeypatch)
    assert reclamation.reap_tmux_dead_reservations(
        "/p", ["a"], atomic_write=atomic_write) == 2
    assert [(agent, token) for agent, token, _ in recorder.released] == [
        ("seat-b", "tb"), ("seat-c", "tc")]
    assert all(connection is conn for _, _, connection in recorder.released)
    assert len(opened) == 3, "one read transaction plus one release transaction per reservation"


def test_reap_with_a_confirmed_empty_server_releases_every_reservation(
        monkeypatch: pytest.MonkeyPatch) -> None:
    _, atomic_write, _, recorder = _reap_setup(monkeypatch)
    assert reclamation.reap_tmux_dead_reservations(
        "/p", [], atomic_write=atomic_write) == 3
    assert len(recorder.released) == 3


def test_reap_with_undetermined_liveness_preserves_everything(
        monkeypatch: pytest.MonkeyPatch) -> None:
    _, atomic_write, opened, recorder = _reap_setup(monkeypatch)
    assert reclamation.reap_tmux_dead_reservations(
        "/p", None, atomic_write=atomic_write) == 0
    assert recorder.released == [] and len(opened) == 1


def test_reap_failure_defers_only_that_reservation(monkeypatch: pytest.MonkeyPatch) -> None:
    _, atomic_write, _, recorder = _reap_setup(monkeypatch, failing="seat-b")
    assert reclamation.reap_tmux_dead_reservations(
        "/p", [], atomic_write=atomic_write) == 2
    assert [agent for agent, _, _ in recorder.released] == ["seat-a", "seat-c"]


def test_reap_without_live_reservations_does_nothing(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([("FROM agent_instance_reservations", Cursor(many=[]))])
    atomic_write, _ = transactions(conn)
    recorder = Recorder()
    monkeypatch.setattr(reclamation, "release_agent_instance", recorder)
    assert reclamation.reap_tmux_dead_reservations(
        "/p", None, atomic_write=atomic_write) == 0
    assert recorder.released == []


def test_reap_needs_a_transaction_host() -> None:
    runtime.close_identity()
    with pytest.raises(runtime.IdentityNotInitialized, match="init_identity"):
        reclamation.reap_tmux_dead_reservations("/p", [], atomic_write=None)
