"""Exact-generation release of bindings whose recorded host is dead.

The module releases the exact reservation generation and records the agent's presence
departure itself (release_agent_instance, presence.mark_agent_offline), on the one
connection the closure holds, so release, presence and binding closure commit or roll
back together. The closure needs no host effects.

The log target is ident.binding, and every event line names the agent.
"""
from __future__ import annotations

import hmac
import os
from typing import Any

from pylogger import log
from pyprocess import ProcessNotRunning, inspect_process

from . import runtime
from .presence import mark_agent_offline
from .reservations import release_agent_instance
from .resolver import (
    _LOG_TARGET,
    _digest,
    _failure_detail,
    _notify_binding_closed,
    _use_conn_or_tx,
)


def _host_alive(row: dict[str, Any]) -> bool:
    try:
        actual = inspect_process(row["pid"])
    except ProcessNotRunning:
        return False
    return (actual.boot_id, actual.pid_namespace, actual.pid, actual.start_ticks) == (
        row["boot_id"], row["pid_namespace"], row["pid"], row["start_ticks"])


def close_binding_if_host_dead(binding_id: int, *,
                               conn: Any | None = None,
                               atomic_write: Any | None = None) -> bool:
    """Release only a confirmed-dead host's exact generation; True when released.

    A live host, a foreign owner or an already-closed binding returns False. A dead
    host whose binding no longer matches its reservation's generation is closed
    without touching that reservation or presence, and returns False. Inspection
    errors other than ProcessNotRunning propagate: unknown evidence is not death.
    """
    log(f"Binding closure evaluated binding_id={binding_id}", "debug", target=_LOG_TARGET)
    stale_generation_closed = False
    agent_id = None
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            row = active_conn.execute(
                """SELECT b.*,r.agent_id,r.lease_token,r.state FROM agent_process_bindings b
                   JOIN agent_instance_reservations r USING (reservation_id)
                   WHERE binding_id=%s AND b.closed_at IS NULL FOR UPDATE OF b,r""",
                (binding_id,),
            ).fetchone()
            if not row:
                log(f"Binding closure skipped binding_id={binding_id} reason=not_open",
                    "debug", target=_LOG_TARGET)
                return False
            agent_id = row["agent_id"]
            if row["effective_uid"] != os.geteuid():
                log(f"Binding closure skipped agent_id={agent_id} binding_id={binding_id} "
                    "reason=foreign_owner", "debug", target=_LOG_TARGET)
                return False
            if _host_alive(row):
                log(f"Binding closure skipped agent_id={agent_id} binding_id={binding_id} "
                    "reason=host_alive", "debug", target=_LOG_TARGET)
                return False
            if not hmac.compare_digest(_digest(row["lease_token"]), row["generation_digest"]):
                # A retired association cannot hold the host slot indefinitely or
                # alter the replacement generation's lease/presence.
                active_conn.execute(
                    "UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=%s",
                    (binding_id,))
                _notify_binding_closed(active_conn, binding_id, agent_id=agent_id)
                # Recorded below, once this transaction has committed.
                stale_generation_closed = True
            else:
                log(f"Agent process is gone, closing its binding (agent_id={agent_id}, "
                    f"binding_id={binding_id}, host_pid={row['pid']}, "
                    f"host_start_ticks={row['start_ticks']}, reservation_state={row['state']}, "
                    "reason=host_dead)", "info", target=_LOG_TARGET)
                if row["state"] in ("pending", "live") and release_agent_instance(
                        row["agent_id"], row["lease_token"],
                        default_outcome="disconnected", conn=active_conn) is None:
                    log(f"Binding closure deferred (agent_id={agent_id}, binding_id={binding_id}, "
                        "reason=reservation_release_refused)", "warning", target=_LOG_TARGET)
                    return False
                mark_agent_offline(active_conn, row["agent_id"])
                active_conn.execute(
                    "UPDATE agent_mcp_processes SET detached_at=COALESCE(detached_at,clock_timestamp()) WHERE binding_id=%s",
                    (binding_id,),
                )
                active_conn.execute(
                    "UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=%s",
                    (binding_id,))
                _notify_binding_closed(active_conn, binding_id, agent_id=agent_id)
    except Exception as exc:
        log(f"Binding closure failed (agent_id={agent_id}, binding_id={binding_id}, "
            f"{_failure_detail(exc)})", "error", target=_LOG_TARGET)
        raise
    if stale_generation_closed:
        log(f"Stale binding generation closed (agent_id={agent_id}, binding_id={binding_id}, "
            "reason=generation_digest_mismatch)", "warning", target=_LOG_TARGET)
        return False
    log(f"Agent binding closed after its process died (agent_id={agent_id}, "
        f"binding_id={binding_id}, host_pid={row['pid']}, "
        f"host_start_ticks={row['start_ticks']})", "success", target=_LOG_TARGET)
    return True


def sweep_dead_process_bindings(*, atomic_write: Any | None = None) -> int:
    """Close every dead-host binding this account owns, one transaction per binding.

    Takes atomic_write, not a connection, so one binding's failure cannot roll back
    another's closure. Unknown OS evidence or an unavailable database defers that
    binding and preserves its ownership. Returns the number released.
    """
    if atomic_write is None:
        atomic_write = runtime.configured_atomic_write()
    with atomic_write() as conn:
        rows = conn.execute(
            """SELECT b.binding_id, r.agent_id FROM agent_process_bindings b
               JOIN agent_instance_reservations r USING (reservation_id)
               WHERE b.closed_at IS NULL AND b.effective_uid=%s ORDER BY b.binding_id""",
            (os.geteuid(),),
        ).fetchall()
    closed_agents: list[str] = []
    deferred_agents: list[str] = []
    for row in rows:
        try:
            if close_binding_if_host_dead(row["binding_id"], atomic_write=atomic_write):
                closed_agents.append(row["agent_id"])
        except Exception as exc:  # noqa: BLE001 - one binding's failure defers only that binding
            # Unknown OS evidence or an unavailable database preserves ownership.
            deferred_agents.append(row["agent_id"])
            log(f"Binding closure deferred (agent_id={row['agent_id']}, "
                f"binding_id={row['binding_id']}, error_type={type(exc).__name__})",
                "warning", target=_LOG_TARGET)
    checked = ", ".join(sorted(row["agent_id"] for row in rows)) or "none"
    if closed_agents or deferred_agents:
        log(f"Dead-host sweep found a change (bindings={len(rows)}, "
            f"closed={len(closed_agents)} [{', '.join(closed_agents)}], "
            f"deferred={len(deferred_agents)} [{', '.join(deferred_agents)}])",
            "info", target=_LOG_TARGET)
    else:
        log(f"Dead-host sweep found every host alive (bindings={len(rows)}, agents: {checked})",
            "debug", target=_LOG_TARGET)
    return len(closed_agents)
