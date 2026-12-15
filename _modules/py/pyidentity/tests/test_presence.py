"""The presence lifecycle record is the module's own.

No database: a recording connection answers the SQL the record issues. These cases pin
what the record writes: the thread_messages columns and
provenance wording, the visibility switch and the template text from the settings rows
with the declared default as the fallback, reserved agents never announced, the
notification payload, and the departure that rides a release. The same SQL runs on real
PostgreSQL in tests/integration/test_identity_postgres.py.
"""
from __future__ import annotations

import json
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any, Self

import pytest

from pyidentity import presence, runtime

TEMPLATE_PATTERN = r"(?![\s\S]{2001})(?:(?:[^{}]|\{(?:agent_id)\}))+"
DEFINITIONS: dict[str, dict[str, Any]] = {
    "announce.presence.specialists": {
        "value_type": "boolean", "default_value": "true", "legal_scopes": ["global"],
        "validation_regex": None},
    "announce.presence.reviewers": {
        "value_type": "boolean", "default_value": "false", "legal_scopes": ["global"],
        "validation_regex": None},
    "template.presence.joined": {
        "value_type": "string", "default_value": "Agent @{agent_id} has joined the project.",
        "legal_scopes": ["global"], "validation_regex": TEMPLATE_PATTERN},
    "template.presence.left": {
        "value_type": "string", "default_value": "Agent @{agent_id} has left the project.",
        "legal_scopes": ["global"], "validation_regex": TEMPLATE_PATTERN},
}
AGENT = {"agent_id": "a-1", "project_path": "/p", "role": "builder"}
PRESENT_ROW = {"agent_id": "a-1", "project_path": "/p", "role": "builder",
               "lifecycle": "active", "status": "online", "expired": False}
JOINED_EVENT = {"topic": "edited wording", "lifecycle_event": "joined"}
LEFT_EVENT = {"topic": "edited wording", "lifecycle_event": "left"}


class Cursor:
    def __init__(self, one: Any = None, many: list[Any] | None = None, rowcount: int = 0) -> None:
        self.one, self.many, self.rowcount = one, many or [], rowcount

    def fetchone(self) -> Any:
        return self.one

    def fetchall(self) -> list[Any]:
        return self.many


class FakeConn:
    """Answers execute() by the first rule whose needle is in the SQL, and records every
    savepoint outcome with its nesting depth (0 is the outermost)."""

    def __init__(self, rules: list[tuple[str, Any]]) -> None:
        self.rules = rules
        self.calls: list[tuple[str, Any]] = []
        self.outcomes: list[tuple[int, str]] = []
        self._depth = 0

    def execute(self, sql: str, params: Any = None) -> Cursor:
        self.calls.append((sql, params))
        for needle, result in self.rules:
            if needle in sql:
                if isinstance(result, BaseException):
                    raise result
                return result(params) if callable(result) else result
        return Cursor()

    @contextmanager
    def transaction(self) -> Iterator[Self]:
        depth = self._depth
        self._depth += 1
        try:
            yield self
        except BaseException:
            self.outcomes.append((depth, "rolled_back"))
            raise
        finally:
            self._depth -= 1
        self.outcomes.append((depth, "committed"))

    def ran(self, needle: str) -> list[Any]:
        return [params for sql, params in self.calls if needle in sql]

    def statements(self) -> list[str]:
        return [sql for sql, _ in self.calls]


def presence_conn(*, overrides: dict[str, str] | None = None,
                  definitions: dict[str, dict[str, Any]] | None = DEFINITIONS,
                  previous: Any = None, launch: Any = None, session: int | None = 7,
                  present: Any = None, extra: list[tuple[str, Any]] | None = None) -> FakeConn:
    overrides = overrides or {}
    rules: list[tuple[str, Any]] = [*(extra or [])]
    if definitions is None:
        rules.append(("to_regclass('settings_definitions')", Cursor(one={"relation": None})))
    else:
        rules += [
            ("to_regclass('settings_definitions')", Cursor(one={"relation": "settings_definitions"})),
            ("FROM settings_definitions WHERE key = %s",
             lambda params: Cursor(one=definitions.get(params[0]))),
            ("SELECT key, default_value FROM settings_definitions", Cursor(many=[
                {"key": key, "default_value": value["default_value"]}
                for key, value in definitions.items() if key.startswith("template.")])),
            ("FROM settings_overrides",
             lambda params: Cursor(one={"value_text": overrides[params[0]]}
                                   if params[0] in overrides else None)),
        ]
    rules += [
        ("FROM agents WHERE agent_id = %s FOR UPDATE", Cursor(one=present)),
        ("FROM thread_messages", Cursor(one=previous)),
        ("INSERT INTO thread_messages", Cursor(one={"message_id": 99})),
        ("FROM co_op_sessions", Cursor(one={"session_id": session} if session else None)),
        ("FROM agent_instance_reservations", Cursor(one=launch)),
        ("UPDATE agents SET status = 'offline'", Cursor(rowcount=1)),
    ]
    return FakeConn(rules)


