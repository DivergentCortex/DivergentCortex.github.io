"""Registration rules and write, and enrollment.

Registration and enrollment run on one connection; host effects receive it.
"""
from __future__ import annotations

from contextlib import contextmanager
from typing import Any

import pytest

from pyidentity import activation, registration, registration_rules, runtime
from pyidentity.generation import ActivationRefused

AGENT = "myelindrite-syn-i6-claude"
TOKEN = "lease-token"
ROLES = frozenset({"engineering", "reviewer", "advisor", "council"})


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


class Effects:
    def __init__(self, preserve: bool = False, session_id: int | None = 53) -> None:
        self.preserve, self.session_id = preserve, session_id
        self.calls: list[tuple[str, Any]] = []

    def ensure_project(self, conn: Any, project_path: str) -> None:
        self.calls.append(("ensure_project", conn))

    def prepare_presence(self, conn: Any, agent_id: str, project_path: str) -> dict[str, Any]:
        self.calls.append(("prepare_presence", conn))
        return {"preserve_awaiting_operator": self.preserve, "marker": agent_id}

    def complete(self, conn: Any, agent_id: str, project_path: str, *, persisted_role: str,
                 incoming_role: str | None, presence: dict[str, Any]) -> int | None:
        self.calls.append(("complete", (conn, persisted_role, incoming_role, presence["marker"])))
        return self.session_id


# Rules

def test_validate_agent_id_refuses_blank() -> None:
    for blank in (None, "", "   "):
        with pytest.raises(ValueError, match="cannot be blank"):
            registration_rules.validate_agent_id(blank)
    registration_rules.validate_agent_id(AGENT)


@pytest.mark.parametrize(("label", "generic"), [
    ("gemini-builder", True), ("Codex Reviewer", True), ("claude-coordinator", True),
    ("montaigne", False), ("myelindrite-builder-claude", False), ("ollama-builder", False),
    (None, False),
])
def test_generic_runtime_role_label(label: str | None, generic: bool) -> None:
    assert registration_rules.is_generic_runtime_role_label(label) is generic


@pytest.mark.parametrize(("reviewer_id", "persona"), [
    ("huginn", "huginn"), ("muninn-review", "muninn"), ("cortex-axon-huginn-review-gemini", "huginn"),
    ("huginnovation-bot", None), ("huginn-muninn", None), ("security-review", None), ("", None),
])
def test_raven_persona_matches_whole_tokens(reviewer_id: str, persona: str | None) -> None:
    assert registration_rules.raven_persona(reviewer_id) == persona
    assert registration_rules.is_raven_reviewer(reviewer_id) is (persona is not None)


def test_reviewer_canonical_label_is_provider_free() -> None:
    assert registration_rules.reviewer_canonical_label(
        "huginn-review", "/home/x/cortex_plugins/myelindrite/") == "myelindrite:huginn"
    assert registration_rules.reviewer_canonical_label("builder-x", "/p") is None
    assert registration_rules.reviewer_canonical_label("huginn", None) is None


@pytest.mark.parametrize(("agent_id", "role", "expected"), [
    (AGENT, "reviewer", ("reviewer", "reviewer", False)),
    (AGENT, "engineering", ("engineering", "engineering", False)),
    (AGENT, None, (None, None, False)),
    ("myelindrite-synapse-advisor-i18-claude", None, ("advisor", None, True)),
    ("proj-turing-claude", None, ("council", None, True)),
    ("huginn-review", None, ("reviewer", None, True)),
])
def test_resolve_registration_role(agent_id: str, role: str | None,
                                   expected: tuple[str | None, str | None, bool]) -> None:
    insert_role, incoming_role, warning = registration_rules.resolve_registration_role(
        agent_id, role, ROLES)
    assert (insert_role, incoming_role, warning is not None) == expected


@pytest.mark.parametrize("role", ["coordinator", "builder", "wizard", "system", ""])
def test_resolve_registration_role_refuses_a_role_outside_the_catalog(role: str) -> None:
    with pytest.raises(registration_rules.UnknownRegistrationRole, match="not an accepted role"):
        registration_rules.resolve_registration_role("proj-turing-claude", role, ROLES)


def test_an_inferred_role_the_host_does_not_accept_is_not_assigned() -> None:
    assert registration_rules.resolve_registration_role(
        "myelindrite-synapse-advisor-i18-claude", None, frozenset({"engineering"})
    ) == (None, None, None)


# Write

def registration_conn(project: str, reservation: Any = "default") -> FakeConn:
    if reservation == "default":
        reservation = {"seat_key": "myelindrite-syn-claude", "instance_no": 6,
                       "project_path": project}
    return FakeConn([
        ("FROM agent_instance_reservations WHERE agent_id=%s", Cursor(one=reservation)),
        ("INSERT INTO agents", Cursor(one={"role": "engineering"})),
    ])


