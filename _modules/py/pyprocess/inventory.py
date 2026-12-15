"""Read-only, policy-free process inventory readers (tmux panes, ps tree, argv).

Each reader reports what the system said and nothing more. Absence, ambiguity and
liveness are decisions for the caller: an unavailable inventory is never returned
as an empty one. Command execution goes through run_command with the caller's
explicit environment and deadline; nothing is retried.
"""
from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from typing import Literal

from pylogger import log

from .log_target import LOG_TARGET
from .process import run_command

__all__ = [
    "ProcessTree",
    "TmuxInventoryState",
    "TmuxPane",
    "TmuxPaneInventory",
    "list_tmux_panes",
    "process_tree_snapshot",
    "read_process_argv",
    "read_process_environ",
]

TmuxInventoryState = Literal["listed", "server_not_running", "socket_missing", "unavailable", "malformed"]

# pane_pid and pane_dead first, so a session name containing the separator still parses.
# Printable ASCII: outside a UTF-8 terminal tmux can replace a literal tab with "_".
_TMUX_PANE_FORMAT = "#{pane_pid}|#{pane_dead}|#{session_name}"
_DETAIL_LIMIT = 200


@dataclass(frozen=True)
class TmuxPane:
    """One pane of the default tmux server."""

    pane_pid: int
    pane_dead: bool
    session_name: str


@dataclass(frozen=True)
class TmuxPaneInventory:
    """Result of one `tmux list-panes -a` read.

    state:
    - listed: the command succeeded and every row parsed; panes may be empty.
    - server_not_running: exit 1 with stderr starting "no server running on ".
    - socket_missing: tmux could not connect because the socket file does not exist
      ("error connecting" with "No such file or directory", never "Permission denied").
    - unavailable: any other nonzero exit. Not evidence of absence.
    - malformed: the command succeeded but a row did not parse; malformed_row is its
      1-based number. Not evidence of absence.
    detail carries at most 200 characters of tmux stderr for diagnostics.
    """

    state: TmuxInventoryState
    panes: tuple[TmuxPane, ...] = ()
    returncode: int = 0
    detail: str = ""
    malformed_row: int | None = None


@dataclass(frozen=True)
class ProcessTree:
    """Result of one `ps -eo pid=,ppid=,comm=` read.

    rows maps pid to (ppid, comm) when the command succeeded, else None. A None tree is
    an unavailable inventory, never an empty one.
    """

    rows: Mapping[int, tuple[int, str]] | None
    returncode: int = 0
    detail: str = ""


def _absence_state(returncode: int, stderr: str) -> TmuxInventoryState:
    if returncode == 1 and stderr.strip().startswith("no server running on "):
        return "server_not_running"
    if ("error connecting" in stderr and "No such file or directory" in stderr
            and "Permission denied" not in stderr):
        return "socket_missing"
    return "unavailable"


def _parse_pane(line: str) -> TmuxPane | None:
    fields = line.split("|", 2)
    if len(fields) != 3:
        return None
    pid_text, dead_text, session = fields
    if not (pid_text.isascii() and pid_text.isdecimal()) or int(pid_text) <= 0:
        return None
    if dead_text not in ("0", "1") or not session:
        return None
    return TmuxPane(pane_pid=int(pid_text), pane_dead=dead_text == "1", session_name=session)


def list_tmux_panes(*, env: Mapping[str, str], timeout_seconds: float) -> TmuxPaneInventory:
    """Read every pane of the default tmux server, live and dead.

    env is the complete tmux environment (PATH and any TMUX_TMPDIR the caller relies
    on); nothing is inherited. ProcessError (timeout, output limit, launch failure)
    propagates unchanged.
    """
    log("Tmux pane inventory requested", "debug", target=LOG_TARGET)
    result = run_command(
        ["tmux", "list-panes", "-a", "-F", _TMUX_PANE_FORMAT],
        timeout_seconds=timeout_seconds, env=env,
    )
    detail = result.stderr[:_DETAIL_LIMIT]
    if result.returncode:
        state = _absence_state(result.returncode, result.stderr)
        log(f"Tmux pane inventory not listed state={state} exit={result.returncode}",
            "debug", target=LOG_TARGET)
        return TmuxPaneInventory(state=state, returncode=result.returncode, detail=detail)
    panes: list[TmuxPane] = []
    for row, line in enumerate(result.stdout.splitlines(), start=1):
        pane = _parse_pane(line)
        if pane is None:
            log(f"Tmux pane inventory malformed row={row}", "warning", target=LOG_TARGET)
            return TmuxPaneInventory(state="malformed", detail=detail, malformed_row=row)
        panes.append(pane)
    log(f"Tmux pane inventory listed panes={len(panes)}", "debug", target=LOG_TARGET)
    return TmuxPaneInventory(state="listed", panes=tuple(panes), detail=detail)


def process_tree_snapshot(*, env: Mapping[str, str], timeout_seconds: float) -> ProcessTree:
    """Read pid, ppid and comm for every process visible to ps.

    Rows without three fields are skipped, as the original reader did; a non-integer
    pid or ppid raises ValueError, because a garbled inventory is not a smaller one.
    ProcessError propagates unchanged.
    """
    log("Process tree inventory requested", "debug", target=LOG_TARGET)
    result = run_command(["ps", "-eo", "pid=,ppid=,comm="],
                         timeout_seconds=timeout_seconds, env=env)
    detail = result.stderr[:_DETAIL_LIMIT]
    if result.returncode:
        log(f"Process tree inventory unavailable exit={result.returncode}",
            "debug", target=LOG_TARGET)
        return ProcessTree(rows=None, returncode=result.returncode, detail=detail)
    rows: dict[int, tuple[int, str]] = {}
    for line in result.stdout.splitlines():
        fields = line.split(None, 2)
        if len(fields) == 3:
            rows[int(fields[0])] = (int(fields[1]), fields[2])
    log(f"Process tree inventory listed processes={len(rows)}", "debug", target=LOG_TARGET)
    return ProcessTree(rows=rows, detail=detail)


def read_process_argv(pid: int) -> list[str]:
    """Return /proc/<pid>/cmdline split on NUL, empty arguments dropped.

    Bytes are decoded as UTF-8 with replacement. OSError (absent, exited or
    inaccessible process) propagates for the caller to interpret.
    """
    if isinstance(pid, bool) or not isinstance(pid, int) or pid <= 0:
        raise ValueError("Process id must be a positive integer.")
    with open(f"/proc/{pid}/cmdline", "rb") as handle:
        raw = handle.read().decode("utf-8", "replace")
    return [argument for argument in raw.split("\0") if argument]


def read_process_environ(pid: int) -> dict[str, str]:
    """Return /proc/<pid>/environ as a mapping; entries without "=" or a key are skipped.

    Values are returned unmodified. The result can hold credentials: never log,
    serialize or forward it. It is a claim about a process, never identity evidence.
    OSError (absent, exited or inaccessible process) propagates for the caller to
    interpret.
    """
    if isinstance(pid, bool) or not isinstance(pid, int) or pid <= 0:
        raise ValueError("Process id must be a positive integer.")
    with open(f"/proc/{pid}/environ", "rb") as handle:
        raw = handle.read().decode("utf-8", "replace")
    environ: dict[str, str] = {}
    for entry in raw.split("\0"):
        key, sep, value = entry.partition("=")
        if sep and key:
            environ[key] = value
    return environ
