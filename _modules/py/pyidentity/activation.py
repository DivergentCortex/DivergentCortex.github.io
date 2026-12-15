"""Generation-bound enrollment shared by launcher and authenticated admission.

Registration and finalization commit in the enrollment's one transaction,
or roll back together.

The log target is ident.activation.
"""
from __future__ import annotations

from collections.abc import Iterable
from typing import Any

from pylogger import declare_target, log

from . import runtime
from .generation import ActivationRefused, canonical_project_path, lock_generation
from .registration import RegistrationEffects, register_agent_identity
from .reservations import finalize_agent_instance
from .resolver import _use_conn_or_tx

declare_target("ident.activation")
_LOG_TARGET = "ident.activation"


def activate_launch_identity(
    agent_id: str, lease_token: str, project_path: str,
    role: str | None = None, display_name: str | None = None,
    model_provider: str | None = None, tmux_session: str | None = None,
    lifecycle: str | None = None, *,
    effects: RegistrationEffects | None = None,
    running_version: str | None = None,
    diverged_count: int | None = None,
    conn: Any | None = None,
    atomic_write: Any | None = None,
    accepted_roles: Iterable[str] | None = None,
) -> dict[str, Any]:
    """Commit registration and activation together, or propagate for rollback.

    effects, the runtime markers and accepted_roles default to the configured host."""
    if not agent_id or not lease_token or not project_path:
        raise ActivationRefused("missing_identity")
    effects = runtime.host_effects(effects)
    running_version, diverged_count = runtime.runtime_markers(
        running_version, diverged_count, effects)
    project_path = canonical_project_path(project_path)
    log(f"Enrollment requested agent_id={agent_id}", "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            active_conn.execute("SET LOCAL lock_timeout = '10s'")
            generation = lock_generation(active_conn, agent_id, lease_token, project_path)
            registration = register_agent_identity(
                agent_id, project_path, model_provider=model_provider,
                display_name=display_name, role=role, tmux_session=tmux_session,
                lifecycle=lifecycle, effects=effects, running_version=running_version,
                diverged_count=diverged_count, conn=active_conn, accepted_roles=accepted_roles,
            )
            # Registration must not outlive the pending deadline while holding its lock.
            current = lock_generation(active_conn, agent_id, lease_token, project_path)
            if current["state"] == "pending":
                finalized = finalize_agent_instance(agent_id, lease_token, conn=active_conn)
                if not finalized:
                    raise ActivationRefused("finalization_refused")
            result = {
                "ok": True, "agent_id": agent_id, "project_path": project_path,
                "reservation_id": generation["reservation_id"], "state": "live",
                "registration": registration,
            }
    except Exception as exc:
        log(f"Enrollment failed agent_id={agent_id} error_type={type(exc).__name__}",
            "error", target=_LOG_TARGET)
        raise
    log(f"Enrollment committed agent_id={agent_id} reservation_id={result['reservation_id']}",
        "info", target=_LOG_TARGET)
    return result


def inspect_launch_activation(agent_id: str, lease_token: str, project_path: str, *,
                              conn: Any | None = None,
                              atomic_write: Any | None = None) -> dict[str, Any]:
    """Reconcile a lost response without changing registration or lease state."""
    if not agent_id or not lease_token or not project_path:
        raise ActivationRefused("missing_identity")
    project_path = canonical_project_path(project_path)
    log(f"Enrollment reconciliation requested agent_id={agent_id}", "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            active_conn.execute("SET LOCAL lock_timeout = '10s'")
            generation = lock_generation(active_conn, agent_id, lease_token, project_path)
            presence = active_conn.execute(
                "SELECT status, project_path FROM agents WHERE agent_id = %s", (agent_id,),
            ).fetchone()
            committed = bool(generation["state"] == "live" and presence
                             and presence["project_path"] == project_path
                             and presence["status"] in ("online", "idle"))
            result = {
                "ok": committed, "agent_id": agent_id, "project_path": project_path,
                "reservation_id": generation["reservation_id"], "state": generation["state"],
                "reason": None if committed else "not_committed",
            }
    except Exception as exc:
        log(f"Enrollment reconciliation failed agent_id={agent_id} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"Enrollment reconciliation completed agent_id={agent_id} committed={committed}",
        "info", target=_LOG_TARGET)
    return result
