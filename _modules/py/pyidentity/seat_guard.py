"""Singleton admission for persistent seats inside the allocator's transaction.

The allocator holds its seat advisory lock and passes its own connection. Generation
proof and stale-binding closure run on that same connection.

Two inputs come from the host: active_ttl_seconds (Synapse ACTIVE_TTL_SECONDS) and
caller, the display label the host derives from its environment. The label is log and
message text only and never identity evidence. The log target is ident.seat.
"""
from __future__ import annotations

from typing import Any

from pylogger import declare_target, log

from . import runtime
from .generation_proof import inspect_launch_generation
from .resolver import close_open_binding_for_reservation

declare_target("ident.seat")
_LOG_TARGET = "ident.seat"


class SeatAlreadyLive(ValueError):
    """A pending or live launch already owns this seat in this project."""


def require_available_seat(conn: Any, seat_key: str, project_path: str, *,
                           active_ttl_seconds: int | None = None,
                           caller: str | None = None) -> None:
    """Terminal generation proof takes precedence over cached database presence.

    The allocator already holds its seat advisory lock. Expired pending rows
    have been abandoned there before this check. active_ttl_seconds and caller
    default to the configured host.
    """
    active_ttl_seconds = runtime.active_ttl_seconds(active_ttl_seconds)
    caller = runtime.caller_label(caller)
    log(f"Seat admission check seat={seat_key} project={project_path} caller={caller}",
        "info", target=_LOG_TARGET)
    try:
        rows = conn.execute(
            """SELECT r.*,
                  COALESCE(a.lifecycle = 'active' AND a.status IN ('online', 'idle')
                    AND a.last_seen_at::timestamptz >= NOW() - INTERVAL '1 second' * %s, FALSE)
                    AS presence_fresh
           FROM agent_instance_reservations r LEFT JOIN agents a ON a.agent_id = r.agent_id
           WHERE r.seat_key = %s AND r.project_path = %s AND r.state IN ('pending', 'live')
           ORDER BY r.reservation_id FOR UPDATE OF r""",
            (active_ttl_seconds, seat_key, project_path),
        ).fetchall()
        log(f"Seat admission discovery completed seat={seat_key} project={project_path} "
            f"caller={caller} reservations={len(rows)}", "info", target=_LOG_TARGET)
    except Exception as exc:
        log(f"Seat admission discovery failed seat={seat_key} project={project_path} "
            f"caller={caller} error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    for row in rows:
        if row["state"] == "pending":
            reason = "pending_launch"
        else:
            proof = inspect_launch_generation(
                row["agent_id"], row["project_path"], row["tmux_session"], row["lease_token"],
                conn=conn,
            )
            if proof["matches"] is not False or proof["reason"] in (
                "missing_launch_metadata", "expected_token_not_supplied",
            ):
                reason = "fresh_presence" if row["presence_fresh"] else proof["reason"]
            else:
                try:
                    log(f"Stale seat reservation reclaim requested seat={seat_key} project={project_path} "
                        f"existing_instance={row['agent_id']} caller={caller} reason={proof['reason']}",
                        "info", target=_LOG_TARGET)
                    changed = conn.execute(
                        "UPDATE agent_instance_reservations SET state='abandoned', closed_at=NOW() "
                        "WHERE reservation_id=%s AND state='live'",
                        (row["reservation_id"],),
                    )
                    if changed.rowcount != 1:
                        raise RuntimeError("Stale reservation changed during admission; retry the launch.")
                    # The old generation's process is confirmed gone; its binding closes
                    # on the allocator's connection, in the same transaction.
                    close_open_binding_for_reservation(row["reservation_id"], conn=conn)
                except Exception as exc:
                    log(f"Stale seat reservation reclaim failed seat={seat_key} project={project_path} "
                        f"existing_instance={row['agent_id']} caller={caller} "
                        f"error_type={type(exc).__name__}",
                        "error", target=_LOG_TARGET)
                    raise
                log(f"Stale seat reservation reclaim staged seat={seat_key} project={project_path} "
                    f"existing_instance={row['agent_id']} caller={caller}", "info", target=_LOG_TARGET)
                continue
        message = (
            f"Launch refused: seat={seat_key} project={project_path} "
            f"existing_instance={row['agent_id']} caller={caller} reason={reason}. "
            "Use the existing seat or relieve it before relaunching."
        )
        log(message, "warning", target=_LOG_TARGET)
        raise SeatAlreadyLive(message)
