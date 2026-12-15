"""Identity registration write for an agent row.

The module owns the identity record: id validation, display-label and role rules,
the reservation/project association, sentinel protection and the agents UPSERT.
The host owns presence announcements, the awaiting-operator flag, the thread read
cursor, session lookup and advisor capability seeding. It supplies them through
RegistrationEffects, on the same connection.

The log target is ident.registration.
- The project row is written through effects.ensure_project on the registration's
  own connection.
- The reservation lookup runs on the registration's connection.
- running_version and diverged_count are host values: passed in, or read from the
  configured host's runtime_markers() before the transaction.
- Reserved system agents and their display names come from the configured host
  (init_identity reserved_agents); no id is hardcoded in this module.
"""
from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime, timezone
from typing import Any, Protocol

from pylogger import declare_target, log

from . import runtime
from .generation import canonical_project_path
from .registration_rules import (
    UnknownRegistrationRole,
    is_generic_runtime_role_label,
    resolve_registration_role,
    reviewer_canonical_label,
    validate_agent_id,
)
from .reservations import get_agent_instance_reservation
from .resolver import _use_conn_or_tx

declare_target("ident.registration")
_LOG_TARGET = "ident.registration"

_UPSERT_AGENT_SQL = """
    INSERT INTO agents (agent_id, status, last_seen_at, project_path, model_provider, display_name, role, tmux_session, seat_key, instance_no, managed_by, transport, spawned_by, running_version, diverged_count, lifecycle)
    VALUES (%s, 'online', %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    ON CONFLICT (agent_id) DO UPDATE SET
        status = 'online',
        last_seen_at = EXCLUDED.last_seen_at,
        project_path = CASE
            WHEN agents.agent_id = ANY(%s) THEN '/system'
            ELSE COALESCE(EXCLUDED.project_path, agents.project_path)
        END,
        model_provider = CASE
            WHEN agents.agent_id = ANY(%s) THEN NULL
            ELSE COALESCE(EXCLUDED.model_provider, agents.model_provider)
        END,
        display_name = CASE
            WHEN agents.agent_id = ANY(%s) THEN %s::text
            WHEN %s::text IS NULL THEN agents.display_name
            ELSE COALESCE(EXCLUDED.display_name, agents.display_name)
        END,
        running_version = COALESCE(EXCLUDED.running_version, agents.running_version),
        diverged_count = EXCLUDED.diverged_count,
        role = CASE
            WHEN agents.agent_id = ANY(%s) THEN 'system'
            WHEN agents.role = 'coordinator' AND agents.coordinator_expires_at IS NOT NULL AND agents.coordinator_expires_at > NOW()
            THEN agents.role
            WHEN %s::text IS NULL THEN agents.role
            ELSE EXCLUDED.role
        END,
        tmux_session = COALESCE(EXCLUDED.tmux_session, agents.tmux_session),
        seat_key = COALESCE(EXCLUDED.seat_key, agents.seat_key),
        instance_no = COALESCE(EXCLUDED.instance_no, agents.instance_no),
        managed_by = COALESCE(EXCLUDED.managed_by, agents.managed_by),
        transport = COALESCE(EXCLUDED.transport, agents.transport),
        spawned_by = COALESCE(EXCLUDED.spawned_by, agents.spawned_by),
        lifecycle = EXCLUDED.lifecycle,
        awaiting_operator_since = CASE WHEN %s THEN agents.awaiting_operator_since ELSE NULL END,
        awaiting_operator_context = CASE WHEN %s THEN agents.awaiting_operator_context ELSE NULL END
    RETURNING role
    """


class RegistrationEffects(Protocol):
    """Host-owned effects of a registration, run on the registration's connection."""

    def ensure_project(self, conn: Any, project_path: str) -> None:
        """Make sure the canonical project row exists."""

    def prepare_presence(self, conn: Any, agent_id: str, project_path: str) -> dict[str, Any]:
        """Lock and read current presence before the UPSERT; announce a departure
        when the agent is moving. The result must carry
        preserve_awaiting_operator: bool and is passed back to complete()."""

    def complete(self, conn: Any, agent_id: str, project_path: str, *, persisted_role: str,
                 incoming_role: str | None, presence: dict[str, Any]) -> int | None:
        """Record host bookkeeping after the UPSERT and announce the join; return the
        project's active session_id, or None."""


