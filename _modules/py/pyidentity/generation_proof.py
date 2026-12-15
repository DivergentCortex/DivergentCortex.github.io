"""Launch-generation evidence: a running provider CLI in its original tmux pane.

Only matches=True proves the exact generation. matches=None means the evidence was
unavailable or inconclusive, never that the CLI terminated; matches=False
carries a reason that the caller's policy may treat as absence.

Inventory reads use the canonical pyprocess readers. Binding inspection runs on the
caller's connection or atomic_write, so an allocator holding a transaction passes its own
connection. The log target is ident.generation.
"""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from pyconfig import get_env
from pylogger import declare_target, log
from pyprocess import list_tmux_panes, process_tree_snapshot, read_process_argv

from .binding import inspect_launch_process
from .errors import BindingRefused
from .resolver import _use_conn_or_tx

declare_target("ident.generation")
_LOG_TARGET = "ident.generation"

_PROVIDER_COMMANDS = frozenset({"claude", "codex", "agy", "gemini", "grok"})
_PYTHON_COMM_PREFIX = "python"
_RUNTIME_SCRIPT_SUFFIX = "runtime/agent.py"
_ENV_KEYS = ("PATH", "HOME", "USER", "LOGNAME", "TMUX", "TMUX_TMPDIR")
_INVENTORY_TIMEOUT_SECONDS = 3
_DESCENDANT_DEPTH = 8

Rows = Mapping[int, tuple[int, str]]


def _read_cmdline(pid: int) -> list[str]:
    log(f"Process command inspection requested pid={pid}", "debug", target=_LOG_TARGET)
    try:
        arguments = read_process_argv(pid)
    except OSError as exc:
        log(f"Process command inspection failed pid={pid} error_type={type(exc).__name__} "
            f"errno={exc.errno}", "warning", target=_LOG_TARGET)
        return []
    log(f"Process command inspection completed pid={pid}", "debug", target=_LOG_TARGET)
    return arguments


def _is_runtime_agent_process(pid: int, comm: str) -> bool:
    if not comm.startswith(_PYTHON_COMM_PREFIX):
        return False
    argv = _read_cmdline(pid)
    return any(arg.replace("\\", "/").endswith(_RUNTIME_SCRIPT_SUFFIX) for arg in argv[1:])


