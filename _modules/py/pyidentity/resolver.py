"""Synapse-owned exact-generation process association for MCP clients.

Owns verification, refusals, attachment, and notification.
"""
from __future__ import annotations

import hashlib
import hmac
import os
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any, Protocol

from pylogger import declare_target, log
from pyprocess import (
    ProcessIdentity,
    ProcessLink,
    inspect_process,
    inspect_process_link,
    inspect_stdio_client,
)

from .errors import BindingRefused, refusal_words

declare_target("ident.binding")
_LOG_TARGET = "ident.binding"


class VerifiedBindingEffect(Protocol):
    """Host policy applied after admission checks on the locked generation."""

    def __call__(self, conn: Any, *, agent_id: str, persona: str | None, role: str,
                 reservation_id: int, binding_id: int, generation: str) -> None: ...


@contextmanager
def _use_conn_or_tx(conn: Any | None, atomic_write: Any | None) -> Iterator[Any]:
    """Use the caller's connection, else its atomic_write, else the configured identity host."""
    if conn is not None:
        yield conn
        return
    if atomic_write is None:
        from .runtime import configured_atomic_write, is_initialized

        if not is_initialized():
            raise ValueError("Host database connection or atomic_write context manager required")
        atomic_write = configured_atomic_write()
    with atomic_write() as c:
        yield c


def _digest(token: str) -> str:
    """Compute sha256 hex digest of a token.
    """
    return hashlib.sha256(token.encode()).hexdigest()


def _failure_detail(exc: Exception) -> str:
    """A refusal's fixed reason, otherwise only the exception class.

    Driver errors (psycopg, the secrets backend) can carry a DSN or token in
    their message, so only this module's own BindingRefused reason is logged.
    """
    return (
        f"reason={exc}"
        if isinstance(exc, BindingRefused)
        else f"error_type={type(exc).__name__}"
    )


def _notify_binding_closed(conn: Any, binding_id: int, *, agent_id: str | None = None) -> None:
    """Push revocation to a live connection via PostgreSQL NOTIFY.

    agent_id names the agent whose binding closed, for the log lines.
    """
    log(
        f"Revoking the agent's live connections (agent_id={agent_id}, binding_id={binding_id})",
        "info",
        target=_LOG_TARGET,
    )
    conn.execute(
        "SELECT pg_notify('process_binding_events', %s)", (str(binding_id),)
    )
    log(
        f"Revocation notice queued, delivered on commit (agent_id={agent_id}, binding_id={binding_id})",
        "success",
        target=_LOG_TARGET,
    )


def binding_is_open(
    binding_id: int,
    *,
    conn: Any | None = None,
    atomic_write: Any | None = None,
) -> bool:
    """Read-only: True when this exact binding has not been closed.
    """
    with _use_conn_or_tx(conn, atomic_write) as active_conn:
        row = active_conn.execute(
            "SELECT closed_at FROM agent_process_bindings WHERE binding_id=%s",
            (binding_id,),
        ).fetchone()
    return row is not None and row["closed_at"] is None


def close_open_binding_for_reservation(
    reservation_id: int,
    *,
    conn: Any | None = None,
    atomic_write: Any | None = None,
) -> None:
    """Close and notify any still-open binding when its reservation closes.
    """
    agent_id = None
    log(
        f"Closing the binding of a closed reservation (reservation_id={reservation_id})",
        "info",
        target=_LOG_TARGET,
    )
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            row = active_conn.execute(
                """SELECT binding_id FROM agent_process_bindings
                   WHERE reservation_id=%s AND closed_at IS NULL FOR UPDATE""",
                (reservation_id,),
            ).fetchone()
            if row is None:
                log(
                    f"Reservation binding closure skipped reservation_id={reservation_id} "
                    "reason=no_open_binding",
                    "debug",
                    target=_LOG_TARGET,
                )
                return
            closed = active_conn.execute(
                """UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=%s
                   RETURNING (SELECT r.agent_id FROM agent_instance_reservations r
                              WHERE r.reservation_id=agent_process_bindings.reservation_id) AS agent_id""",
                (row["binding_id"],),
            ).fetchone()
            agent_id = closed.get("agent_id") if closed else None
            _notify_binding_closed(active_conn, row["binding_id"], agent_id=agent_id)
    except Exception as exc:
        log(
            f"Reservation binding closure failed (agent_id={agent_id}, "
            f"reservation_id={reservation_id}, {_failure_detail(exc)})",
            "error",
            target=_LOG_TARGET,
        )
        raise
    log(
        f"Agent binding closed with its reservation (agent_id={agent_id}, "
        f"binding_id={row['binding_id']}, reservation_id={reservation_id})",
        "success",
        target=_LOG_TARGET,
    )


