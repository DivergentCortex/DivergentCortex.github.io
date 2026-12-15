"""Transactional runtime-instance reservations for agent launches.

Token verification is launch_tokens.py; reclamation is reclamation.py.

A seat is the stable logical identity. A reservation is one concrete runtime
instance and is allocated before tmux or provider process creation.

Every operation runs on the caller's connection, or opens exactly one atomic_write
transaction. The one host-owned effect of a reservation, the project row,
reaches the host through ReservationEffects on that same connection. The presence
departure that rides a release, an abandonment or a shutdown is recorded by this
module (presence.py) on the same connection, so those transitions need no host.

The log target is ident.reservations.
- The project row is written through effects.ensure_project on the reservation's own
  connection, so a failed reservation leaves no committed project row.
- The presence departure is recorded by presence.record_departure, not a host effect,
  so release_agent_instance, abandon_agent_instance and shutdown_generation
  take no effects argument.
- Missing provenance columns are recognised by SQLSTATE 42703 rather than the psycopg
  UndefinedColumn class, so a pypostgres-wrapped error is recognised too.
- Release, abandon and shutdown_generation close the reservation's binding on the
  same connection as the reservation transition, so both commit or roll back together.
"""
from __future__ import annotations

import uuid
from typing import Any, Protocol

from pylogger import declare_target, log

from . import runtime
from .generation import canonical_project_path
from .generation_proof import inspect_launch_generation
from .presence import record_departure
from .resolver import _use_conn_or_tx, close_open_binding_for_reservation
from .seat_guard import SeatAlreadyLive, require_available_seat

declare_target("ident.reservations")
_LOG_TARGET = "ident.reservations"
_UNDEFINED_COLUMN = "42703"

_OFFLINE_ONE_SQL = """UPDATE agents
                   SET status = 'offline',
                       lifecycle = CASE
                           WHEN lifecycle IN ('archived', 'deregistered') THEN lifecycle
                           ELSE 'inactive'
                       END,
                       last_seen_at = NOW()
                   WHERE agent_id = %s"""


class ReservationEffects(Protocol):
    """Host-owned effects of reservation transitions, run on the caller's connection."""

    def ensure_project(self, conn: Any, project_path: str) -> None:
        """Make sure the canonical project row exists before a reservation names it."""


def _undefined_column(exc: BaseException) -> bool:
    return getattr(exc, "sqlstate", None) == _UNDEFINED_COLUMN


def _instance_agent_id(seat_key: str, instance_no: int, model_provider: str | None) -> str:
    """Build the instance-2+ id, reusing seat_key's own bare provider token.

    seat_key already carries the bare provider token (claude, codex, gemini, grok) as
    its trailing segment, so instance 1 ends in "-claude" and instance 2 in
    "-i2-claude". model_provider populates the reservation row's own column and does
    not feed the id string.
    """
    if instance_no == 1:
        return seat_key
    if "-" in seat_key:
        base, provider_token = seat_key.rsplit("-", 1)
    else:
        base, provider_token = seat_key, "unknown"
    return f"{base}-i{instance_no}-{provider_token}"


def _abandon_expired_pending(conn: Any, seat_key: str) -> None:
    abandoned_cur = conn.execute(
        """UPDATE agent_instance_reservations
           SET state='abandoned', closed_at=NOW(), lease_expires_at=NULL
           WHERE seat_key=%s AND state='pending' AND lease_expires_at < NOW()
           RETURNING agent_id""",
        (seat_key,),
    ).fetchall()
    if abandoned_cur:
        abandoned_ids = [r["agent_id"] for r in abandoned_cur if r["agent_id"]]
        if abandoned_ids:
            conn.execute(
                """UPDATE agents
                   SET status = 'offline',
                       lifecycle = CASE WHEN lifecycle IN ('archived', 'deregistered') THEN lifecycle ELSE 'inactive' END,
                       last_seen_at = NOW()
                   WHERE agent_id = ANY(%s)""",
                (abandoned_ids,),
            )
        log(
            f"abandoned expired leases seat_key={seat_key} count={len(abandoned_cur)}",
            "info",
            target=_LOG_TARGET,
        )


