"""Presence lifecycle record: the joined and left events on the project thread.

An identity transition that changes whether an agent is present (a registration, a
release, an abandonment, a reclamation, a dead-host closure) records that fact itself,
on the connection of the identity transaction, so the lifecycle event commits or rolls
back with the identity change. The durable record is one thread_messages row in the
existing table, typed by its lifecycle_* columns; nothing else is written and nothing
here is notify-only.

The module reads two kinds of database state it does not own, both through the same
connection and under a savepoint so a failed read can never abort the caller's
transaction:
- the global announcement switch (settings key announce.presence.specialists or
  announce.presence.reviewers) and the template text (settings key template.<event_id>),
  resolved as the current global override, else the definition's default_value;
- the active co-op session id of the project.
A setting that cannot be read falls back to its declared default, so a settings problem
can neither silence nor flood the thread.

The log target is ident.presence, and the legacy topics are read from the seeded
template definitions.

The thread.message.created notification is suppressed under a test run (PYTEST_CURRENT_TEST
or a host-configured variable) unless allow_test_notify() is active, as the host's own
event emitter is.
"""
from __future__ import annotations

import json
import re
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

from pyconfig import get_raw_env
from pylogger import declare_target, log

from . import runtime

declare_target("ident.presence")
_LOG_TARGET = "ident.presence"

PRESENCE_JOINED = "presence.joined"
PRESENCE_LEFT = "presence.left"
PRESENCE_JOINED_TEXT = "Agent @{agent_id} has joined {project_path}."
PRESENCE_LEFT_TEXT = "Agent @{agent_id} has left {project_path}."
PRESENCE_SPECIALISTS_KEY = "announce.presence.specialists"
PRESENCE_REVIEWERS_KEY = "announce.presence.reviewers"
# Reviewers default off: temporary reviewer seats do not announce joining or leaving.
PRESENCE_ANNOUNCE_DEFAULTS: dict[str, bool] = {
    PRESENCE_SPECIALISTS_KEY: True,
    PRESENCE_REVIEWERS_KEY: False,
}

_TEMPLATE_KEY_PREFIX = "template."
_BUILTIN_TEXT = {PRESENCE_JOINED: PRESENCE_JOINED_TEXT, PRESENCE_LEFT: PRESENCE_LEFT_TEXT}
_MAX_TEMPLATE_CHARS = 2000
_PLACEHOLDER = re.compile(r"\{([a-z_][a-z0-9_]*)\}")
_SENDER = "synapse-system"
_TRUE_TEXT = ("1", "true", "yes", "on")

_force_notify_active = False


class _SettingUnreadable(LookupError):
    """A setting could not be resolved: the store is not deployed or the key is undefined."""


@contextmanager
def allow_test_notify() -> Iterator[None]:
    """Let the thread.message.created notification fire for one window under a test run.

    A test that verifies the notification pipeline through its own LISTEN on the isolated
    schema it is scoped to cannot be told apart from an unrelated live listener by the
    emitter alone, so this is the narrow opt-out. A host that suppresses its own emitter
    under test drives this from its own opt-in.
    """
    global _force_notify_active
    previous = _force_notify_active
    _force_notify_active = True
    try:
        yield
    finally:
        _force_notify_active = previous


def _notify_suppressed() -> bool:
    """Suppress database-wide wake delivery for explicit test execution."""
    if _force_notify_active:
        return False
    names = ("PYTEST_CURRENT_TEST", *runtime.notify_suppress_variables())
    return any(bool(get_raw_env(name)) for name in names)


def _notify_event(conn: Any, kind: str, project_path: str, **kwargs: Any) -> None:
    """Queue a pg_notify on the host's event channel; delivery is deferred to COMMIT."""
    if _notify_suppressed():
        return
    payload = {"kind": kind, "project_path": project_path}
    payload.update(kwargs)
    conn.execute("SELECT pg_notify('synapse_events', %s)", (json.dumps(payload),))


