"""Managed tmux-seat adoption and parent-host bootstrap.

Adoption never allocates: it associates a verified stdio client with a reservation
the launcher already made live for that client's tmux session, or refuses.

Inventory reads use the canonical pyprocess readers; the log target is
ident.binding.
"""
from __future__ import annotations

import os
from collections.abc import Sequence
from itertools import pairwise
from time import monotonic, sleep
from typing import Any

from pylogger import log
from pyprocess import (
    ProcessIdentity,
    inspect_process,
    inspect_process_link,
    inspect_stdio_client,
    list_tmux_panes,
    process_tree_snapshot,
)

from .binding import _bind_managed_host
from .errors import BindingRefused, refusal_words
from .generation import lock_generation
from .resolver import (
    _LOG_TARGET,
    _attach,
    _failure_detail,
    _find,
    _owned,
    _recorded_parent_binding,
    _unchanged,
)

_INVENTORY_ENV = {"PATH": os.defpath, "LC_ALL": "C"}
_PROVIDERS = ("claude", "codex", "gemini", "grok")
_RETRY_WINDOW_SECONDS = 2.0
_RETRY_INTERVAL_SECONDS = 0.1


def _pane_sessions() -> dict[int, str] | None:
    """Map pane pid to session, None when tmux is proven absent; refuse otherwise."""
    inventory = list_tmux_panes(env=_INVENTORY_ENV, timeout_seconds=5)
    # A missing default socket proves no default-server pane exists.
    # Permission and other inspection failures are not absence.
    if inventory.state in ("server_not_running", "socket_missing"):
        return None
    if inventory.state == "malformed":
        raise BindingRefused("managed_process_inventory_invalid")
    if inventory.state != "listed":
        raise BindingRefused("managed_process_inventory_unavailable")
    panes: dict[int, str] = {}
    for pane in inventory.panes:
        if pane.pane_pid in panes:
            raise BindingRefused("ambiguous_managed_pane")
        panes[pane.pane_pid] = pane.session_name
    return panes


def _adopt_managed_tmux(conn: Any, chain: Sequence[ProcessIdentity]) -> dict[str, Any] | None:
    """Associate a verified tmux client with its existing managed reservation, on `conn`.

    Stdio attribution ends at the client, which can be below the pane shell.
    Inspect only the process-tree path connecting that verified client to a
    live pane; unrelated ancestor namespaces do not participate in identity.
    """
    panes = _pane_sessions()
    if not panes:
        return None
    tree = process_tree_snapshot(env=_INVENTORY_ENV, timeout_seconds=3)
    if tree.rows is None:
        log("Process inventory read failed, so a managed tmux seat cannot be verified "
            f"(exit={tree.returncode}, detail={tree.detail})",
            "warning", target=_LOG_TARGET)
        raise BindingRefused("managed_process_inventory_unavailable")
    host = chain[-1]
    path = [host.pid]
    matched = []
    for _ in range(64):
        if path[-1] in panes:
            matched.append(len(path) - 1)
        tree_row = tree.rows.get(path[-1])
        if tree_row is None:
            raise BindingRefused("managed_process_inventory_changed")
        parent = tree_row[0]
        if parent <= 0:
            break
        if parent in path:
            raise BindingRefused("managed_process_inventory_cycle")
        path.append(parent)
    else:
        raise BindingRefused("managed_process_inventory_depth")
    if not matched:
        return None
    sessions = [panes[path[index]] for index in matched]
    path = path[:matched[-1] + 1]

    # ps identifies a candidate path only. Re-read birth, parent and ownership
    # from the kernel before using a pane's reservation as identity evidence.
    links = [inspect_process_link(pid) for pid in path]
    for child, parent_link in pairwise(links):
        _owned(child)
        _owned(parent_link)
        if child.ppid != parent_link.pid or child.start_ticks < parent_link.start_ticks:
            raise BindingRefused("managed_process_inventory_changed")
    for link in links:
        _unchanged(link)
    _unchanged(host)
    reservations = conn.execute(
        """SELECT * FROM agent_instance_reservations
           WHERE tmux_session = ANY(%s) FOR UPDATE""", (sessions,),
    ).fetchall()
    if len(reservations) > 1:
        raise BindingRefused("ambiguous_managed_reservation")
    if not reservations:
        return None
    reservation = reservations[0]
    lock_generation(conn, reservation["agent_id"], reservation["lease_token"],
                    reservation["project_path"])
    if reservation["state"] != "live":
        raise BindingRefused("managed_enrollment_not_committed")
    _bind_managed_host(conn, host, reservation["agent_id"], reservation["lease_token"],
                       reservation["project_path"])
    row = _find(conn, tuple(chain))
    if row is None:
        raise BindingRefused("managed_binding_not_visible")
    return row


