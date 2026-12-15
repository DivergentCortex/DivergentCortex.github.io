"""Launch-token verification for existing token consumers.

Queries run on the caller's connection or
one atomic_write transaction. A token is a reservation lookup key, never
MCP admission: admission uses the recorded process binding.
"""
from __future__ import annotations

from typing import Any

from .resolver import _use_conn_or_tx

# The one rule for "this launch token is currently usable": the reservation is
# pending or live, and a pending lease has not expired. Every token surface reads it
# from here, so they cannot disagree about who a token represents.
_LAUNCH_TOKEN_LOOKUP_SQL = (
    "SELECT r.*, "
    "(r.state IN ('pending', 'live') "
    " AND (r.state <> 'pending' OR r.lease_expires_at IS NULL OR r.lease_expires_at > NOW())) AS token_valid "
    "FROM agent_instance_reservations r WHERE r.lease_token = %s "
    "ORDER BY token_valid DESC, r.reservation_id DESC LIMIT 1"
)


def lookup_launch_token(launch_token: str, *, conn: Any | None = None,
                        atomic_write: Any | None = None) -> dict[str, Any] | None:
    """Return the reservation row a launch token belongs to, any state, plus
    token_valid. None when no reservation carries the token. The token itself
    is never part of the returned dict."""
    clean = str(launch_token or "").strip()
    if not clean:
        return None
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        row = active_conn.execute(_LAUNCH_TOKEN_LOOKUP_SQL, (clean,)).fetchone()
    if not row:
        return None
    result = dict(row)
    result.pop("lease_token", None)
    return result


def verify_launch_token(launch_token: str, *, conn: Any | None = None,
                        atomic_write: Any | None = None) -> dict[str, Any]:
    """Answer one question: who does this launch token represent?

    Returns {valid, reason, agent_id, reservation_id, seat_key, project_path,
    state, lease_expires_at}. reason is None when valid, otherwise one of
    missing_token, unknown_token, expired, closed, abandoned. The identity
    fields are filled for any known token so a refusal still says which
    reservation it was; callers act on valid only.
    """
    if not str(launch_token or "").strip():
        return {"valid": False, "reason": "missing_token"}
    row = lookup_launch_token(launch_token, conn=conn, atomic_write=atomic_write)
    if row is None:
        return {"valid": False, "reason": "unknown_token"}
    reason = None
    if not row["token_valid"]:
        reason = "expired" if row["state"] == "pending" else row["state"]
    return {
        "valid": reason is None,
        "reason": reason,
        "agent_id": row["agent_id"],
        "reservation_id": row["reservation_id"],
        "seat_key": row["seat_key"],
        "project_path": row["project_path"],
        "state": row["state"],
        "lease_expires_at": row["lease_expires_at"],
    }