def test_registration_runs_every_effect_on_one_transaction(tmp_path: Any) -> None:
    project = str(tmp_path)
    conn = registration_conn(project)
    atomic_write, opened = transactions(conn)
    effects = Effects(preserve=True)
    result = registration.register_agent_identity(
        AGENT, project + "/", display_name="claude-builder", role="engineering",
        tmux_session="t", effects=effects, running_version="2026.11.11.1", diverged_count=0,
        atomic_write=atomic_write, accepted_roles=ROLES)
    assert opened == [1]
    assert result == {"status": "registered", "agent_id": AGENT, "project_path": project,
                      "session_id": 53}
    assert [name for name, _ in effects.calls] == ["ensure_project", "prepare_presence", "complete"]
    assert effects.calls[0][1] is conn and effects.calls[1][1] is conn
    assert effects.calls[2][1] == (conn, "engineering", "engineering", AGENT)
    assert conn.ran("hashtextextended(%s, 2402)") == [(AGENT,)]
    (params,) = conn.ran("INSERT INTO agents")
    assert params[:15] == (AGENT, params[1], project, None, AGENT, "engineering", "t",
                           "myelindrite-syn-claude", 6, None, None, None, "2026.11.11.1", 0,
                           "active")
    # No configured host: no reserved system agents. The declared role is persisted on update.
    assert params[15:] == ([], [], [], None, AGENT, [], "engineering", True, True)


def test_registration_refuses_a_role_outside_the_catalog_and_stores_nothing(tmp_path: Any) -> None:
    conn = registration_conn(str(tmp_path))
    with pytest.raises(registration_rules.UnknownRegistrationRole):
        registration.register_agent_identity(
            AGENT, str(tmp_path), role="builder", effects=Effects(), running_version=None,
            diverged_count=0, conn=conn, accepted_roles=ROLES)
    assert conn.ran("INSERT INTO agents") == []


def test_registration_refuses_a_new_agent_that_names_no_role(tmp_path: Any) -> None:
    conn = registration_conn(str(tmp_path))
    with pytest.raises(registration_rules.UnknownRegistrationRole, match="is new and names no role"):
        registration.register_agent_identity(
            AGENT, str(tmp_path), effects=Effects(), running_version=None, diverged_count=0,
            conn=conn, accepted_roles=ROLES)
    assert conn.ran("INSERT INTO agents") == []


def test_a_new_agent_with_no_role_takes_the_hosts_unassigned_placeholder(tmp_path: Any) -> None:
    conn = registration_conn(str(tmp_path))
    runtime.init_identity("fixture/identity-db", host=Effects(), active_ttl_seconds=300,
                          accepted_roles=ROLES, unassigned_role="unassigned")
    try:
        registration.register_agent_identity(
            AGENT, str(tmp_path), running_version=None, diverged_count=0, conn=conn)
    finally:
        runtime.close_identity()
    (params,) = conn.ran("INSERT INTO agents")
    assert params[5] == "unassigned" and params[-3] is None


def test_registration_of_an_existing_agent_with_no_role_keeps_its_stored_role(tmp_path: Any) -> None:
    conn = registration_conn(str(tmp_path))
    conn.rules.insert(0, ("SELECT 1 FROM agents WHERE agent_id", Cursor(one={"?column?": 1})))
    registration.register_agent_identity(
        AGENT, str(tmp_path), effects=Effects(), running_version=None, diverged_count=0,
        conn=conn, accepted_roles=ROLES)
    (params,) = conn.ran("INSERT INTO agents")
    assert params[5] is None and params[-3] is None


def test_registration_pins_the_hosts_reserved_system_agents(tmp_path: Any) -> None:
    """Reserved ids and their display names come from the configured host, not this module."""
    project = str(tmp_path)
    conn = registration_conn(project, reservation=None)
    effects = Effects()
    runtime.init_identity("fixture/identity-db", host=effects, active_ttl_seconds=300,
                          reserved_agents={"host-system": "Host System"},
                          accepted_roles=ROLES)
    try:
        registration.register_agent_identity(
            "host-system", project, running_version=None, diverged_count=0, conn=conn)
    finally:
        runtime.close_identity()
    (params,) = conn.ran("INSERT INTO agents")
    assert params[15:20] == (["host-system"], ["host-system"], ["host-system"], "Host System",
                             None)
    # The configured host supplied the effects too.
    assert [name for name, _ in effects.calls] == ["ensure_project", "prepare_presence", "complete"]


def test_registration_forces_the_raven_label(tmp_path: Any) -> None:
    project = str(tmp_path / "myelindrite")
    (tmp_path / "myelindrite").mkdir()
    conn = registration_conn(project, reservation=None)
    registration.register_agent_identity(
        "huginn-review", project, display_name="huginn-review (Claude)", role="reviewer",
        effects=Effects(), running_version=None, diverged_count=1, conn=conn,
        accepted_roles=ROLES)
    (params,) = conn.ran("INSERT INTO agents")
    assert params[4] == "myelindrite:huginn" and params[5] == "reviewer"
    assert params[7] is None and params[8] is None


