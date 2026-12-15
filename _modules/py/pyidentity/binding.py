"""Managed-host binding, launch inspection and recorded service lookup.

Every database operation runs on one connection: the caller's `conn`, or the single
transaction opened by the caller's `atomic_write`. Nested helpers receive that same
connection explicitly, so no operation opens a second transaction.

The log target is ident.binding.
"""
from __future__ import annotations

import hmac
import os
from typing import Any

from pylogger import log
from pyprocess import (
    ProcessIdentity,
    inspect_process,
    inspect_process_link,
    inspect_stdio_client,
    run_command,
)

from .errors import BindingRefused
from .generation import canonical_project_path, lock_generation
from .resolver import (
    _LOG_TARGET,
    _digest,
    _owned,
    _recorded_parent_binding,
    _unchanged,
    _use_conn_or_tx,
)

_COMMAND_ENV = {"PATH": os.defpath, "LC_ALL": "C"}
_HOST_FIELDS = ("boot_id", "pid_namespace", "pid", "start_ticks", "ppid",
                "real_uid", "effective_uid")


def _lock_host(conn: Any, process: ProcessIdentity) -> None:
    """Serialize binding of one host instance."""
    key = f"{process.boot_id}:{process.pid_namespace}:{process.pid}:{process.start_ticks}"
    conn.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (key,))


def _store(conn: Any, reservation: dict[str, Any], host: ProcessIdentity,
           origin: str) -> dict[str, Any]:
    """Insert the verified host binding row."""
    _owned(host)
    _unchanged(host)
    parent = inspect_process_link(host.ppid)
    _owned(parent)
    creator = inspect_process(os.getpid())
    row: dict[str, Any] = conn.execute(
        """INSERT INTO agent_process_bindings
           (reservation_id,generation_digest,boot_id,pid_namespace,pid,start_ticks,ppid,
            parent_start_ticks,real_uid,effective_uid,creator_pid,creator_start_ticks,origin)
           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *""",
        (reservation["reservation_id"], _digest(reservation["lease_token"]),
         host.boot_id, host.pid_namespace, host.pid, host.start_ticks, host.ppid,
         parent.start_ticks, host.real_uid, host.effective_uid,
         creator.pid, creator.start_ticks, origin),
    ).fetchone()
    _unchanged(host)
    _unchanged(parent)
    return row


def _bind_managed_host(conn: Any, host: ProcessIdentity, agent_id: str, lease_token: str,
                       project_path: str) -> int:
    """Bind an OS-verified launch host under the exact internal lease, on `conn`.

    The bind joins the caller's transaction by taking its connection; it opens no
    nested atomic_write.
    """
    _owned(host)
    project_path = canonical_project_path(project_path)
    log("Managed process association requested", "info", target=_LOG_TARGET)
    try:
        conn.execute("SET LOCAL lock_timeout = '10s'")
        _lock_host(conn, host)
        generation = lock_generation(conn, agent_id, lease_token, project_path)
        existing = conn.execute(
            """SELECT * FROM agent_process_bindings
               WHERE reservation_id=%s AND closed_at IS NULL FOR UPDATE""",
            (generation["reservation_id"],),
        ).fetchone()
        if existing:
            if (any(existing[field] != getattr(host, field) for field in _HOST_FIELDS)
                    or not hmac.compare_digest(existing["generation_digest"], _digest(lease_token))):
                raise BindingRefused("generation_already_bound")
            parent = inspect_process_link(host.ppid)
            _owned(parent)
            if parent.start_ticks != existing["parent_start_ticks"]:
                raise BindingRefused("parent_generation_mismatch")
            _unchanged(host)
            binding_id: int = existing["binding_id"]
            return binding_id
        reservation = {**generation, "lease_token": lease_token}
        row = _store(conn, reservation, host, "managed")
    except Exception as exc:
        log(f"Managed process association refused error_type={type(exc).__name__}",
            "error", target=_LOG_TARGET)
        raise
    log(f"Managed process association recorded binding_id={row['binding_id']}",
        "info", target=_LOG_TARGET)
    recorded: int = row["binding_id"]
    return recorded


def bind_managed_host(host: ProcessIdentity, agent_id: str, lease_token: str, project_path: str,
                      *, conn: Any | None = None, atomic_write: Any | None = None) -> int:
    """Bind a verified host to its exact reservation generation; returns binding_id.

    Repeat binds of the same host and generation return the existing binding_id.
    Raises BindingRefused (generation_already_bound, parent_generation_mismatch,
    process_owner_mismatch, process_changed) or ActivationRefused for a generation
    that is missing, inactive or expired.
    """
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        return _bind_managed_host(active_conn, host, agent_id, lease_token, project_path)


