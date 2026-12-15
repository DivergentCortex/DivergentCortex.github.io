"""Reclamation of expired pending launches and live generations proven gone.

The log target is ident.reclamation. Generation proof runs on the
reclamation transaction's own connection, and each abandoned live
reservation's binding closes in its own transaction afterwards.
"""
from __future__ import annotations

from collections.abc import Collection
from typing import Any

from pylogger import declare_target, log

from . import runtime
from .generation_proof import inspect_launch_generation
from .host_lifecycle import sweep_dead_process_bindings
from .presence import record_departure
from .reservations import release_agent_instance
from .resolver import close_open_binding_for_reservation

declare_target("ident.reclamation")
_LOG_TARGET = "ident.reclamation"


def _reclaim(conn: Any, project_path: str | None,
             active_ttl_seconds: int) -> tuple[list[int], int, int, int]:
    conn.execute("SET LOCAL lock_timeout = '10s'")
    scope = " AND r.project_path = %s" if project_path else ""
    presence_predicate = """EXISTS (
        SELECT 1 FROM agents a WHERE a.agent_id = r.agent_id
          AND (a.status = 'offline' OR
               (a.last_seen_at IS NOT NULL AND
                a.last_seen_at < NOW() - INTERVAL '1 second' * %s))
    )""" + scope
    presence_params = ((active_ttl_seconds, project_path) if project_path
                       else (active_ttl_seconds,))
    candidates = conn.execute(
        "SELECT r.reservation_id, r.state, r.agent_id, r.project_path, "
        "r.tmux_session, r.lease_token, r.relieved_by, r.relief_mechanism, "
        "r.relief_operation_id, r.relief_reason FROM agent_instance_reservations r "
        "WHERE (r.state = 'pending' AND r.lease_expires_at < NOW()) "
        "OR (r.state = 'live' AND " + presence_predicate + ") "
        "FOR UPDATE OF r SKIP LOCKED", presence_params,
    ).fetchall()
    pending_ids = [row["reservation_id"] for row in candidates if row["state"] == "pending"]

    # Generation proof runs per live candidate while this row lock is held. SKIP LOCKED
    # lets a concurrent reclaimer skip these rows instead of blocking on them.
    preserved = 0
    live_ids: list[int] = []
    for row in candidates:
        if row["state"] != "live":
            continue
        bound = conn.execute(
            """SELECT binding_id FROM agent_process_bindings
               WHERE reservation_id=%s AND closed_at IS NULL
                 AND generation_digest=encode(sha256(convert_to(%s,'UTF8')),'hex')""",
            (row["reservation_id"], row["lease_token"]),
        ).fetchone()
        if bound:
            preserved += 1
            continue
        proof = inspect_launch_generation(
            row["agent_id"], row["project_path"], row["tmux_session"], row["lease_token"],
            conn=conn,
        )
        if proof["matches"] is False:
            live_ids.append(row["reservation_id"])
        else:
            preserved += 1
            log(
                f"Reservation kept although its heartbeat is stale, its process may still be alive "
                f"(agent_id={row['agent_id']}, reservation_id={row['reservation_id']}, "
                f"project_path={row['project_path']}, proof={proof['reason']})",
                "info",
                target=_LOG_TARGET,
            )

    cur1 = conn.execute(
        "UPDATE agent_instance_reservations SET state='abandoned', closed_at=NOW() "
        "WHERE reservation_id = ANY(%s) AND state='pending' AND lease_expires_at < NOW()",
        (pending_ids,),
    )
    cur2 = conn.execute(
        "UPDATE agent_instance_reservations SET state='abandoned', closed_at=NOW() "
        "WHERE reservation_id = ANY(%s) AND state='live'",
        (live_ids,),
    )
    abandoned_ids = list(pending_ids) + list(live_ids)
    if abandoned_ids:
        abandoned_set = set(abandoned_ids)
        for candidate in candidates:
            if candidate["reservation_id"] not in abandoned_set:
                continue
            log(
                f"Reservation abandoned, agent marked offline (agent_id={candidate['agent_id']}, "
                f"reservation_id={candidate['reservation_id']}, state={candidate['state']}, "
                f"project_path={candidate['project_path']}, "
                f"reason={'launch lease expired' if candidate['state'] == 'pending' else 'heartbeat expired and generation gone'})",
                "info",
                target=_LOG_TARGET,
            )
            record_departure(conn, candidate["agent_id"], dict(candidate),
                             provenance=None, default_outcome="expired")
        conn.execute(
            """UPDATE agents
               SET status = 'offline',
                   lifecycle = CASE
                       WHEN lifecycle IN ('archived', 'deregistered') THEN lifecycle
                       ELSE 'inactive'
                   END,
                   last_seen_at = NOW()
               WHERE agent_id IN (
                   SELECT agent_id FROM agent_instance_reservations WHERE reservation_id = ANY(%s)
               )""",
            (abandoned_ids,),
        )
    return live_ids, cur1.rowcount or 0, cur2.rowcount or 0, preserved


