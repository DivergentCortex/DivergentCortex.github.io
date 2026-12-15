"""Exact launch-generation checks shared by enrollment, binding and inspection.

A generation is one reservation row and its internal lease token. These checks
run on the caller's connection so they join whatever transaction the caller
holds (related writes share one explicit connection).
"""
from __future__ import annotations

import hashlib
from datetime import datetime
from typing import Any

from pylogger import declare_target, log
from pypaths import real_path

from .errors import BindingRefused

_LOG_TARGET = "ident.generation"
declare_target(_LOG_TARGET)


def generation_digest_sql(alias: str = "") -> str:
    """The one SQL definition of a generation digest: sha256 of the lease token, hex.

    A consumer that compares many agents in one set-based statement composes this
    fragment instead of restating the rule, so the digest is defined once, here, and no
    consumer selects lease_token into application code. alias names the table alias
    that carries lease_token (an identifier, never caller text).
    """
    if alias and not alias.isidentifier():
        raise ValueError("generation_digest_sql alias must be a SQL identifier")
    column = f"{alias}.lease_token" if alias else "lease_token"
    return f"encode(sha256(convert_to({column}, 'UTF8')), 'hex')"


def _sql_reference(value: str, name: str) -> str:
    """A column reference (agents.agent_id) or the %s placeholder; never caller text."""
    if value == "%s" or (value and all(part.isidentifier() for part in value.split("."))):
        return value
    raise ValueError(f"{name} must be a column reference or %s")


def open_binding_sql(binding: str = "b", reservation: str = "r") -> str:
    """The one SQL definition of a live process binding, as a join condition.

    The binding is open and was recorded for the reservation's current generation.
    Reservation rows are reused across launches, so reservation_id alone does not pin a
    generation: an open binding left by an earlier launch of the same seat carries the
    old generation_digest and is not live.
    """
    for alias in (binding, reservation):
        if not alias.isidentifier():
            raise ValueError("open_binding_sql aliases must be SQL identifiers")
    return (f"{binding}.closed_at IS NULL "
            f"AND {binding}.generation_digest = {generation_digest_sql(reservation)}")


def live_reservation_sql(agent: str, *, project: str | None = None) -> str:
    """EXISTS: the agent holds a live reservation (optionally in this project).

    A live reservation is a generation that enrolled and has not been released,
    abandoned or reclaimed; every transition out of 'live' also sets closed_at. It says
    nothing about a process: live_binding_sql answers that. agent and project are column
    references or %s.
    """
    agent_ref = _sql_reference(agent, "agent")
    scope = ""
    if project is not None:
        scope = f" AND ident_r.project_path = {_sql_reference(project, 'project')}"
    return ("EXISTS (SELECT 1 FROM agent_instance_reservations ident_r "
            f"WHERE ident_r.agent_id = {agent_ref} AND ident_r.state = 'live'{scope})")


def live_binding_sql(agent: str, *, project: str | None = None) -> str:
    """EXISTS: the agent's live reservation has an open process binding for its current
    generation (optionally in this project). This is the identity half of "is this seat
    running"; presence policy (status, last_seen, lifecycle) belongs to the host.
    agent and project are column references or %s.
    """
    agent_ref = _sql_reference(agent, "agent")
    scope = ""
    if project is not None:
        scope = f" AND ident_r.project_path = {_sql_reference(project, 'project')}"
    return ("EXISTS (SELECT 1 FROM agent_process_bindings ident_b "
            "JOIN agent_instance_reservations ident_r USING (reservation_id) "
            f"WHERE ident_r.agent_id = {agent_ref} AND ident_r.state = 'live'{scope} "
            f"AND {open_binding_sql('ident_b', 'ident_r')})")


def get_launch_boundary(conn: Any, agent_id: str) -> datetime | None:
    """When this agent's current or most recent launch began, or None.

    created_at of the agent's newest reservation row; reserve_agent_instance rewrites it
    when a relaunch reuses the row. None means the agent has no reservation. A database
    error propagates: an unreadable boundary is not an absent one.
    """
    row = conn.execute(
        "SELECT created_at FROM agent_instance_reservations "
        "WHERE agent_id = %s ORDER BY reservation_id DESC LIMIT 1",
        (agent_id,),
    ).fetchone()
    boundary: datetime | None = row["created_at"] if row else None
    return boundary