def bootstrap_parent_host(project_path: str, provider: str = "codex", *,
                          atomic_write: Any | None = None,
                          parent_transport: bool = True,
                          service_name: str = "bootstrap") -> dict[str, Any]:
    """Attach only after a launcher-recorded identity becomes visible.

    Takes atomic_write, not a connection: each attempt is its own transaction and the
    transaction is released before waiting, so the launcher's binding can commit.
    atomic_write defaults to the configured identity host. project_path is accepted
    for call compatibility and does not select identity.

    parent_transport says whose stdio carries the MCP transport when no recorded host is
    found by parent links. True reads this process's OS parent, for a server started
    through a launcher process that interposes its own pipes (PowerShell does). False
    reads this process's own stdio, for a server the client started directly.

    service_name is the name this process's attachment is recorded under. A server that
    adopts its own identity passes its own name, so the record says which server the
    process is from the moment it attaches.
    """
    del project_path
    if not isinstance(parent_transport, bool):
        raise TypeError("parent_transport must be boolean")
    if provider not in _PROVIDERS:
        raise BindingRefused("invalid_provider")
    if atomic_write is None:
        from .runtime import configured_atomic_write, is_initialized

        if not is_initialized():
            raise ValueError("Host database connection or atomic_write context manager required")
        atomic_write = configured_atomic_write()
    requester = inspect_process(os.getpid())
    _owned(requester)
    deadline = monotonic() + _RETRY_WINDOW_SECONDS
    log(f"Server looking for its agent (server={service_name}, "
        f"service_pid={requester.pid})", "info", target=_LOG_TARGET)
    try:
        while True:
            _unchanged(requester)
            result = None
            with atomic_write() as conn:
                conn.execute("SET LOCAL lock_timeout = '10s'")
                row = _recorded_parent_binding(conn, requester)
                if row is None:
                    # Existing CLI launches may still need their established tmux seat bound.
                    client = inspect_stdio_client(parent_transport=parent_transport)
                    row = _find(conn, client.chain)
                    if row is None:
                        row = _adopt_managed_tmux(conn, client.chain)
                    for process in client.chain:
                        _unchanged(process)
                if row is not None:
                    _unchanged(requester)
                    result = _attach(conn, row, service_name)
            if result is not None:
                break
            # Spawn precedes control bind. Release the transaction before waiting
            # so the launcher's binding can commit; verifier errors never retry.
            remaining = deadline - monotonic()
            if remaining <= 0:
                raise BindingRefused("no_launcher_recorded_identity")
            # The loop head makes one more attempt after this sleep; the
            # deadline check above then ends the window.
            sleep(min(_RETRY_INTERVAL_SECONDS, remaining))
    except Exception as exc:
        log(f"Server could not find its agent: {refusal_words(exc)} (server={service_name}, "
            f"service_pid={requester.pid}, {_failure_detail(exc)}, "
            f"error_type={type(exc).__name__})",
            "warning" if isinstance(exc, BindingRefused) else "error", target=_LOG_TARGET)
        raise
    # The attachment row is committed once the atomic_write context exits.
    log(f"Server found its agent (agent_id={result.get('agent_id')}, server={service_name}, "
        f"client={row.get('model_provider') or 'unknown'}, "
        f"binding_id={result['binding_id']}, service_pid={requester.pid})",
        "success", target=_LOG_TARGET)
    return result