def inserted(conn: FakeConn) -> tuple[str, tuple[Any, ...]]:
    (sql, params), = [call for call in conn.calls if "INSERT INTO thread_messages" in call[0]]
    return sql, params


@pytest.fixture(autouse=True)
def identity_runtime() -> Iterator[None]:
    """A consumer's startup: a credential name and the system agents, no host object."""
    runtime.init_identity("fixture/identity-db", active_ttl_seconds=300,
                          reserved_agents={"synapse-system": "Synapse System"},
                          notify_suppress_variables=("FIXTURE_TEST_SCHEMA",))
    yield
    runtime.close_identity()


# The thread_messages columns and the provenance wording

def test_a_join_writes_the_typed_columns_with_the_launch_provenance() -> None:
    launch = {"launched_by": "Operator", "launch_mechanism": "MyelinDrite",
              "launch_operation_id": "op-1"}
    conn = presence_conn(launch=launch)
    presence.announce_presence(conn, AGENT, joined=True)
    sql, params = inserted(conn)
    subject = ("Agent @a-1 has joined the project. Project: /p. "
               "Launched by Operator via MyelinDrite.")
    assert "'synapse-system', 'announcement'" in sql and "'info'" in sql
    assert "lifecycle_event" in sql and "metadata_json" not in sql
    assert params == ("/p", subject, subject, 7, "a-1", False, "joined", "joined", "Operator",
                      "MyelinDrite", "op-1", None)
    assert conn.ran("FROM agent_instance_reservations") == [["a-1"]]


def test_a_departure_carries_the_relief_intent_and_never_guesses_an_actor() -> None:
    reservation = {"relieved_by": "advisor-1", "relief_mechanism": "Conduxon",
                   "relief_operation_id": "r-3", "relief_reason": "advisor_relief"}
    conn = presence_conn(previous=JOINED_EVENT)
    presence.announce_presence(conn, AGENT, joined=False,
                               provenance=presence.relief_provenance(reservation, "disconnected"))
    _, params = inserted(conn)
    subject = ("Agent @a-1 has left the project. Project: /p. "
               "Relieved by @advisor-1 via Conduxon.")
    assert params == ("/p", subject, subject, 7, "a-1", False, "left", "relieved", "advisor-1",
                      "Conduxon", "r-3", "advisor_relief")
    assert conn.ran("FROM agent_instance_reservations") == []


@pytest.mark.parametrize(("provenance", "note"), [
    ({"outcome": "expired"}, " Left after its heartbeat expired; no relieving actor is recorded."),
    ({"outcome": "disconnected"},
     " Disconnected from Synapse without a recorded relieving actor."),
    ({"outcome": "launch_failed"}, " The launch failed before the seat was established."),
    ({"outcome": "moved"}, " Moved to another project; no relieving actor is recorded."),
    ({"outcome": "released"}, " Released; releasing actor unknown."),
    ({"outcome": "released", "mechanism": "myelindrite"},
     " Released via myelindrite; releasing actor unknown."),
    ({"outcome": "released", "initiated_by": "operator", "mechanism": "dashboard"},
     " Released by Operator via dashboard."),
    ({"outcome": "departed", "initiated_by": "bob"}, " Departure requested by @bob."),
    ({"outcome": "relieved", "mechanism": "dashboard"},
     " Relieved via dashboard; relieving actor unknown."),
    ({}, " Left; no relieving actor is recorded."),
])
def test_the_leave_note_states_exactly_what_the_record_holds(
        provenance: dict[str, Any], note: str) -> None:
    conn = presence_conn(previous=JOINED_EVENT)
    presence.announce_presence(conn, AGENT, joined=False, provenance=provenance)
    _, params = inserted(conn)
    assert params[1].endswith(note) and params[1] == params[2]
    assert params[7] == (provenance.get("outcome") or "unknown")