def _owned(process: ProcessIdentity | ProcessLink) -> None:
    """Verify process ownership matches current OS real and effective UIDs.
    """
    if (process.real_uid, process.effective_uid) != (os.getuid(), os.geteuid()):
        raise BindingRefused("process_owner_mismatch")


def _unchanged(process: ProcessIdentity | ProcessLink) -> None:
    """Recheck process identity to prevent race conditions during inspection.
    """
    inspected = (
        inspect_process(process.pid)
        if isinstance(process, ProcessIdentity)
        else inspect_process_link(process.pid)
    )
    if inspected != process:
        raise BindingRefused("process_changed")


def _find(
    conn: Any, chain: tuple[ProcessIdentity | ProcessLink, ...]
) -> dict[str, Any] | None:
    """Find and validate recorded binding matching process chain.
    """
    candidates = conn.execute(
        """SELECT b.*, r.agent_id, r.project_path, r.lease_token, r.state,
                  a.role, a.lifecycle, a.persona, a.model_provider
           FROM agent_process_bindings b
           JOIN agent_instance_reservations r USING (reservation_id)
           LEFT JOIN agents a ON a.agent_id=r.agent_id
           WHERE b.closed_at IS NULL AND b.pid = ANY(%s)
           FOR UPDATE OF b,r""",
        ([process.pid for process in chain],),
    ).fetchall()
    if len(candidates) > 1:
        raise BindingRefused("ambiguous_process_binding")
    if not candidates:
        return None
    row = candidates[0]
    link = next(item for item in chain if item.pid == row["pid"])
    process = (
        inspect_process(link.pid)
        if isinstance(link, ProcessIdentity)
        else inspect_process_link(link.pid)
    )
    context = (
        process
        if isinstance(process, ProcessIdentity)
        else inspect_process(os.getpid())
    )
    for field in ("pid", "start_ticks", "ppid", "real_uid", "effective_uid"):
        if getattr(link, field) != getattr(process, field):
            raise BindingRefused("process_ancestry_changed")
    _owned(process)
    for field in (
        "boot_id",
        "pid_namespace",
        "pid",
        "start_ticks",
        "ppid",
        "real_uid",
        "effective_uid",
    ):
        evidence = context if field in ("boot_id", "pid_namespace") else process
        if row[field] != getattr(evidence, field):
            raise BindingRefused("process_binding_mismatch")
    parent = inspect_process_link(process.ppid)
    _owned(parent)
    if parent.start_ticks != row["parent_start_ticks"]:
        raise BindingRefused("parent_generation_mismatch")
    if (
        row["state"] != "live"
        or not row["role"]
        or not hmac.compare_digest(
            _digest(row["lease_token"]), row["generation_digest"]
        )
    ):
        raise BindingRefused("reservation_generation_refused")
    _unchanged(process)
    return row


def _recorded_parent_binding(
    conn: Any, requester: ProcessIdentity | None = None
) -> dict[str, Any] | None:
    """Match actual parent PID links against already-recorded launch hosts.
    """
    current = requester if requester is not None else inspect_process(os.getpid())
    recorded = conn.execute(
        """SELECT pid FROM agent_process_bindings
           WHERE closed_at IS NULL AND boot_id=%s AND pid_namespace=%s
             AND effective_uid=%s""",
        (current.boot_id, current.pid_namespace, current.effective_uid),
    ).fetchall()
    pids = {row["pid"] for row in recorded}
    if not pids:
        return None
    chain: list[ProcessIdentity | ProcessLink] = [current]
    for _ in range(64):
        if current.pid in pids:
            row = _find(conn, tuple(chain))
            for process in chain:
                _unchanged(process)
            return row
        if current.ppid <= 1:
            return None
        parent = inspect_process_link(current.ppid)
        if (parent.real_uid, parent.effective_uid) != (os.getuid(), os.geteuid()):
            return None
        if parent.pid in {process.pid for process in chain}:
            raise BindingRefused("recorded_host_parent_cycle")
        if parent.start_ticks > current.start_ticks:
            raise BindingRefused("recorded_host_parent_changed")
        _unchanged(current)
        chain.append(parent)
        current = parent
    raise BindingRefused("recorded_host_parent_depth")


