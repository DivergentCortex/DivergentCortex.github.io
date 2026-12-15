"""Caller-controlled command execution with inherited terminal streams."""

import os
import subprocess
from collections.abc import Mapping, Sequence


def run_inherited(
    argv: Sequence[str | os.PathLike[str]], *, env: Mapping[str, str],
    cwd: str | os.PathLike[str] | None = None,
) -> int:
    """Wait without a deadline, inherit stdin/stdout/stderr and return the exit code.

    No shell, capture, retry or new session is introduced. Launch failures retain
    the OSError contract; callers own logging and command-lifetime policy.
    """
    if isinstance(argv, (str, bytes)) or not argv:
        raise TypeError("Use a nonempty argument sequence, never a shell command string.")
    return subprocess.run(list(argv), env=dict(env), cwd=cwd, check=False).returncode