def locked_presence(conn: Any, agent_id: str) -> dict[str, Any] | None:
    """The agents row locked FOR UPDATE with its heartbeat expiry, or None."""
    row = conn.execute(
        """SELECT *,
                  last_seen_at::timestamptz < NOW() - INTERVAL '1 second' * %s AS expired
           FROM agents WHERE agent_id = %s FOR UPDATE""",
        (runtime.active_ttl_seconds(), agent_id),
    ).fetchone()
    return None if row is None else dict(row)


def stored_present(agent: dict[str, Any] | None) -> bool:
    """Whether the stored agents row says the agent is present."""
    return bool(agent and agent["lifecycle"] == "active"
                and agent["status"] in {"online", "idle"})


def _actor_label(initiated_by: str | None) -> str | None:
    if not initiated_by:
        return None
    if initiated_by.lower() == "operator":
        return "Operator"
    return f"@{initiated_by}"


def _presence_provenance(agent: dict[str, Any], joined: bool,
                         provenance: dict[str, Any] | None) -> dict[str, Any]:
    """One durable lifecycle record per presence event.

    Only what the caller actually observed is stored. A missing initiator, mechanism,
    operation id or reason stays None, which renders as unknown; it is never guessed
    from the agent's name, the project, or the process that happened to run last.
    """
    supplied = provenance or {}
    return {
        "subject_agent_id": agent["agent_id"],
        "project_path": agent["project_path"],
        "event": "joined" if joined else "left",
        "outcome": supplied.get("outcome") or ("joined" if joined else "unknown"),
        "initiated_by": supplied.get("initiated_by"),
        "mechanism": supplied.get("mechanism"),
        "operation_id": supplied.get("operation_id"),
        "reason": supplied.get("reason"),
    }


def _presence_note(joined: bool, record: dict[str, Any]) -> str:
    """The sentence appended to the announcement; it states exactly what the record holds."""
    actor = _actor_label(record["initiated_by"])
    mechanism = record["mechanism"]
    outcome = record["outcome"]
    via = f" via {mechanism}" if mechanism else ""
    if joined:
        if actor:
            return f" Launched by {actor}{via}."
        if mechanism:
            return f" Launched via {mechanism}; launch initiator unknown."
        return " Launch initiator unknown."
    if outcome == "relieved" and actor:
        return f" Relieved by {actor}{via}."
    if outcome == "relieved":
        return f" Relieved{via}; relieving actor unknown."
    if outcome == "released":
        if actor:
            return f" Released by {actor}{via}."
        if mechanism:
            return f" Released via {mechanism}; releasing actor unknown."
        return " Released; releasing actor unknown."
    if outcome == "disconnected":
        return " Disconnected from Synapse without a recorded relieving actor."
    if outcome == "expired":
        return " Left after its heartbeat expired; no relieving actor is recorded."
    if outcome == "moved":
        return " Moved to another project; no relieving actor is recorded."
    if outcome == "launch_failed":
        return " The launch failed before the seat was established."
    if outcome == "departed" and actor:
        return f" Departure requested by {actor}{via}."
    return " Left; no relieving actor is recorded."


def relief_provenance(reservation: dict[str, Any] | None, default_outcome: str) -> dict[str, Any]:
    """The leave record from the reservation's relief intent, or the observed default."""
    if reservation and (reservation.get("relieved_by") or reservation.get("relief_mechanism")):
        return {
            "outcome": "relieved",
            "initiated_by": reservation.get("relieved_by"),
            "mechanism": reservation.get("relief_mechanism"),
            "operation_id": reservation.get("relief_operation_id"),
            "reason": reservation.get("relief_reason"),
        }
    return {"outcome": default_outcome}


def _announced_present(previous: dict[str, Any] | None, legacy_joined: str) -> bool:
    """Whether the newest recorded event says the agent is present.

    The typed lifecycle_event is the record; only the oldest literal topics remain as
    a fallback for rows that predate the typed columns and the backfill.
    """
    if not previous:
        return False
    event = previous.get("lifecycle_event")
    if event == "joined":
        return True
    if event == "left":
        return False
    return bool(previous["topic"] in ("agent.joined", legacy_joined))