def get_live_generation(conn: Any, agent_id: str) -> dict[str, Any] | None:
    """Read an agent's live generation on the caller's connection.

    Returns reservation_id, agent_id, project_path and generation_digest, never
    the lease token. Pending, abandoned, closed and absent reservations return
    None. Ambiguous live rows refuse rather than selecting an arbitrary identity.
    Database failures propagate; unavailable is not the same as absent.

    This is a read snapshot, not a generation lock or MCP admission. A caller
    needing a write lock uses lock_generation or lock_receipt_generation.
    """
    log(f"live generation read requested agent_id={agent_id}", "verbose",
        target=_LOG_TARGET)
    try:
        if not isinstance(agent_id, str) or not agent_id.strip():
            raise BindingRefused("missing_agent_id")
        rows = conn.execute(
            f"""SELECT reservation_id, agent_id, project_path,
                      {generation_digest_sql()} AS generation_digest
               FROM agent_instance_reservations
               WHERE agent_id = %s AND state = 'live'""",
            (agent_id,),
        ).fetchall()
        if len(rows) > 1:
            raise BindingRefused("ambiguous_live_generation")
    except Exception as exc:
        log(f"live generation read failed agent_id={agent_id} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"live generation read completed agent_id={agent_id} found={bool(rows)}",
        "verbose", target=_LOG_TARGET)
    return dict(rows[0]) if rows else None


class ActivationRefused(ValueError):
    """A reservation cannot enroll without changing its generation.
    """


def canonical_project_path(project_path: str) -> str:
    """Canonical project_path: real path with no trailing slash.

    Empty stays empty and the literal "desktop" is returned unchanged;
    a bare "/" canonicalizes to "".
    """
    if not project_path or project_path == "desktop":
        return project_path or ""
    return real_path(project_path).rstrip("/")


def lock_generation(conn: Any, agent_id: str, lease_token: str, project_path: str) -> dict[str, Any]:
    """Lock and return the exact reservation generation, or refuse.

    The row is locked FOR UPDATE on the caller's connection. A missing row or a
    different project refuses generation_mismatch; a closed or abandoned row
    refuses inactive_generation; an expired pending lease refuses
    expired_generation.
    """
    row: dict[str, Any] | None = conn.execute(
        """SELECT reservation_id, agent_id, project_path, state,
                  (lease_expires_at IS NULL OR lease_expires_at > clock_timestamp()) AS unexpired
           FROM agent_instance_reservations
           WHERE agent_id = %s AND lease_token = %s FOR UPDATE""",
        (agent_id, lease_token),
    ).fetchone()
    if not row or row["project_path"] != project_path:
        raise ActivationRefused("generation_mismatch")
    if row["state"] not in ("pending", "live"):
        raise ActivationRefused("inactive_generation")
    if row["state"] == "pending" and not row["unexpired"]:
        raise ActivationRefused("expired_generation")
    return row


class ReceiptGenerationRefused(ValueError):
    """A provider receipt does not belong to an active, matching launch generation."""


def lock_receipt_generation(conn: Any, *, lease_token: str, agent_id: str, project_path: str,
                            model_provider_prefix: str) -> dict[str, Any]:
    """Lock the exact active launch generation a provider receipt claims, or refuse.

    The reservation is locked FOR UPDATE on the caller's connection so the caller's
    receipt write commits in the same transaction. Exactly one pending-unexpired or
    live row must carry lease_token; its agent, canonical project and model_provider
    prefix must match the receipt. Returns reservation_id and the SHA-256
    generation_digest of the lease token; the token itself is never selected or returned.
    """
    if not isinstance(lease_token, str) or not lease_token.strip():
        raise ReceiptGenerationRefused("launch_token is required")
    conn.execute("SET LOCAL lock_timeout = '10s'")
    rows = conn.execute(
        """SELECT reservation_id, agent_id, project_path, model_provider
           FROM agent_instance_reservations
           WHERE lease_token = %s AND state IN ('pending', 'live')
             AND (state = 'live' OR lease_expires_at IS NULL OR lease_expires_at > NOW())
           FOR UPDATE""",
        (lease_token,),
    ).fetchall()
    if len(rows) != 1:
        raise ReceiptGenerationRefused("inactive or ambiguous launch generation")
    seat = rows[0]
    if (seat["agent_id"] != agent_id
            or canonical_project_path(seat["project_path"]) != canonical_project_path(project_path)):
        raise ReceiptGenerationRefused("receipt identity does not match launch generation")
    if not (seat["model_provider"] or "").startswith(model_provider_prefix):
        raise ReceiptGenerationRefused("receipt provider does not match launch generation")
    return {"reservation_id": seat["reservation_id"],
            "generation_digest": hashlib.sha256(lease_token.encode("utf-8")).hexdigest()}