def _resume_job(conn: Any, seat_key: str, project_path: str, session_id: str,
                model_provider: str | None, tmux_session: str | None, lease_token: str,
                lease_seconds: int, provenance: tuple[Any, ...] | None) -> dict[str, Any] | None:
    """Resume the job's own reservation once its prior holder is proven gone."""
    existing = conn.execute(
        """SELECT * FROM agent_instance_reservations
           WHERE seat_key=%s AND project_path=%s AND session_id=%s
             AND state IN ('live', 'pending')
           ORDER BY reservation_id DESC LIMIT 1""",
        (seat_key, project_path, session_id),
    ).fetchone()
    if not existing:
        return None
    # A bare session_id match is not proof the prior holder is gone: sibling children
    # of one external launcher share it. Only a confirmed-absent holder is resumed.
    proof = inspect_launch_generation(
        existing["agent_id"], existing["project_path"],
        existing["tmux_session"], existing["lease_token"], conn=conn,
    )
    # no_unique_live_pane proves death only for a genuine tmux-hosted CLI. An external
    # launch's tmux_session is its own agent_id, never a real pane, so that reason is
    # preserved like matches=None and never resumed on a guess.
    if proof["matches"] is not False or proof["reason"] == "no_unique_live_pane":
        log(
            f"resume match rejected, existing holder still live seat_key={seat_key} "
            f"reservation_id={existing['reservation_id']} session_id={session_id} reason={proof['reason']}, allocating a new instance",
            "info",
            target=_LOG_TARGET,
        )
        return None
    log(
        f"resuming reservation seat_key={seat_key} reservation_id={existing['reservation_id']} session_id={session_id}",
        "info",
        target=_LOG_TARGET,
    )
    # A resume keeps the generation's first launch provenance and clears any relief
    # intent left from a prior stop request.
    provenance_set = ""
    provenance_values: tuple[Any, ...] = ()
    if provenance is not None:
        provenance_set = (
            ", launched_by=COALESCE(launched_by, %s), "
            "launch_mechanism=COALESCE(launch_mechanism, %s), "
            "launch_operation_id=COALESCE(launch_operation_id, %s), "
            "relieved_by=NULL, relief_mechanism=NULL, relief_operation_id=NULL, relief_reason=NULL"
        )
        provenance_values = provenance
    updated = conn.execute(
        """UPDATE agent_instance_reservations SET
               model_provider=COALESCE(%s, model_provider),
               tmux_session=COALESCE(%s, tmux_session),
               state='pending', lease_token=%s,
               lease_expires_at=NOW() + (%s * INTERVAL '1 second'),
               first_tool_at=NULL,
               closed_at=NULL""" + provenance_set + """
           WHERE reservation_id=%s RETURNING *""",
        (model_provider, tmux_session, lease_token, lease_seconds,
         *provenance_values, existing["reservation_id"]),
    ).fetchone()
    log(
        f"reserved agent instance via resume seat_key={seat_key} instance_no={updated['instance_no']} "
        f"reservation_id={updated['reservation_id']} project_path={project_path}",
        "info",
        target=_LOG_TARGET,
    )
    return dict(updated)