def _cast(value_text: str | None, value_type: str) -> Any:
    if value_text is None:
        return None
    if value_type == "boolean":
        return value_text.strip().lower() in _TRUE_TEXT
    return value_text


def _read_setting(conn: Any, key: str) -> dict[str, Any] | None:
    """Resolve one global setting on conn: the current global override, else the default.

    Returns the cast value with the definition's raw default and validation pattern, or
    None when the setting cannot be read (the store is not deployed, the key is not
    defined, or the database refused). The read runs in a savepoint, which is rolled back
    on error and leaves the caller's transaction usable.
    """
    try:
        with conn.transaction():
            available = conn.execute("SELECT to_regclass('settings_definitions') AS relation").fetchone()
            if not (available and available["relation"]):
                raise _SettingUnreadable("settings control plane is not deployed")
            definition = conn.execute(
                "SELECT * FROM settings_definitions WHERE key = %s", (key,)).fetchone()
            if definition is None:
                raise _SettingUnreadable("setting is not defined")
            override = None
            if "global" in set(definition["legal_scopes"]):
                override = conn.execute(
                    """SELECT value_text FROM settings_overrides
                       WHERE key = %s AND scope_type = %s
                         AND COALESCE(scope_id, '') = COALESCE(%s, '')
                         AND superseded_at IS NULL""",
                    (key, "global", None),
                ).fetchone()
            value_text = override["value_text"] if override else definition["default_value"]
            return {
                "value": _cast(value_text, definition["value_type"]),
                "default_value": definition["default_value"],
                "validation_regex": definition.get("validation_regex"),
            }
    except Exception as exc:  # noqa: BLE001 - unavailable store, undefined key, or a database error
        log(f"Setting unreadable key={key} error_type={type(exc).__name__}", "info",
            target=_LOG_TARGET)
        return None


def presence_announcement_enabled(role: str | None, conn: Any) -> bool:
    """Whether a JOINED/LEFT announcement posts for an agent with this agents.role.

    Reviewers use the reviewers key; every other role uses the specialists key. Any failure
    to read the setting falls back to the declared default for that key.
    """
    key = PRESENCE_REVIEWERS_KEY if role == "reviewer" else PRESENCE_SPECIALISTS_KEY
    default = PRESENCE_ANNOUNCE_DEFAULTS[key]
    found = _read_setting(conn, key)
    if found is None:
        log(f"Presence setting unreadable, using default key={key} default={default}", "info",
            target=_LOG_TARGET)
        return default
    return bool(found["value"])


def _accepts(text: object, pattern: object) -> bool:
    """Whether text is a legal template under the definition's own validation pattern."""
    return (isinstance(text, str) and isinstance(pattern, str) and 0 < len(text) <= _MAX_TEMPLATE_CHARS
            and re.fullmatch(pattern, text) is not None)


def _fill(text: str, values: dict[str, object]) -> str:
    """Single regex pass, so a value containing braces is never re-expanded; a placeholder
    with no supplied value is left as written."""
    return _PLACEHOLDER.sub(lambda match: str(values.get(match.group(1), match.group(0))), text)


def _render(conn: Any, event_id: str, **values: object) -> str:
    """The text to emit for this event: the saved template with its placeholders filled in.

    The saved text is used only when it passes the definition's validation pattern; an
    unreadable or invalid text falls back to the definition's default, then to the module's
    own default, so the store can never stop an announcement from being written.
    """
    builtin = _BUILTIN_TEXT[event_id]
    found = _read_setting(conn, f"{_TEMPLATE_KEY_PREFIX}{event_id}")
    if found is None:
        log(f"Template unreadable, using default event_id={event_id}", "info", target=_LOG_TARGET)
        return _fill(builtin, values)
    pattern = found["validation_regex"]
    if _accepts(found["value"], pattern):
        return _fill(found["value"], values)
    log(f"Template stored text is missing or invalid, using default event_id={event_id}",
        "warning", target=_LOG_TARGET)
    default = found["default_value"]
    return _fill(default if _accepts(default, pattern) else builtin, values)