def inspect_launch_process(pid: int, agent_id: str, project_path: str, lease_token: str,
                           *, conn: Any | None = None,
                           atomic_write: Any | None = None) -> bool | None:
    """Verify a candidate against its recorded host, without binding or enrollment.

    Missing association is inconclusive (None), never proof that a running CLI died.
    The supplied identity and internal lease restrict an existing association.
    """
    process = inspect_process(pid)
    _owned(process)
    log(f"Launch binding inspection requested pid={pid}", "debug", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            active_conn.execute("SET LOCAL lock_timeout = '10s'")
            row = _recorded_parent_binding(active_conn, process)
            if row is None:
                matches = None
            else:
                matches = (
                    row["agent_id"] == agent_id
                    and row["project_path"] == canonical_project_path(project_path)
                    and hmac.compare_digest(row["generation_digest"], _digest(lease_token))
                )
            _unchanged(process)
    except Exception as exc:  # noqa: BLE001 - any failure is inconclusive evidence, never proof of death
        log(f"Launch binding inspection inconclusive pid={pid} error_type={type(exc).__name__}",
            "warning", target=_LOG_TARGET)
        return None
    log(f"Launch binding inspected pid={pid} matches={matches}", "debug", target=_LOG_TARGET)
    return matches


def _valid_generation(value: str) -> bool:
    return len(value) == 64 and all(char in "0123456789abcdef" for char in value)


def resolve_parent_service(service_name: str, *, expected_project: str | None = None,
                           expected_generation: str | None = None,
                           include_persona: bool = False, conn: Any | None = None,
                           atomic_write: Any | None = None) -> dict[str, Any]:
    """Look up the actual helper parent's recorded identity without enrollment.

    The parent is derived from the kernel, never a request PID. This read-only
    association check creates neither a launch binding nor an MCP attachment.
    persona is returned only when include_persona is true; the default response
    keeps the exact 11-key shape.
    """
    if not isinstance(service_name, str) or not 1 <= len(service_name) <= 80:
        raise BindingRefused("invalid_service_name")
    if expected_project is not None and (
            not isinstance(expected_project, str) or not expected_project.strip()):
        raise BindingRefused("invalid_expected_project")
    if expected_generation is not None and (
            not isinstance(expected_generation, str) or not _valid_generation(expected_generation)):
        raise BindingRefused("invalid_expected_generation")
    helper = inspect_process(os.getpid())
    service = inspect_process(helper.ppid)
    _owned(helper)
    _owned(service)
    log("Recorded service identity lookup requested", "info", target=_LOG_TARGET)
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            active_conn.execute("SET LOCAL lock_timeout = '10s'")
            client = inspect_stdio_client(parent_transport=True)
            if len(client.chain) < 2 or client.chain[0] != helper or client.chain[1] != service:
                raise BindingRefused("service_transport_changed")
            row = _recorded_parent_binding(active_conn, client.host)
            if row is None:
                raise BindingRefused("no_recorded_process_binding")
            if (expected_project is not None
                    and canonical_project_path(expected_project) != row["project_path"]):
                raise BindingRefused("project_binding_mismatch")
            if expected_generation is not None and not hmac.compare_digest(
                    expected_generation, row["generation_digest"]):
                raise BindingRefused("reservation_generation_mismatch")
            for process in client.chain:
                _unchanged(process)
            _unchanged(service)
            _unchanged(helper)
            result = {key: row[key] for key in (
                "binding_id", "reservation_id", "agent_id", "project_path",
                "role", "lifecycle", "state",
            )}
            if include_persona:
                result["persona"] = row["persona"]
            result.update(generation=row["generation_digest"], service_pid=service.pid,
                          service_start_ticks=service.start_ticks, service_name=service_name)
    except Exception as exc:
        reason = str(exc) if isinstance(exc, BindingRefused) else "inspection_or_storage_unavailable"
        log(f"Recorded service identity lookup refused error_type={type(exc).__name__} reason={reason}",
            "warning" if isinstance(exc, BindingRefused) else "error", target=_LOG_TARGET)
        raise
    resolved = (f"Recorded service identity resolved binding_id={result['binding_id']} "
                f"service_pid={service.pid}")
    if include_persona:
        resolved += f" persona={result['persona'] or 'none'}"
    log(resolved, "success", target=_LOG_TARGET)
    return result


def bind_managed_parent(agent_id: str, lease_token: str, project_path: str, *,
                        conn: Any | None = None, atomic_write: Any | None = None) -> int:
    """Controlled helper binds its actual parent using an internal lease."""
    return bind_managed_host(inspect_process(os.getppid()), agent_id, lease_token, project_path,
                             conn=conn, atomic_write=atomic_write)


def bind_managed_launch(agent_id: str, lease_token: str, project_path: str, *,
                        child_pid: int | None = None, conn: Any | None = None,
                        atomic_write: Any | None = None) -> int:
    """Internal launcher handoff; PID input alone grants no identity.

    Direct launches must be actual children of this helper's PowerShell parent.
    For terminal launches, the authority derives the pane PID from the reservation's
    exact tmux session. With atomic_write, the reservation read and the bind are two
    transactions with the tmux read between them.
    """
    controller = inspect_process(os.getppid())
    _owned(controller)
    project_path = canonical_project_path(project_path)
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        reservation = active_conn.execute(
            """SELECT tmux_session FROM agent_instance_reservations
               WHERE agent_id=%s AND lease_token=%s AND project_path=%s
                 AND state IN ('pending','live')""",
            (agent_id, lease_token, project_path),
        ).fetchone()
    if not reservation:
        raise BindingRefused("launch_control_generation_refused")
    if child_pid is None:
        result = run_command(
            ["tmux", "display-message", "-p", "-t", "=" + reservation["tmux_session"],
             "#{pane_pid}"],
            timeout_seconds=5, env=_COMMAND_ENV,
        )
        if result.returncode or not result.stdout.strip().isdecimal():
            raise BindingRefused("launch_pane_not_verified")
        host = inspect_process(int(result.stdout.strip()))
    else:
        host = inspect_process(child_pid)
        if host.ppid != controller.pid:
            raise BindingRefused("launch_child_not_owned_by_controller")
    _owned(host)
    _unchanged(controller)
    return bind_managed_host(host, agent_id, lease_token, project_path,
                             conn=conn, atomic_write=atomic_write)