def test_a_join_without_a_launch_record_stays_unknown() -> None:
    conn = presence_conn()
    presence.announce_presence(conn, AGENT, joined=True)
    _, params = inserted(conn)
    assert params[1].endswith(" Launch initiator unknown.")
    assert params[8:] == (None, None, None, None)


# Once per transition

@pytest.mark.parametrize(("joined", "previous"), [
    (True, JOINED_EVENT), (False, LEFT_EVENT), (False, None),
    (True, {"topic": "Agent @a-1 has joined the project.", "lifecycle_event": None}),
    (True, {"topic": "agent.joined", "lifecycle_event": None}),
    (False, {"topic": "agent.left", "lifecycle_event": None}),
])
def test_a_repeated_transition_writes_nothing(joined: bool, previous: Any) -> None:
    conn = presence_conn(previous=previous)
    presence.announce_presence(conn, AGENT, joined=joined, provenance={"outcome": "x"})
    assert conn.ran("INSERT INTO thread_messages") == []
    assert conn.ran("pg_notify") == []


def test_legacy_topics_are_read_from_the_seeded_definitions() -> None:
    conn = presence_conn(previous=None)
    presence.announce_presence(conn, AGENT, joined=True)
    (lookup,) = conn.ran("FROM thread_messages")
    assert lookup == ("/p", "a-1", "Agent @a-1 has joined the project.",
                      "Agent @a-1 has left the project.")
    assert "lifecycle_event IS NOT NULL" in " ".join(conn.statements())


def test_legacy_topics_fall_back_to_the_module_defaults_without_a_store() -> None:
    conn = presence_conn(definitions=None)
    presence.announce_presence(conn, AGENT, joined=True)
    (lookup,) = conn.ran("FROM thread_messages")
    assert lookup == ("/p", "a-1", "Agent @a-1 has joined /p.", "Agent @a-1 has left /p.")


# Visibility and template text come from the settings rows

@pytest.mark.parametrize(("role", "overrides", "hidden"), [
    ("builder", {}, False),
    ("builder", {"announce.presence.specialists": "false"}, True),
    ("reviewer", {}, True),
    ("reviewer", {"announce.presence.reviewers": "true"}, False),
    ("reviewer", {"announce.presence.specialists": "false"}, True),
    (None, {"announce.presence.specialists": "false"}, True),
])
def test_visibility_follows_the_role_and_the_current_override(
        role: str | None, overrides: dict[str, str], hidden: bool) -> None:
    conn = presence_conn(overrides=overrides)
    presence.announce_presence(conn, {**AGENT, "role": role}, joined=True)
    _, params = inserted(conn)
    assert params[5] is hidden


def test_a_hidden_announcement_keeps_the_record_and_posts_no_notification() -> None:
    conn = presence_conn(overrides={"announce.presence.specialists": "false"})
    with presence.allow_test_notify():
        presence.announce_presence(conn, AGENT, joined=True)
    assert inserted(conn)[1][5] is True
    assert conn.ran("pg_notify") == []


def test_the_override_is_read_as_the_global_current_row_on_the_announcing_connection() -> None:
    conn = presence_conn(overrides={"template.presence.joined": "Hello @{agent_id}"})
    presence.announce_presence(conn, AGENT, joined=True)
    reads = conn.ran("FROM settings_overrides")
    assert ("template.presence.joined", "global", None) in reads
    assert ("announce.presence.specialists", "global", None) in reads
    assert "superseded_at IS NULL" in " ".join(conn.statements())
    assert inserted(conn)[1][1].startswith("Hello @a-1 Project: /p.")
    # The switch, the template and the legacy topics each ran in a savepoint of their own,
    # all committed, inside the announcing transaction.
    assert [outcome for depth, outcome in conn.outcomes if depth == 0] == ["committed"] * 3


def test_a_scope_the_definition_does_not_allow_is_not_consulted() -> None:
    definitions = {key: {**value, "legal_scopes": ["project"]} for key, value in DEFINITIONS.items()}
    conn = presence_conn(overrides={"announce.presence.specialists": "false"},
                         definitions=definitions)
    presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("FROM settings_overrides") == []
    assert inserted(conn)[1][5] is False


def test_an_invalid_saved_template_falls_back_to_the_definition_default() -> None:
    conn = presence_conn(overrides={"template.presence.joined": "Broken {nope}"})
    presence.announce_presence(conn, AGENT, joined=True)
    assert inserted(conn)[1][1].startswith("Agent @a-1 has joined the project. Project: /p.")