def _legacy_topics(conn: Any, agent_id: str, project_path: str) -> tuple[str, str]:
    """The pre-typed joined and left topic texts, from the seeded template definitions.

    A row written before the typed lifecycle columns is recognised by its topic, which was
    the rendered default text. The module's own defaults stand in when a definition is not
    readable.
    """
    keys = (f"{_TEMPLATE_KEY_PREFIX}{PRESENCE_JOINED}", f"{_TEMPLATE_KEY_PREFIX}{PRESENCE_LEFT}")
    stored: dict[str, str] = {}
    try:
        with conn.transaction():
            rows = conn.execute(
                "SELECT key, default_value FROM settings_definitions WHERE key IN (%s, %s)",
                keys).fetchall()
        stored = {row["key"]: row["default_value"] for row in rows
                  if isinstance(row["default_value"], str)}
    except Exception as exc:  # noqa: BLE001 - an unreadable store keeps the module's defaults
        log(f"Presence legacy topics unreadable, using default texts error_type={type(exc).__name__}",
            "info", target=_LOG_TARGET)
    values: dict[str, object] = {"agent_id": agent_id, "project_path": project_path}
    return (_fill(stored.get(keys[0], PRESENCE_JOINED_TEXT), values),
            _fill(stored.get(keys[1], PRESENCE_LEFT_TEXT), values))


def _active_session_id(conn: Any, project_path: str) -> Any:
    row = conn.execute(
        "SELECT session_id FROM co_op_sessions WHERE project_path = %s AND status = 'active'",
        (project_path,),
    ).fetchone()
    return row["session_id"] if row else None


def announce_presence(conn: Any, agent: dict[str, Any], joined: bool,
                      provenance: dict[str, Any] | None = None) -> None:
    """Record one joined or left event for agent on conn, once per presence transition.

    The newest recorded event decides whether the transition already happened; a repeat
    writes nothing. Visibility is a control, not the record: the event row is written
    either way, and a suppressed announcement is stored hidden so the lifecycle record
    survives without appearing in the thread. Reserved system agents and agents with no
    project (or /system) are never announced. A failure propagates so the caller's
    transaction rolls back with it.
    """
    project_path = agent["project_path"]
    agent_id = agent["agent_id"]
    if not project_path or project_path == "/system" or agent_id in runtime.reserved_agents():
        return
    transition = "joined" if joined else "left"
    event_id = PRESENCE_JOINED if joined else PRESENCE_LEFT
    record = _presence_provenance(agent, joined, provenance)
    if joined and provenance is None:
        # The reservation is the launch record: the launcher writes who
        # requested this generation and through which mechanism before the client starts.
        # A schema that predates the provenance columns returns no such keys, and the join
        # stays truthfully unknown.
        from .reservations import get_agent_instance_reservation

        launch = get_agent_instance_reservation(agent_id, include_abandoned=True, conn=conn)
        if launch:
            record["initiated_by"] = launch.get("launched_by")
            record["mechanism"] = launch.get("launch_mechanism")
            record["operation_id"] = launch.get("launch_operation_id")
    announce = presence_announcement_enabled(agent.get("role"), conn)
    base = _render(conn, event_id, agent_id=agent_id, project_path=project_path)
    if project_path not in base:
        base = f"{base} Project: {project_path}."
    subject = f"{base}{_presence_note(joined, record)}"
    legacy_joined, legacy_left = _legacy_topics(conn, agent_id, project_path)
    log(f"Presence event requested agent_id={agent_id} project_path={project_path} "
        f"transition={transition} announce={announce}", "verbose", target=_LOG_TARGET)
    try:
        previous = conn.execute(
            """SELECT topic, lifecycle_event FROM thread_messages
               WHERE project_path = %s AND caused_by_agent_id = %s
                 AND sender_id = 'synapse-system'
                 AND (topic IN ('agent.joined', 'agent.left', %s, %s) OR lifecycle_event IS NOT NULL)
               ORDER BY message_id DESC LIMIT 1""",
            (project_path, agent_id, legacy_joined, legacy_left),
        ).fetchone()
        if joined == _announced_present(previous, legacy_joined):
            log(f"Presence event unchanged agent_id={agent_id} transition={transition}",
                "verbose", target=_LOG_TARGET)
            return
        row = conn.execute(
            """INSERT INTO thread_messages
                   (project_path, sender_id, kind, topic, body, status, session_id, created_at,
                    caused_by_agent_id, hidden, lifecycle_event, lifecycle_outcome,
                    lifecycle_initiator, lifecycle_mechanism, lifecycle_operation_id,
                    lifecycle_reason)
               VALUES (%s, 'synapse-system', 'announcement', %s, %s, 'info', %s, NOW(), %s,
                       %s, %s, %s, %s, %s, %s, %s)
               RETURNING message_id""",
            (project_path, subject, subject,
             _active_session_id(conn, project_path), agent_id, not announce,
             record["event"], record["outcome"], record["initiated_by"],
             record["mechanism"], record["operation_id"], record["reason"]),
        ).fetchone()
        if announce:
            _notify_event(conn, "thread.message.created", project_path,
                          message_id=row["message_id"], source_agent_id=_SENDER)
    except Exception as exc:
        log(f"Presence event failed agent_id={agent_id} project_path={project_path} "
            f"transition={transition} error_type={type(exc).__name__}", "error",
            target=_LOG_TARGET)
        raise
    log(f"Agent presence {transition} staged agent_id={agent_id} project_path={project_path} "
        f"message_id={row['message_id']} announced={announce}", "info", target=_LOG_TARGET)