def _register(conn: Any, agent_id: str, project_path: str, model_provider: str | None,
              display_name: str | None, role: str | None, tmux_session: str | None,
              managed_by: str | None, transport: str | None, spawned_by: str | None,
              lifecycle: str | None, effects: RegistrationEffects,
              running_version: str | None, diverged_count: int,
              accepted_roles: frozenset[str]) -> dict[str, Any]:
    validate_agent_id(agent_id)
    if is_generic_runtime_role_label(display_name):
        log(f"Replacing generic runtime display label with canonical agent_id "
            f"during registration (agent_id={agent_id!r}, display_name={display_name!r})",
            "warning", target=_LOG_TARGET)
        display_name = agent_id
    project_path = canonical_project_path(project_path)
    # Ravens' display label is owned here, never taken from the caller.
    if role == "reviewer":
        canonical_label = reviewer_canonical_label(agent_id, project_path)
        if canonical_label:
            display_name = canonical_label
    incoming_display_name = display_name
    insert_display_name = display_name if display_name is not None else agent_id
    effects.ensure_project(conn, project_path)
    reserved = runtime.reserved_agents()
    reserved_ids = list(reserved)
    if agent_id in reserved:
        # The UPSERT pins a host-reserved system agent to role system whatever is declared.
        insert_role, incoming_role, inference_warning = "system", None, None
    else:
        try:
            insert_role, incoming_role, inference_warning = resolve_registration_role(
                agent_id, role, accepted_roles, runtime.unassigned_role())
        except UnknownRegistrationRole:
            log(f"Registration refused agent_id={agent_id!r} role={role!r} "
                f"reason=role_not_accepted", "error", target=_LOG_TARGET)
            raise
    if inference_warning:
        log(inference_warning, "warning", target=_LOG_TARGET)
    reservation = get_agent_instance_reservation(agent_id, include_abandoned=True, conn=conn)
    if reservation and project_path != reservation["project_path"]:
        raise ValueError(
            f"Registration refused: agent_id {agent_id} is reserved for project_path "
            f"{reservation['project_path']}. Register with that project_path."
        )
    seat_key = reservation["seat_key"] if reservation else None
    instance_no = reservation["instance_no"] if reservation else None
    # The caller's lifecycle is authoritative for this call; none means active.
    insert_lifecycle = lifecycle if lifecycle else "active"
    now = datetime.now(timezone.utc).isoformat()
    # Serialize first-time registrations too: there is no row to lock yet.
    conn.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s, 2402))", (agent_id,))
    presence = effects.prepare_presence(conn, agent_id, project_path)
    preserve_flag = bool(presence["preserve_awaiting_operator"])
    if insert_role is None and conn.execute(
            "SELECT 1 FROM agents WHERE agent_id = %s", (agent_id,)).fetchone() is None:
        log(f"Registration refused agent_id={agent_id!r} reason=role_required_for_new_agent",
            "error", target=_LOG_TARGET)
        raise UnknownRegistrationRole(
            f"Registration refused: agent_id {agent_id!r} is new and names no role. "
            f"Pass one of: {', '.join(sorted(accepted_roles))}.")
    # The host's reserved system agents are pinned to /system, role system and no
    # provider, and keep their host-given display name.
    persisted = conn.execute(
        _UPSERT_AGENT_SQL,
        (
            agent_id, now, project_path, model_provider, insert_display_name,
            insert_role, tmux_session, seat_key, instance_no, managed_by, transport,
            spawned_by, running_version, diverged_count, insert_lifecycle,
            reserved_ids, reserved_ids,
            reserved_ids, reserved.get(agent_id),
            incoming_display_name,
            reserved_ids, incoming_role, preserve_flag, preserve_flag,
        ),
    ).fetchone()
    session_id = effects.complete(conn, agent_id, project_path,
                                  persisted_role=persisted["role"],
                                  incoming_role=incoming_role, presence=presence)
    return {"status": "registered", "agent_id": agent_id, "project_path": project_path,
            "session_id": session_id}


def register_agent_identity(
    agent_id: str,
    project_path: str,
    model_provider: str | None = None,
    display_name: str | None = None,
    role: str | None = None,
    tmux_session: str | None = None,
    managed_by: str | None = None,
    transport: str | None = None,
    spawned_by: str | None = None,
    lifecycle: str | None = None,
    *,
    effects: RegistrationEffects | None = None,
    running_version: str | None = None,
    diverged_count: int | None = None,
    conn: Any | None = None,
    atomic_write: Any | None = None,
    accepted_roles: Iterable[str] | None = None,
) -> dict[str, Any]:
    """Register or refresh the agent row, with intent, outcome and failure records.

    Runs on conn when given, else one atomic_write transaction. A failure re-raises
    the original exception so the transaction rolls back. effects defaults to the
    configured host, and running_version/diverged_count to its runtime_markers().
    accepted_roles defaults to the host's configured catalog roles; a role outside the
    set is refused with UnknownRegistrationRole and never substituted.
    """
    effects = runtime.host_effects(effects)
    roles = runtime.accepted_roles(accepted_roles)
    running_version, diverged_count = runtime.runtime_markers(
        running_version, diverged_count, effects)
    log(f"Registration requested agent_id={agent_id} project_path={project_path} "
        f"role={role} lifecycle={lifecycle} caller_transaction={conn is not None}",
        "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            result = _register(active_conn, agent_id, project_path, model_provider,
                               display_name, role, tmux_session, managed_by, transport,
                               spawned_by, lifecycle, effects, running_version, diverged_count,
                               roles)
    except Exception as exc:
        log(f"Registration failed agent_id={agent_id} project_path={project_path} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"Registration completed agent_id={agent_id} project_path={result['project_path']} "
        f"session_id={result['session_id']}", "info", target=_LOG_TARGET)
    return result
