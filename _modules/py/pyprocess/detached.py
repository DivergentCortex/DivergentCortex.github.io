"""Detached process launch for a worker that outlives its caller."""

import os
import subprocess
from collections.abc import Mapping, Sequence

from pylogger import declare_target, log

from .process import ProcessError

_LOG_TARGET = "pyprocess"

declare_target(_LOG_TARGET)


def spawn_detached(
    argv: Sequence[str | os.PathLike[str]], *, env: Mapping[str, str],
    cwd: str | os.PathLike[str] | None = None,
) -> int:
    """Start argv in its own session and return its pid without waiting.

    No shell is used. stdin, stdout and stderr are DEVNULL, descriptors above them
    are closed, and env is the complete child environment. The child is never
    waited on or reaped here, and there is no deadline: the worker enforces its own.
    A launch failure raises ProcessError with a fixed message that omits argv.
    Diagnostics go to the "pyprocess" pylogger target and never carry argv or env.
    """
    if isinstance(argv, (str, bytes)) or not argv:
        log("Detached launch rejected: argv must be a nonempty sequence.", "error", target=_LOG_TARGET)
        raise TypeError("Use a nonempty argument sequence, never a shell command string.")
    log(f"Starting detached process (argc={len(argv)}, envCount={len(env)}).", "info", target=_LOG_TARGET)
    try:
        process = subprocess.Popen(
            list(argv), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, cwd=cwd, env=dict(env), shell=False,
            start_new_session=True, close_fds=True)
    except OSError:
        log("Detached process could not be started.", "error", target=_LOG_TARGET)
        raise ProcessError("Detached command could not be started.") from None
    log(f"Detached process started (pid={process.pid}).", "success", target=_LOG_TARGET)
    return process.pid