def record_departure(conn: Any, agent_id: str, reservation: dict[str, Any] | None = None, *,
                     provenance: dict[str, Any] | None = None,
                     default_outcome: str = "departed") -> None:
    """Record one departure for agent_id when its stored presence says it is present.

    Runs in the transaction that is about to erase presence (the reservation-closing
    paths flip agents.status and lifecycle right after), so the departure is recorded
    before that flip. The leave record is the caller's observed provenance; otherwise the
    reservation's relief intent (looked up on conn when the caller supplies no
    reservation); otherwise the observed default_outcome. A missing actor stays unknown;
    it is never guessed from the process that happened to close the reservation.
    """
    existing = locked_presence(conn, agent_id)
    if existing is None or not stored_present(existing):
        return
    leave = provenance
    if leave is None:
        if reservation is None:
            from .reservations import get_agent_instance_reservation

            reservation = get_agent_instance_reservation(agent_id, include_abandoned=True, conn=conn)
        leave = relief_provenance(reservation, default_outcome)
    announce_presence(conn, existing, joined=False, provenance=leave)


def mark_agent_offline(conn: Any, agent_id: str) -> int:
    """Record the departure of a present agent and flip it offline and inactive on conn.

    The default transition of a closed host binding: archived and deregistered agents keep
    their lifecycle, any other agent becomes inactive, and the heartbeat is not refreshed.
    Returns the number of agents rows updated.
    """
    log(f"Presence departure requested agent_id={agent_id} archive=False inactive=True",
        "info", target=_LOG_TARGET)
    try:
        record_departure(conn, agent_id)
        affected: int = conn.execute(
            """UPDATE agents SET status = 'offline',
                   lifecycle = CASE
                       WHEN lifecycle NOT IN ('archived', 'deregistered') THEN 'inactive'
                       ELSE lifecycle
                   END
               WHERE agent_id = %s""",
            (agent_id,),
        ).rowcount
    except Exception as exc:
        log(f"Presence departure failed agent_id={agent_id} archive=False inactive=True "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"Presence departure committed agent_id={agent_id} archive=False inactive=True "
        f"affected={affected}", "info", target=_LOG_TARGET)
    return affected