def _reserve(conn: Any, seat_key: str, project_path: str, model_provider: str | None,
             tmux_session: str | None, session_id: str | None, lease_seconds: int,
             job_launch: bool, launched_by: str | None, launch_mechanism: str | None,
             launch_operation_id: str | None, lease_token: str, effects: ReservationEffects,
             active_ttl_seconds: int, caller: str) -> dict[str, Any]:
    effects.ensure_project(conn, project_path)
    conn.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", (seat_key,))
    # The launch never fails because the provenance migration has not run yet: the
    # reservation is written without those columns and the log names the migration.
    provenance_supplied = (
        launched_by is not None or launch_mechanism is not None or launch_operation_id is not None
    )
    provenance_available = False
    if provenance_supplied:
        provenance_available = conn.execute(
            """SELECT 1 FROM information_schema.columns
               WHERE table_schema = current_schema()
                 AND table_name = 'agent_instance_reservations'
                 AND column_name = 'launched_by'""",
        ).fetchone() is not None
        if not provenance_available:
            log("reservation provenance columns are absent; run "
                "migrations/20261107_reservation_provenance.sql; recording unknown "
                f"for seat_key={seat_key}", "warning", target=_LOG_TARGET)
    provenance = ((launched_by, launch_mechanism, launch_operation_id)
                  if provenance_available and provenance_supplied else None)
    _abandon_expired_pending(conn, seat_key)

    if not job_launch:
        require_available_seat(conn, seat_key, project_path,
                               active_ttl_seconds=active_ttl_seconds, caller=caller)

    # Job resume matching requires strict non-null session_id equality on live/pending
    # reservations only.
    if session_id and job_launch:
        resumed = _resume_job(conn, seat_key, project_path, session_id, model_provider,
                              tmux_session, lease_token, lease_seconds, provenance)
        if resumed is not None:
            return resumed

    row = conn.execute(
        "SELECT COALESCE(MAX(instance_no), 0) AS max_no FROM agent_instance_reservations "
        "WHERE seat_key=%s",
        (seat_key,),
    ).fetchone()
    max_no = int(row["max_no"]) if row else 0

    live_res = conn.execute(
        """SELECT reservation_id, state FROM agent_instance_reservations
           WHERE seat_key=%s AND state IN ('live', 'pending')
           ORDER BY reservation_id DESC LIMIT 1""",
        (seat_key,),
    ).fetchone()
    if live_res and not job_launch:
        raise SeatAlreadyLive(
            f"Launch refused: seat={seat_key} already owns a live or pending reservation. "
            "Use the existing seat or relieve it before relaunching."
        )

    # Monotonically increasing instance_no: historical records are never recycled or
    # overwritten.
    instance_no = max_no + 1
    agent_id = _instance_agent_id(seat_key, instance_no, model_provider)
    session = tmux_session or agent_id
    log(
        f"allocating new reservation seat_key={seat_key} instance_no={instance_no} project_path={project_path} agent_id={agent_id}",
        "info",
        target=_LOG_TARGET,
    )
    provenance_columns = ""
    provenance_placeholder = ""
    provenance_values: tuple[Any, ...] = ()
    if provenance is not None:
        provenance_columns = ", launched_by, launch_mechanism, launch_operation_id"
        provenance_placeholder = ", %s, %s, %s"
        provenance_values = provenance
    inserted = conn.execute(
        """INSERT INTO agent_instance_reservations
           (seat_key, instance_no, agent_id, project_path, model_provider, tmux_session, session_id,
            state, lease_token, lease_expires_at""" + provenance_columns + """)
           VALUES (%s,%s,%s,%s,%s,%s,%s,'pending',%s,NOW() + (%s * INTERVAL '1 second')"""
        + provenance_placeholder + """)
           RETURNING *""",
        (seat_key, instance_no, agent_id, project_path, model_provider, session, session_id,
         lease_token, lease_seconds, *provenance_values),
    ).fetchone()
    log(
        f"reserved agent instance seat_key={seat_key} instance_no={instance_no} "
        f"reservation_id={inserted['reservation_id']} project_path={project_path}",
        "info",
        target=_LOG_TARGET,
    )
    return dict(inserted)


def reserve_agent_instance(
    seat_key: str,
    project_path: str,
    model_provider: str | None = None,
    tmux_session: str | None = None,
    session_id: str | None = None,
    lease_seconds: int = 120,
    job_launch: bool = False,
    launched_by: str | None = None,
    launch_mechanism: str | None = None,
    launch_operation_id: str | None = None,
    *,
    effects: ReservationEffects | None = None,
    active_ttl_seconds: int | None = None,
    caller: str | None = None,
    conn: Any | None = None,
    atomic_write: Any | None = None,
) -> dict[str, Any]:
    """Reserve a persistent seat once, or a replica for an explicit review/stage job.

    launched_by, launch_mechanism and launch_operation_id are the initiating actor,
    the launching mechanism and its correlation id. They are written only
    when supplied and present in the schema, and a resume keeps the first launch's
    actor. active_ttl_seconds is the host's presence freshness window; caller is the
    host's display label for logs and refusals. Each defaults to the configured host.
    """
    effects = runtime.host_effects(effects)
    ttl = runtime.active_ttl_seconds(active_ttl_seconds)
    caller_label = runtime.caller_label(caller)
    seat_key = str(seat_key).strip()
    if not seat_key:
        raise ValueError("seat_key must not be blank")
    if int(lease_seconds) <= 0:
        raise ValueError("lease_seconds must be positive")
    project_path = canonical_project_path(project_path)
    lease_token = str(uuid.uuid4())
    clean_session_id = str(session_id).strip() if session_id and str(session_id).strip() else None

    log(
        f"reserving agent instance seat_key={seat_key} project_path={project_path} session_id={clean_session_id}",
        "info",
        target=_LOG_TARGET,
    )
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        return _reserve(active_conn, seat_key, project_path, model_provider, tmux_session,
                        clean_session_id, lease_seconds, job_launch, launched_by,
                        launch_mechanism, launch_operation_id, lease_token, effects,
                        ttl, caller_label)