def test_a_definition_without_a_validation_pattern_uses_the_module_default() -> None:
    definitions = {**DEFINITIONS, "template.presence.joined": {
        **DEFINITIONS["template.presence.joined"], "validation_regex": None}}
    conn = presence_conn(definitions=definitions, overrides={"template.presence.joined": "x"})
    presence.announce_presence(conn, AGENT, joined=True)
    assert inserted(conn)[1][1].startswith("Agent @a-1 has joined /p.")


def test_an_oversized_or_empty_saved_template_is_refused() -> None:
    for text in ("", "x" * 2001):
        conn = presence_conn(overrides={"template.presence.joined": text})
        presence.announce_presence(conn, AGENT, joined=True)
        assert inserted(conn)[1][1].startswith("Agent @a-1 has joined the project.")


def test_a_project_already_named_by_the_text_is_not_repeated() -> None:
    definitions = {**DEFINITIONS, "template.presence.left": {
        **DEFINITIONS["template.presence.left"], "default_value": "left {project_path}",
        "validation_regex": r"[^{}]*(?:\{project_path\}[^{}]*)*"}}
    conn = presence_conn(definitions=definitions, previous=JOINED_EVENT)
    presence.announce_presence(conn, AGENT, joined=False)
    assert inserted(conn)[1][1] == "left /p Left; no relieving actor is recorded."


def test_an_unavailable_store_applies_the_declared_defaults() -> None:
    reviewer = presence_conn(definitions=None)
    presence.announce_presence(reviewer, {**AGENT, "role": "reviewer"}, joined=True)
    assert inserted(reviewer)[1][5] is True  # reviewers default off
    builder = presence_conn(definitions=None)
    presence.announce_presence(builder, AGENT, joined=True)
    assert inserted(builder)[1][5] is False  # everyone else defaults on
    assert builder.ran("FROM settings_overrides") == []


def test_a_failing_setting_read_rolls_back_only_its_savepoint() -> None:
    conn = presence_conn(extra=[("FROM settings_overrides", RuntimeError("store down"))])
    presence.announce_presence(conn, AGENT, joined=True)
    assert any(depth == 0 and outcome == "rolled_back" for depth, outcome in conn.outcomes)
    _, params = inserted(conn)
    assert params[5] is False and params[1].startswith("Agent @a-1 has joined /p.")


def test_the_active_session_is_the_projects_active_co_op_session() -> None:
    conn = presence_conn(session=None)
    presence.announce_presence(conn, AGENT, joined=True)
    assert inserted(conn)[1][3] is None
    assert conn.ran("FROM co_op_sessions") == [("/p",)]
    assert "status = 'active'" in " ".join(conn.statements())


# Reserved and system agents are never announced

@pytest.mark.parametrize("agent", [
    {"agent_id": "synapse-system", "project_path": "/p", "role": "system"},
    {"agent_id": "a-1", "project_path": "/system", "role": "builder"},
    {"agent_id": "a-1", "project_path": None, "role": "builder"},
    {"agent_id": "a-1", "project_path": "", "role": "builder"},
])
def test_reserved_system_and_projectless_agents_read_and_write_nothing(agent: dict[str, Any]) -> None:
    conn = presence_conn()
    presence.announce_presence(conn, agent, joined=True)
    presence.announce_presence(conn, agent, joined=False)
    assert conn.calls == []


def test_an_agent_is_reserved_only_by_the_hosts_configuration() -> None:
    runtime.init_identity("fixture/identity-db", active_ttl_seconds=300)
    conn = presence_conn()
    presence.announce_presence(conn, {"agent_id": "synapse-system", "project_path": "/p",
                                      "role": "system"}, joined=True)
    assert conn.ran("INSERT INTO thread_messages")


# The thread.message.created notification

NOTIFICATION = ('{"kind": "thread.message.created", "project_path": "/p", "message_id": 99, '
                '"source_agent_id": "synapse-system"}')


def test_the_notification_is_suppressed_under_a_test_run_unless_allowed() -> None:
    conn = presence_conn()
    presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("pg_notify") == []
    conn = presence_conn()
    with presence.allow_test_notify():
        presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("pg_notify") == [(NOTIFICATION,)]
    assert "'synapse_events'" in " ".join(conn.statements())
    conn = presence_conn()
    presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("pg_notify") == [], "the allowance ends with its window"