def _tmux_pane_snapshot(env: Mapping[str, str], tmux_session: str
                        ) -> dict[str, Any] | tuple[list[int], int] | None:
    """Return live pane roots and pane count, confirmed server absence, or None."""
    try:
        log(f"Tmux inventory requested session={tmux_session}", "debug", target=_LOG_TARGET)
        inventory = list_tmux_panes(env=env, timeout_seconds=_INVENTORY_TIMEOUT_SECONDS)
        if inventory.state == "server_not_running":
            log(f"Tmux server absent session={tmux_session}", "info", target=_LOG_TARGET)
            return {"matches": False, "reason": "tmux_server_not_running"}
        if inventory.state == "malformed":
            log(f"Tmux inventory malformed session={tmux_session} row={inventory.malformed_row}",
                "warning", target=_LOG_TARGET)
            return None
        if inventory.state != "listed":
            log(f"Tmux inventory failed session={tmux_session} exit={inventory.returncode} "
                f"detail={inventory.detail}", "warning", target=_LOG_TARGET)
            return None
        found = [pane.pane_pid for pane in inventory.panes
                 if pane.session_name == tmux_session and not pane.pane_dead]
        total = len(inventory.panes)
        log(f"Tmux inventory inspected session={tmux_session} panes={total} "
            f"matching_live_panes={len(found)}", "debug", target=_LOG_TARGET)
        return found, total
    except Exception as exc:
        log(f"Tmux inventory exception session={tmux_session} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise


def _resolve_live_pane(env: Mapping[str, str], tmux_session: str) -> dict[str, Any] | list[int]:
    """A terminal {"matches": ...} dict, or the one-element root pid list to proceed with.

    An absent server or an empty successful inventory means no session owns this
    launch. Failed or malformed inventory remains inconclusive. A missing session on a
    populated server gets one retry before its reservation clears.
    """
    roots: list[int] = []
    for _attempt in range(2):
        snapshot = _tmux_pane_snapshot(env, tmux_session)
        if isinstance(snapshot, dict):
            return snapshot
        if snapshot is None:
            return {"matches": None, "reason": "tmux_inventory_unavailable"}
        roots, total = snapshot
        if len(roots) == 1:
            return roots
        if total == 0:
            return {"matches": False, "reason": "tmux_server_empty_inventory"}
    return {"matches": False if not roots else None, "reason": "no_unique_live_pane"}


def _process_tree_snapshot(env: Mapping[str, str]) -> Rows | None:
    try:
        log("Process inventory requested", "debug", target=_LOG_TARGET)
        tree = process_tree_snapshot(env=env, timeout_seconds=_INVENTORY_TIMEOUT_SECONDS)
        if tree.rows is None:
            log(f"Process inventory failed exit={tree.returncode} detail={tree.detail}",
                "warning", target=_LOG_TARGET)
            return None
        log(f"Process inventory inspected processes={len(tree.rows)}", "debug", target=_LOG_TARGET)
        return tree.rows
    except Exception as exc:
        log(f"Process inventory exception error_type={type(exc).__name__}",
            "error", target=_LOG_TARGET)
        raise


def _collect_descendant_pids(roots: list[int], rows: Rows) -> set[int]:
    # Shell/node wrappers precede the CLI on some providers. Bound the traversal.
    candidates = set(roots)
    frontier = set(roots)
    for _ in range(_DESCENDANT_DEPTH):
        frontier = {pid for pid, (parent, _) in rows.items()
                    if parent in frontier and pid not in candidates}
        candidates.update(frontier)
        if not frontier:
            break
    return candidates


def _find_provider_pid(roots: list[int], rows: Rows, agent_id: str, project_path: str,
                       lease_token: str | None, conn: Any | None,
                       atomic_write: Any | None) -> dict[str, Any] | None:
    unbound = False
    for pid in sorted(_collect_descendant_pids(roots, rows)):
        if pid not in rows:
            continue
        comm = rows[pid][1]
        is_runtime_cli = False
        if comm not in _PROVIDER_COMMANDS:
            is_runtime_cli = _is_runtime_agent_process(pid, comm)
            if not is_runtime_cli:
                continue
        if not lease_token:
            return {"matches": False, "reason": "expected_token_not_supplied", "pid": pid}
        matches = inspect_launch_process(pid, agent_id, project_path, lease_token,
                                         conn=conn, atomic_write=atomic_write)
        if matches is None:
            unbound = True
        elif matches:
            result: dict[str, Any] = {"matches": True, "reason": "original_cli_generation", "pid": pid}
            if is_runtime_cli:
                result["runtime_cli"] = True
            return result
    if unbound:
        return {"matches": None, "reason": "launch_binding_unavailable"}
    return None


def _resolve_matching_process(env: Mapping[str, str], roots: list[int], agent_id: str,
                              project_path: str, lease_token: str | None, conn: Any | None,
                              atomic_write: Any | None) -> dict[str, Any]:
    """A terminal {"matches": ...} dict.

    A verified binding mismatch is distinct from a missing association.
    Unavailable inventory or association remains inconclusive.
    """
    rows = _process_tree_snapshot(env)
    if rows is None:
        return {"matches": None, "reason": "process_inventory_unavailable"}
    found = _find_provider_pid(roots, rows, agent_id, project_path, lease_token,
                               conn, atomic_write)
    if found is not None:
        return found
    return {"matches": False, "reason": "no_matching_cli_generation"}


def inspect_launch_generation(agent_id: str, project_path: str, tmux_session: str,
                              lease_token: str | None = None, *, conn: Any | None = None,
                              atomic_write: Any | None = None) -> dict[str, Any]:
    """Return redacted process evidence; only matches=True proves the exact generation.

    None means the process inventory was unavailable, not that the CLI terminated.
    MCP helpers never prove liveness: a provider CLI must exist in the pane tree.
    Binding inspection uses conn when given, else atomic_write, else the configured
    identity host.
    """
    if conn is None and atomic_write is None:
        from .runtime import configured_atomic_write, is_initialized

        if not is_initialized():
            raise ValueError("Host database connection or atomic_write context manager required")
        atomic_write = configured_atomic_write()
    if not agent_id or not project_path or not tmux_session:
        return {"matches": False, "reason": "missing_launch_metadata"}
    env = {key: value for key in _ENV_KEYS if (value := get_env(key)) is not None}
    try:
        pane_result = _resolve_live_pane(env, tmux_session)
        if isinstance(pane_result, dict):
            return pane_result
        return _resolve_matching_process(env, pane_result, agent_id, project_path,
                                         lease_token, conn, atomic_write)
    except Exception as exc:  # noqa: BLE001 - inventory uncertainty must return inconclusive, never imply process death
        log(f"Launch generation inspection failed agent={agent_id} project={project_path} "
            f"session={tmux_session} error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        return {"matches": None, "reason": f"inventory_failed:{type(exc).__name__}"}


def inspect_live_generation(agent_id: str, project_path: str, tmux_session: str, *,
                            conn: Any | None = None, atomic_write: Any | None = None,
                            lock: bool = False) -> dict[str, Any]:
    """Prove an agent's current live generation without handing its token to the caller.

    Reads the agent's one live reservation on the caller's connection (or one
    atomic_write transaction), then runs inspect_launch_generation with that reservation's
    own token. lock=True takes FOR SHARE on the row, so the generation cannot rotate while
    the caller's transaction is held. The evidence adds reservation_id and the
    reservation's project_path and tmux_session for the caller's own policy checks; the
    lease token never leaves the module.

    No live reservation returns matches=False reason no_live_generation. Two live rows
    refuse (BindingRefused ambiguous_live_generation); a database failure propagates, so
    a lookup that could not run is never read as an absent generation.
    """
    log(f"Live generation proof requested agent_id={agent_id} lock={lock}", "verbose",
        target=_LOG_TARGET)
    if not isinstance(agent_id, str) or not agent_id.strip():
        raise BindingRefused("missing_agent_id")
    suffix = " FOR SHARE" if lock else ""
    try:
        with _use_conn_or_tx(conn, atomic_write) as active_conn:
            rows = active_conn.execute(
                "SELECT reservation_id, project_path, tmux_session, lease_token "
                "FROM agent_instance_reservations WHERE agent_id = %s AND state = 'live'" + suffix,
                (agent_id,),
            ).fetchall()
            if len(rows) > 1:
                raise BindingRefused("ambiguous_live_generation")
            if not rows:
                log(f"Live generation proof found no live reservation agent_id={agent_id}",
                    "verbose", target=_LOG_TARGET)
                return {"matches": False, "reason": "no_live_generation"}
            row = rows[0]
            proof = inspect_launch_generation(agent_id, project_path, tmux_session,
                                              row["lease_token"], conn=active_conn)
    except Exception as exc:
        log(f"Live generation proof failed agent_id={agent_id} "
            f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise
    log(f"Live generation proof completed agent_id={agent_id} "
        f"reservation_id={row['reservation_id']} matches={proof.get('matches')}",
        "verbose", target=_LOG_TARGET)
    return {**proof, "reservation_id": row["reservation_id"],
            "project_path": row["project_path"], "tmux_session": row["tmux_session"]}