def get_agent_instance_reservation(agent_id: str, include_abandoned: bool = False, *,
                                   conn: Any | None = None,
                                   atomic_write: Any | None = None) -> dict[str, Any] | None:
    """Latest reservation for agent_id; abandoned rows only when asked for."""
    query = "SELECT * FROM agent_instance_reservations WHERE agent_id=%s"
    params = [agent_id]
    if not include_abandoned:
        query += " AND state <> 'abandoned'"
    query += " ORDER BY reservation_id DESC LIMIT 1"
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        row = active_conn.execute(query, params).fetchone()
        return dict(row) if row else None


def record_relief_intent(
    agent_id: str, *, initiated_by: str | None, mechanism: str | None,
    operation_id: str | None = None, reason: str | None = None,
    conn: Any | None = None, atomic_write: Any | None = None,
) -> dict[str, Any] | None:
    """Record who asked this live or pending generation to stop.

    The leave announcement reads this intent, so a deliberate relief is never reported
    as an unexplained exit, and an unexpected exit with no intent is never attributed
    to a fabricated actor. Returns the updated row, or None when no live or pending
    generation follows this agent_id or the provenance columns are absent.
    """
    log(f"relief intent requested agent_id={agent_id} initiated_by={initiated_by!r} "
        f"mechanism={mechanism!r}", "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            row = active_conn.execute(
                """UPDATE agent_instance_reservations
                   SET relieved_by=%s, relief_mechanism=%s, relief_operation_id=%s, relief_reason=%s
                   WHERE reservation_id = (
                       SELECT reservation_id FROM agent_instance_reservations
                       WHERE agent_id=%s AND state IN ('live', 'pending')
                       ORDER BY reservation_id DESC LIMIT 1)
                   RETURNING reservation_id, agent_id, project_path, relieved_by,
                             relief_mechanism, relief_operation_id, relief_reason""",
                (initiated_by, mechanism, operation_id, reason, agent_id),
            ).fetchone()
    except Exception as exc:
        if _undefined_column(exc):
            log("relief provenance columns are absent; run "
                "migrations/20261107_reservation_provenance.sql; recording unknown "
                f"for agent_id={agent_id}", "warning", target=_LOG_TARGET)
            return None
        log(f"relief intent failed agent_id={agent_id} initiated_by={initiated_by!r} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    if row:
        log(f"relief intent recorded agent_id={agent_id} reservation_id={row['reservation_id']} "
            f"initiated_by={initiated_by!r}", "info", target=_LOG_TARGET)
    else:
        log(f"relief intent matched no live or pending reservation agent_id={agent_id}",
            "warning", target=_LOG_TARGET)
    return dict(row) if row else None


def clear_relief_intent(agent_id: str, *, conn: Any | None = None,
                        atomic_write: Any | None = None) -> int:
    """Remove a relief intent when its relief did not complete, so the seat's later
    natural exit is not falsely attributed to the actor who tried to stop it."""
    log(f"relief intent clear requested agent_id={agent_id}", "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            cleared: int = active_conn.execute(
                """UPDATE agent_instance_reservations
                   SET relieved_by=NULL, relief_mechanism=NULL, relief_operation_id=NULL, relief_reason=NULL
                   WHERE agent_id=%s AND state IN ('live', 'pending')""",
                (agent_id,),
            ).rowcount
    except Exception as exc:
        if _undefined_column(exc):
            log("relief provenance columns are absent; nothing to clear "
                f"for agent_id={agent_id}", "warning", target=_LOG_TARGET)
            return 0
        log(f"relief intent clear failed agent_id={agent_id} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"relief intent cleared agent_id={agent_id} rows={cleared}", "info", target=_LOG_TARGET)
    return cleared


def finalize_agent_instance(agent_id: str, lease_token: str | None = None, *,
                            conn: Any | None = None,
                            atomic_write: Any | None = None) -> dict[str, Any] | None:
    """Activate the pending, unexpired reservation; the exact token when supplied."""
    log(f"activating reservation agent_id={agent_id}", "info", target=_LOG_TARGET)
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        if lease_token:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='live', lease_expires_at=NULL, closed_at=NULL "
                "WHERE agent_id=%s AND lease_token=%s AND state='pending' "
                "AND (lease_expires_at IS NULL OR lease_expires_at > NOW()) "
                "RETURNING *", (agent_id, lease_token)
            ).fetchone()
        else:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='live', lease_expires_at=NULL, closed_at=NULL "
                "WHERE agent_id=%s AND state='pending' "
                "AND (lease_expires_at IS NULL OR lease_expires_at > NOW()) RETURNING *", (agent_id,)
            ).fetchone()
    if row:
        log(
            f"activated reservation agent_id={agent_id} reservation_id={row['reservation_id']} seat_key={row['seat_key']}",
            "info",
            target=_LOG_TARGET,
        )
    else:
        log(f"finalize reservation matched no pending row agent_id={agent_id} lease_token_supplied={bool(lease_token)}", "warning", target=_LOG_TARGET)
    return dict(row) if row else None