def _attach(conn: Any, row: dict[str, Any], service_name: str) -> dict[str, Any]:
    """Attach current process as an MCP client for the given service.
    """
    agent_id = row.get("agent_id")
    if not isinstance(service_name, str) or not 1 <= len(service_name) <= 80:
        log(
            f"Server refused: its name is not valid (agent_id={agent_id}, "
            "reason=invalid_service_name)",
            "warning",
            target=_LOG_TARGET,
        )
        raise BindingRefused("invalid_service_name")
    log(
        f"Server attaching to agent (agent_id={agent_id}, server={service_name})",
        "info",
        target=_LOG_TARGET,
    )
    process = inspect_process(os.getpid())
    _owned(process)
    previous = conn.execute(
        """SELECT binding_id FROM agent_mcp_processes
           WHERE boot_id=%s AND pid_namespace=%s AND pid=%s AND start_ticks=%s FOR UPDATE""",
        (process.boot_id, process.pid_namespace, process.pid, process.start_ticks),
    ).fetchone()
    if previous and previous["binding_id"] != row["binding_id"]:
        log(
            f"Server refused: this process is already attached to a different agent "
            f"(agent_id={agent_id}, server={service_name}, "
            f"reason=service_already_bound, binding_id={previous['binding_id']})",
            "warning",
            target=_LOG_TARGET,
        )
        raise BindingRefused("service_already_bound")
    conn.execute(
        """INSERT INTO agent_mcp_processes
           (binding_id,boot_id,pid_namespace,pid,start_ticks,ppid,real_uid,effective_uid,service_name)
           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
           ON CONFLICT (boot_id,pid_namespace,pid,start_ticks)
           DO UPDATE SET detached_at=NULL, service_name=EXCLUDED.service_name""",
        (
            row["binding_id"],
            process.boot_id,
            process.pid_namespace,
            process.pid,
            process.start_ticks,
            process.ppid,
            process.real_uid,
            process.effective_uid,
            service_name,
        ),
    )
    _record_release_version(conn, process, service_name, agent_id)
    _unchanged(process)
    public = {
        key: value
        for key, value in row.items()
        if key not in ("lease_token", "generation_digest", "persona", "model_provider")
    }
    public["generation"] = row["generation_digest"]
    if "reservation_id" in row:
        public["reservation_id"] = row["reservation_id"]
    public["mcp_processes"] = conn.execute(
        """SELECT pid,start_ticks,ppid,real_uid,effective_uid,service_name,detached_at
           FROM agent_mcp_processes WHERE binding_id=%s ORDER BY attached_at,pid""",
        (row["binding_id"],),
    ).fetchall()
    from . import runtime

    log(
        f"Server attached: agent={agent_id} server={service_name} "
        f"release={runtime.release_version() or 'not reported'} "
        f"(binding_id={row['binding_id']}, pid={process.pid})",
        "success",
        target=_LOG_TARGET,
    )
    return public


def _record_release_version(conn: Any, process: ProcessIdentity, service_name: str,
                            agent_id: str | None = None) -> None:
    """Write the release this process loaded at startup onto its attachment row.

    The service names it once in init_identity(release_version=...). Attachment never fails
    for it: a service that named none records nothing, and a database without the column
    (migrations/20261113_mcp_process_release_version.sql not applied) logs the migration
    and leaves the row as it is.
    """
    from . import runtime

    version = runtime.release_version()
    if not version:
        return
    available = conn.execute(
        """SELECT 1 FROM information_schema.columns
           WHERE table_schema = current_schema()
             AND table_name = 'agent_mcp_processes'
             AND column_name = 'release_version'""",
    ).fetchone() is not None
    if not available:
        log("agent_mcp_processes.release_version is absent; run "
            "migrations/20261113_mcp_process_release_version.sql; release not recorded "
            f"(agent_id={agent_id}, server={service_name})", "warning", target=_LOG_TARGET)
        return
    conn.execute(
        """UPDATE agent_mcp_processes SET release_version=%s
           WHERE boot_id=%s AND pid_namespace=%s AND pid=%s AND start_ticks=%s""",
        (version, process.boot_id, process.pid_namespace, process.pid, process.start_ticks),
    )
    log(f"Server release recorded (agent_id={agent_id}, server={service_name}, "
        f"release={version}, pid={process.pid})", "info", target=_LOG_TARGET)


