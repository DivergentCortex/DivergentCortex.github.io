"""Canonical way for a Python service to name its own process.

Two names matter on Linux. The kernel comm (/proc/self/comm, what `ps -e` and `top` show)
is limited to 15 bytes. The process title (what `ps aux` and /proc/self/cmdline show) is
rewritten in place by setproctitle, which is the one third-party dependency this needs.
"""

import re
import sys
from dataclasses import dataclass

from pylogger import declare_target, log

from .process import ProcessError

COMM_MAX_BYTES = 15
NAME_MAX_LENGTH = 255
_NAME_PATTERN = re.compile(r"[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?")
_LOG_TARGET = "pyprocess"

declare_target(_LOG_TARGET)


@dataclass(frozen=True)
class ProcessName:
    comm: str
    title: str


def _restore_comm(previous_comm: str) -> None:
    try:
        with open("/proc/self/comm", "w", encoding="ascii", errors="replace") as stream:
            stream.write(previous_comm)
    except OSError:
        log("Previous process comm could not be restored.", "error", target=_LOG_TARGET)


def set_process_name(name: str) -> ProcessName:
    """Set this process's kernel comm and ps title to name, and return what was applied.

    name must be printable ASCII (no control characters, no leading or trailing space)
    and at most 255 characters, else ValueError. The title is the whole name. The comm
    is the first 15 bytes, so two names sharing a 15-character prefix share a comm
    (use the title to tell them apart). Linux only; any other platform, a missing
    setproctitle package, an unwritable /proc/self/comm, or a failing title setter raises
    ProcessError with a fixed message. Checks run before the first change; if the title
    setter fails after the comm was written, the previous comm is restored (best effort).
    Call it once at startup from the main thread.
    Diagnostics go to the "pyprocess" pylogger target, which the host opens with
    init_log(path, target_name="pyprocess").
    """
    if not isinstance(name, str) or len(name) > NAME_MAX_LENGTH or not _NAME_PATTERN.fullmatch(name):
        log("Process name rejected: it must be printable ASCII, 1 to 255 characters, "
            "without leading or trailing space.", "error", target=_LOG_TARGET)
        raise ValueError("Process name must be printable ASCII, 1 to 255 characters, without edge spaces.")
    if not sys.platform.startswith("linux"):
        log("Process naming requires Linux.", "error", target=_LOG_TARGET)
        raise ProcessError("Process naming requires Linux.")
    try:
        import setproctitle
    except ImportError:
        log("Process naming requires the setproctitle package.", "error", target=_LOG_TARGET)
        raise ProcessError("Process naming requires the setproctitle package.") from None
    comm = name[:COMM_MAX_BYTES]
    log(f"Setting process name (title={name}, comm={comm}).", "info", target=_LOG_TARGET)
    try:
        with open("/proc/self/comm", encoding="ascii") as stream:
            previous_comm = stream.read().rstrip("\n")
        with open("/proc/self/comm", "w", encoding="ascii") as stream:
            stream.write(comm)
    except OSError:
        log("Process comm could not be written.", "error", target=_LOG_TARGET)
        raise ProcessError("Process comm could not be written.") from None
    title_applied = True
    try:
        setproctitle.setproctitle(name)
    except Exception:  # noqa: BLE001 - the C extension's failure types are unspecified
        title_applied = False
    if not title_applied:
        log("Process title could not be set; restoring the previous comm.", "error", target=_LOG_TARGET)
        _restore_comm(previous_comm)
        raise ProcessError("Process title could not be set.")
    log(f"Process name set (title={name}, comm={comm}).", "success", target=_LOG_TARGET)
    return ProcessName(comm=comm, title=name)