def release_agent_instance(agent_id: str, lease_token: str | None = None, *,
                           provenance: dict[str, Any] | None = None,
                           default_outcome: str = "departed",
                           conn: Any | None = None,
                           atomic_write: Any | None = None) -> dict[str, Any] | None:
    """Transition a reservation from live/pending to closed on clean process exit.

    The departure is recorded in the same transaction and before the agents row is
    flipped offline/inactive, so the presence transition has exactly one event.
    The reservation's open binding closes on the same connection, so the
    reservation and its binding commit or roll back together.
    """
    log(f"closing reservation agent_id={agent_id}", "info", target=_LOG_TARGET)
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        if lease_token:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='closed', closed_at=NOW(), lease_expires_at=NULL "
                "WHERE agent_id=%s AND lease_token=%s AND state IN ('live', 'pending') "
                "RETURNING *",
                (agent_id, lease_token),
            ).fetchone()
        else:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='closed', closed_at=NOW(), lease_expires_at=NULL "
                "WHERE agent_id=%s AND state IN ('live', 'pending') "
                "RETURNING *",
                (agent_id,),
            ).fetchone()
        if row:
            log(
                f"closed reservation agent_id={agent_id} reservation_id={row['reservation_id']} seat_key={row['seat_key']}",
                "info",
                target=_LOG_TARGET,
            )
            record_departure(active_conn, agent_id, dict(row), provenance=provenance,
                             default_outcome=default_outcome)
            active_conn.execute(_OFFLINE_ONE_SQL, (agent_id,))
            # A closed reservation leaves no open binding.
            # The binding closes on this same connection, so reservation and binding
            # commit or roll back together.
            close_open_binding_for_reservation(row["reservation_id"], conn=active_conn)
        else:
            log(f"release reservation matched no live or pending row agent_id={agent_id} lease_token_supplied={bool(lease_token)}", "warning", target=_LOG_TARGET)
    return dict(row) if row else None