def resolve_current_process(
    service_name: str = "connexon",
    *,
    internal_credential: bool = False,
    parent_transport: bool = True,
    conn: Any | None = None,
    atomic_write: Any | None = None,
) -> dict[str, Any]:
    """Adopt the recorded Connexon host; other services retain stdio attribution."""
    binding_id = None
    agent_id = None
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            active_conn.execute("SET LOCAL lock_timeout = '10s'")
            if service_name == "connexon":
                row = _recorded_parent_binding(active_conn)
                chain: tuple[ProcessIdentity | ProcessLink, ...] = ()
            else:
                client = inspect_stdio_client(parent_transport=parent_transport)
                chain = client.chain
                row = _find(active_conn, chain)
            if row is None:
                raise BindingRefused("no_recorded_process_binding")
            binding_id = row["binding_id"]
            agent_id = row.get("agent_id")
            result = _attach(active_conn, row, service_name)
            if internal_credential:
                result["lease_token"] = row["lease_token"]
            for process in chain:
                _unchanged(process)
    except Exception as exc:
        # A refusal is an expected answer (the launch race retries it); anything else is a fault.
        log(
            f"Server refused: {refusal_words(exc)} (server={service_name}, "
            f"agent_id={agent_id or 'none resolved'}, binding_id={binding_id}, "
            f"service_pid={os.getpid()}, {_failure_detail(exc)})",
            "warning" if isinstance(exc, BindingRefused) else "error",
            target=_LOG_TARGET,
        )
        raise
    log(
        f"Server attachment committed (agent_id={agent_id}, server={service_name}, "
        f"binding_id={result['binding_id']}, service_pid={os.getpid()})",
        "success",
        target=_LOG_TARGET,
    )
    return result


def _lock_verified_binding(conn: Any, verified: dict[str, Any]) -> dict[str, Any]:
    """Lock the already-resolved generation before applying host policy."""
    row = conn.execute(
        """SELECT b.binding_id, b.reservation_id, b.generation_digest,
                  r.agent_id, r.state, r.lease_token
           FROM agent_process_bindings b
           JOIN agent_instance_reservations r USING (reservation_id)
           WHERE b.binding_id=%s AND b.closed_at IS NULL
           FOR UPDATE OF b,r""",
        (verified["binding_id"],),
    ).fetchone()
    if (not row or row["state"] != "live"
            or row["reservation_id"] != verified["reservation_id"]
            or row["agent_id"] != verified["agent_id"]
            or not hmac.compare_digest(row["generation_digest"], verified["generation"])
            or not hmac.compare_digest(row["generation_digest"], _digest(row["lease_token"]))):
        raise BindingRefused("reservation_generation_refused")
    agent = conn.execute(
        "SELECT role, persona FROM agents WHERE agent_id=%s FOR SHARE", (row["agent_id"],),
    ).fetchone()
    if not agent or not agent["role"]:
        raise BindingRefused("reservation_generation_refused")
    return {
        "agent_id": row["agent_id"], "persona": agent["persona"], "role": agent["role"],
        "reservation_id": row["reservation_id"], "binding_id": row["binding_id"],
        "generation": row["generation_digest"],
    }


def detach_current_process(
    *,
    conn: Any | None = None,
    atomic_write: Any | None = None,
) -> None:
    """Detach this actual MCP process; a live host retains its reservation.
    """
    process = inspect_process(os.getpid())
    _owned(process)
    agent_id = None
    server = None
    log(
        f"Server detaching from its agent (service_pid={process.pid}, "
        f"service_start_ticks={process.start_ticks})",
        "info",
        target=_LOG_TARGET,
    )
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            cursor = active_conn.execute(
                """UPDATE agent_mcp_processes SET detached_at=clock_timestamp()
                   WHERE boot_id=%s AND pid_namespace=%s AND pid=%s AND start_ticks=%s
                   RETURNING service_name,
                       (SELECT r.agent_id FROM agent_process_bindings b
                        JOIN agent_instance_reservations r USING (reservation_id)
                        WHERE b.binding_id=agent_mcp_processes.binding_id) AS agent_id""",
                (
                    process.boot_id,
                    process.pid_namespace,
                    process.pid,
                    process.start_ticks,
                ),
            )
            detached = cursor.fetchone() if cursor.rowcount else None
            if detached:
                agent_id = detached.get("agent_id")
                server = detached.get("service_name")
    except Exception as exc:
        log(
            f"Server detach failed (agent_id={agent_id}, server={server}, "
            f"service_pid={process.pid}, service_start_ticks={process.start_ticks}, "
            f"{_failure_detail(exc)})",
            "error",
            target=_LOG_TARGET,
        )
        raise
    if cursor.rowcount:
        log(
            f"Server detached (agent_id={agent_id}, server={server}, "
            f"service_pid={process.pid}, service_start_ticks={process.start_ticks}, "
            f"rows={cursor.rowcount})",
            "success",
            target=_LOG_TARGET,
        )
    else:
        log(
            f"Server detach found no attachment row, nothing was changed "
            f"(service_pid={process.pid}, service_start_ticks={process.start_ticks}, "
            "reason=no_attachment_row)",
            "warning",
            target=_LOG_TARGET,
        )