def test_the_notification_follows_the_hosts_own_test_variable(
        monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("PYTEST_CURRENT_TEST", raising=False)
    conn = presence_conn()
    presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("pg_notify") == [(NOTIFICATION,)]
    monkeypatch.setenv("FIXTURE_TEST_SCHEMA", "scratch")
    conn = presence_conn()
    presence.announce_presence(conn, AGENT, joined=True)
    assert conn.ran("pg_notify") == []
    with presence.allow_test_notify():
        conn = presence_conn()
        presence.announce_presence(conn, AGENT, joined=True)
    assert json.loads(conn.ran("pg_notify")[0][0])["message_id"] == 99


def test_a_failed_notification_propagates_so_the_transition_rolls_back(
        monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("PYTEST_CURRENT_TEST", raising=False)
    conn = presence_conn(extra=[("pg_notify", RuntimeError("notification unavailable"))])
    with pytest.raises(RuntimeError, match="notification unavailable"):
        presence.announce_presence(conn, AGENT, joined=True)


# The departure that rides a reservation transition

def test_a_departure_is_recorded_only_for_a_present_agent() -> None:
    for row in (None, {**PRESENT_ROW, "status": "offline"}, {**PRESENT_ROW, "lifecycle": "inactive"}):
        conn = presence_conn(present=row)
        presence.record_departure(conn, "a-1", {"reservation_id": 1}, default_outcome="expired")
        assert conn.ran("FOR UPDATE") == [(300, "a-1")]
        assert len(conn.calls) == 1


def test_a_departure_uses_the_supplied_provenance_without_a_lookup() -> None:
    conn = presence_conn(present=PRESENT_ROW, previous=JOINED_EVENT)
    presence.record_departure(conn, "a-1", {"reservation_id": 1},
                              provenance={"outcome": "released", "mechanism": "myelindrite"})
    assert conn.ran("FROM agent_instance_reservations") == []
    _, params = inserted(conn)
    assert (params[6], params[7], params[9]) == ("left", "released", "myelindrite")


def test_a_departure_reads_the_relief_intent_off_the_closed_reservation() -> None:
    conn = presence_conn(present=PRESENT_ROW, previous=JOINED_EVENT)
    presence.record_departure(
        conn, "a-1", {"relieved_by": "operator", "relief_mechanism": "dashboard"},
        default_outcome="disconnected")
    assert conn.ran("FROM agent_instance_reservations") == []
    assert inserted(conn)[1][7:11] == ("relieved", "operator", "dashboard", None)


def test_a_departure_without_a_reservation_looks_one_up_on_the_same_connection() -> None:
    row = {"relieved_by": None, "relief_mechanism": None}
    conn = presence_conn(present=PRESENT_ROW, previous=JOINED_EVENT, launch=row)
    presence.record_departure(conn, "a-1", default_outcome="disconnected")
    assert conn.ran("FROM agent_instance_reservations") == [["a-1"]]
    assert inserted(conn)[1][7] == "disconnected"


def test_marking_offline_records_the_departure_before_the_status_flip() -> None:
    conn = presence_conn(present=PRESENT_ROW, previous=JOINED_EVENT)
    assert presence.mark_agent_offline(conn, "a-1") == 1
    statements = conn.statements()
    insert = next(i for i, sql in enumerate(statements) if "INSERT INTO thread_messages" in sql)
    flip = next(i for i, sql in enumerate(statements) if "UPDATE agents SET status = 'offline'" in sql)
    assert insert < flip
    assert conn.ran("UPDATE agents SET status = 'offline'") == [("a-1",)]
    assert "'archived', 'deregistered'" in statements[flip] and "'inactive'" in statements[flip]


def test_marking_offline_flips_an_absent_agent_without_an_announcement() -> None:
    conn = presence_conn(present=None)
    presence.mark_agent_offline(conn, "a-1")
    assert conn.ran("INSERT INTO thread_messages") == []
    assert conn.ran("UPDATE agents SET status = 'offline'") == [("a-1",)]


def test_a_failure_during_the_flip_propagates() -> None:
    conn = presence_conn(present=None, extra=[("UPDATE agents SET status", RuntimeError("down"))])
    with pytest.raises(RuntimeError, match="down"):
        presence.mark_agent_offline(conn, "a-1")


def test_presence_needs_an_initialized_module_for_its_ttl() -> None:
    runtime.close_identity()
    with pytest.raises(runtime.IdentityNotInitialized):
        presence.locked_presence(presence_conn(present=None), "a-1")