def shutdown_generation(agent_id: str, lease_token: str | None, *,
                        conn: Any | None = None,
                        atomic_write: Any | None = None) -> dict[str, Any] | None:
    """Close only the generation owning this process when its MCP connection ends.

    The generation is locked first, so its token cannot rotate between ownership
    verification and the offline transition. A generation whose launch evidence is
    still live or unknown (matches True or None) is preserved: a disconnect is not
    proof the seat ended. Otherwise the reservation closes, the departure is recorded
    as disconnected (or relieved, from the reservation's relief intent), the agent
    goes offline, and the reservation's open binding closes, all on one connection.
    Returns the closed reservation, or None when nothing was closed.

    The binding closes inside the same transaction.
    """
    log(f"generation shutdown requested agent_id={agent_id}", "info", target=_LOG_TARGET)
    if not lease_token:
        log(f"generation shutdown skipped agent_id={agent_id} reason=missing_token",
            "warning", target=_LOG_TARGET)
        return None
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            generation = active_conn.execute(
                """SELECT * FROM agent_instance_reservations
                   WHERE agent_id = %s AND lease_token = %s
                     AND state IN ('live', 'pending') FOR UPDATE""",
                (agent_id, lease_token),
            ).fetchone()
            if generation:
                proof = inspect_launch_generation(
                    agent_id, generation["project_path"], generation["tmux_session"],
                    lease_token, conn=active_conn,
                )
                if proof["matches"] is not False:
                    log(f"generation shutdown preserved live launcher generation "
                        f"agent_id={agent_id} reason={proof['reason']}", "info",
                        target=_LOG_TARGET)
                    return None
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='closed', closed_at=NOW(), lease_expires_at=NULL "
                "WHERE agent_id=%s AND lease_token=%s AND state IN ('live', 'pending') "
                "RETURNING *",
                (agent_id, lease_token),
            ).fetchone()
            if row:
                record_departure(active_conn, agent_id, dict(row), provenance=None,
                                 default_outcome="disconnected")
                active_conn.execute(_OFFLINE_ONE_SQL, (agent_id,))
                close_open_binding_for_reservation(row["reservation_id"], conn=active_conn)
    except Exception as exc:
        log(f"generation shutdown failed agent_id={agent_id} error_type={type(exc).__name__}",
            "error", target=_LOG_TARGET)
        raise
    if not row:
        log(f"generation shutdown unchanged agent_id={agent_id} reason=no_active_match",
            "info", target=_LOG_TARGET)
        return None
    log(f"generation shutdown committed agent_id={agent_id} "
        f"reservation_id={row['reservation_id']}", "info", target=_LOG_TARGET)
    return dict(row)


def abandon_agent_instance(agent_id: str, lease_token: str | None = None, *,
                           conn: Any | None = None,
                           atomic_write: Any | None = None) -> bool:
    """Abandon a pending launch that never went live; True when one was abandoned."""
    log(f"abandoning reservation agent_id={agent_id}", "info", target=_LOG_TARGET)
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        if lease_token:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='abandoned', closed_at=NOW() "
                "WHERE agent_id=%s AND lease_token=%s AND state='pending' "
                "RETURNING *",
                (agent_id, lease_token),
            ).fetchone()
        else:
            row = active_conn.execute(
                "UPDATE agent_instance_reservations SET state='abandoned', closed_at=NOW() "
                "WHERE agent_id=%s AND state='pending' "
                "RETURNING *", (agent_id,),
            ).fetchone()
        if row:
            log(f"abandoned reservation agent_id={agent_id}", "info", target=_LOG_TARGET)
            record_departure(active_conn, agent_id, dict(row), provenance=None,
                             default_outcome="launch_failed")
            active_conn.execute(_OFFLINE_ONE_SQL, (agent_id,))
            # A closed reservation leaves no open binding.
            # The binding closes on this same connection.
            close_open_binding_for_reservation(row["reservation_id"], conn=active_conn)
        else:
            log(f"abandon reservation matched no pending row agent_id={agent_id} lease_token_supplied={bool(lease_token)}", "warning", target=_LOG_TARGET)
    return row is not None


def record_tool_service(agent_id: str, lease_token: str | None = None, *,
                        conn: Any | None = None, atomic_write: Any | None = None) -> bool:
    """Record that an agent has served an MCP tool call for its current reservation.

    Sets first_tool_at once on the live reservation and on the agents row.
    """
    if not agent_id:
        return False
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        if lease_token:
            cur = active_conn.execute(
                "UPDATE agent_instance_reservations "
                "SET first_tool_at = COALESCE(first_tool_at, NOW()) "
                "WHERE agent_id = %s AND lease_token = %s AND state = 'live' "
                "RETURNING reservation_id",
                (agent_id, lease_token),
            )
        else:
            cur = active_conn.execute(
                "UPDATE agent_instance_reservations "
                "SET first_tool_at = COALESCE(first_tool_at, NOW()) "
                "WHERE agent_id = %s AND state = 'live' "
                "RETURNING reservation_id",
                (agent_id,),
            )
        row = cur.fetchone()
        if row:
            active_conn.execute(
                "UPDATE agents SET first_tool_at = COALESCE(first_tool_at, NOW()) WHERE agent_id = %s",
                (agent_id,),
            )
            return True
        return False