def test_registration_refuses_a_reserved_id_in_another_project(tmp_path: Any) -> None:
    conn = registration_conn(str(tmp_path), reservation={
        "seat_key": "s", "instance_no": 1, "project_path": "/elsewhere"})
    effects = Effects()
    with pytest.raises(ValueError) as refused:
        registration.register_agent_identity(AGENT, str(tmp_path), role="engineering",
                                             effects=effects, running_version=None,
                                             diverged_count=0, conn=conn, accepted_roles=ROLES)
    assert str(refused.value) == (
        f"Registration refused: agent_id {AGENT} is reserved for project_path /elsewhere. "
        "Register with that project_path.")
    assert conn.ran("INSERT INTO agents") == []
    assert [name for name, _ in effects.calls] == ["ensure_project"]


def test_registration_refuses_a_blank_id_before_any_write(tmp_path: Any) -> None:
    conn = FakeConn()
    with pytest.raises(ValueError):
        registration.register_agent_identity(" ", str(tmp_path), effects=Effects(),
                                             running_version=None, diverged_count=0, conn=conn,
                                             accepted_roles=ROLES)
    assert conn.calls == []


# Enrollment

def generation_conn(project: str, states: list[str], finalized: bool = True) -> FakeConn:
    remaining = list(states)

    def lock(params: Any) -> Cursor:
        state = remaining.pop(0) if len(remaining) > 1 else remaining[0]
        return Cursor(one={"reservation_id": 77, "agent_id": AGENT, "project_path": project,
                           "state": state, "unexpired": True})

    return FakeConn([
        ("WHERE agent_id = %s AND lease_token = %s FOR UPDATE", lock),
        ("FROM agent_instance_reservations WHERE agent_id=%s", Cursor(one=None)),
        ("INSERT INTO agents", Cursor(one={"role": "engineering"})),
        ("SET state='live'", Cursor(one={"reservation_id": 77, "seat_key": "s"} if finalized
                                    else None)),
        ("SELECT status, project_path FROM agents", Cursor(one={"status": "online",
                                                                 "project_path": project})),
    ])


def test_enrollment_registers_and_finalizes_in_one_transaction(tmp_path: Any) -> None:
    project = str(tmp_path)
    conn = generation_conn(project, ["pending", "pending"])
    atomic_write, opened = transactions(conn)
    effects = Effects()
    result = activation.activate_launch_identity(
        AGENT, TOKEN, project, role="engineering", effects=effects, running_version=None,
        diverged_count=0, atomic_write=atomic_write, accepted_roles=ROLES)
    assert opened == [1]
    assert result["ok"] is True and result["reservation_id"] == 77 and result["state"] == "live"
    assert result["registration"]["session_id"] == 53
    assert len(conn.ran("WHERE agent_id = %s AND lease_token = %s FOR UPDATE")) == 2
    assert conn.ran("SET state='live'") == [(AGENT, TOKEN)]
    assert all(call[1] is conn or call[1][0] is conn for call in effects.calls)


def test_enrollment_of_a_live_generation_does_not_finalize_again(tmp_path: Any) -> None:
    conn = generation_conn(str(tmp_path), ["live"])
    activation.activate_launch_identity(AGENT, TOKEN, str(tmp_path), role="engineering",
                                        effects=Effects(), running_version=None,
                                        diverged_count=0, conn=conn, accepted_roles=ROLES)
    assert conn.ran("SET state='live'") == []


def test_enrollment_refuses_when_finalization_matches_nothing(tmp_path: Any) -> None:
    conn = generation_conn(str(tmp_path), ["pending"], finalized=False)
    with pytest.raises(ActivationRefused, match="finalization_refused"):
        activation.activate_launch_identity(AGENT, TOKEN, str(tmp_path), role="engineering",
                                            effects=Effects(), running_version=None,
                                            diverged_count=0, conn=conn, accepted_roles=ROLES)


def test_enrollment_requires_identity_fields() -> None:
    with pytest.raises(ActivationRefused, match="missing_identity"):
        activation.activate_launch_identity(AGENT, "", "/p", effects=Effects(),
                                            running_version=None, diverged_count=0,
                                            conn=FakeConn())
    with pytest.raises(ActivationRefused, match="missing_identity"):
        activation.inspect_launch_activation("", TOKEN, "/p", conn=FakeConn())


@pytest.mark.parametrize(("state", "committed"), [("live", True), ("pending", False)])
def test_reconciliation_reports_a_committed_enrollment(tmp_path: Any, state: str,
                                                       committed: bool) -> None:
    conn = generation_conn(str(tmp_path), [state])
    result = activation.inspect_launch_activation(AGENT, TOKEN, str(tmp_path), conn=conn)
    assert result["ok"] is committed
    assert result["reason"] == (None if committed else "not_committed")
    assert conn.ran("INSERT INTO agents") == []