def reclaim_stale_reservations(project_path: str | None = None, *,
                               active_ttl_seconds: int | None = None,
                               atomic_write: Any | None = None) -> int:
    """Abandon expired pending launches and live generations proven gone.

    A live reservation whose cached presence is stale is abandoned only when its
    generation proof returns matches=False: True or None (inventory
    unavailable) preserves it. An expired pending lease is abandoned. Dead
    hosts' bindings are swept first; each abandoned live reservation's binding then
    closes in its own transaction. Each abandonment records its presence departure on
    the reclamation connection (presence.record_departure), so the operation needs no
    host effects. Returns the number abandoned. Every keyword defaults to the configured
    host.
    """
    active_ttl_seconds = runtime.active_ttl_seconds(active_ttl_seconds)
    if atomic_write is None:
        atomic_write = runtime.configured_atomic_write()
    sweep_dead_process_bindings(atomic_write=atomic_write)
    log(f"reclaiming stale reservations project_path={project_path}", "verbose", target=_LOG_TARGET)
    try:
        with atomic_write() as conn:
            live_ids, expired_pending, dead_live, preserved = _reclaim(
                conn, project_path, active_ttl_seconds)
    except Exception as exc:
        log(f"reservation reclamation failed project_path={project_path} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    total = expired_pending + dead_live
    # The generation proof above is a different check
    # than the sweep's host-death check, so an abandoned live reservation can still
    # hold an open binding. Each closes in its own transaction.
    for reservation_id in live_ids:
        close_open_binding_for_reservation(reservation_id, atomic_write=atomic_write)
    log(
        f"reclamation committed project_path={project_path} expired_pending={expired_pending} dead_live={dead_live} preserved_live={preserved} total={total}",
        "success" if total else "verbose",
        target=_LOG_TARGET,
    )
    return total


def reap_tmux_dead_reservations(project_path: str, tmux_sessions: Collection[str] | None, *,
                                atomic_write: Any | None = None) -> int:
    """Release the project's live reservations whose tmux session is confirmed gone.

    tmux_sessions is the host's liveness evidence: the sessions confirmed alive, an empty
    collection when tmux is confirmed to have no server, and None when liveness could not
    be determined. None preserves every reservation: unknown evidence keeps authority.
    Each reservation is released by its exact generation in its own transaction, so a
    stale generation can never close its replacement and one failure defers only that
    reservation. Returns the number released.
    """
    if atomic_write is None:
        atomic_write = runtime.configured_atomic_write()
    with atomic_write() as conn:
        live = conn.execute(
            "SELECT reservation_id, agent_id, tmux_session, lease_token "
            "FROM agent_instance_reservations "
            "WHERE project_path = %s AND state = 'live' AND tmux_session IS NOT NULL",
            (project_path,),
        ).fetchall()
    if not live:
        return 0
    if tmux_sessions is None:
        log(f"tmux reap held project_path={project_path} live={len(live)} "
            "reason=liveness_cannot_determine", "warning", target=_LOG_TARGET)
        return 0
    alive = set(tmux_sessions)
    released = 0
    for row in live:
        if row["tmux_session"] in alive:
            continue
        try:
            with atomic_write() as conn:
                closed = release_agent_instance(row["agent_id"], row["lease_token"], conn=conn)
        except Exception as exc:  # noqa: BLE001 - one reservation's failure defers only that reservation
            log(f"tmux reap deferred agent_id={row['agent_id']} "
                f"reservation_id={row['reservation_id']} error_type={type(exc).__name__}",
                "error", target=_LOG_TARGET)
            continue
        if closed:
            released += 1
            log(f"tmux reap released agent_id={row['agent_id']} "
                f"reservation_id={row['reservation_id']} tmux_session={row['tmux_session']}",
                "warning", target=_LOG_TARGET)
    return released
