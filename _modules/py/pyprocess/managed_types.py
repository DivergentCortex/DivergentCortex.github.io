"""Contracts for streamed processes, separate from detached worker launch."""

from __future__ import annotations

import os
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Literal, TypeAlias

CleanupScope: TypeAlias = Literal["group", "child"]
GroupState: TypeAlias = Literal["running", "absent", "unknown"]
ManagedReason: TypeAlias = Literal[
    "exit", "signal", "timeout", "output-limit", "cancelled",
    "stdin-error", "listener-error", "io-error", "cleanup-error",
]


@dataclass(frozen=True, kw_only=True)
class ManagedProcessOptions:
    env: Mapping[str, str]
    timeout_seconds: float | None
    cwd: str | os.PathLike[str] | None = None
    stdin: str | bytes | None = None
    on_stdout: Callable[[str], None] | None = None
    on_stderr: Callable[[str], None] | None = None
    capture_output: bool = True
    max_output_bytes: int | None = 1048576
    termination_grace_seconds: float = 1.0
    cleanup_mode: Literal["auto", "group", "child"] = "auto"


@dataclass(frozen=True)
class ManagedResult:
    returncode: int | None
    stdout: str
    stderr: str
    reason: ManagedReason
    cleanup_scope: CleanupScope
    cleanup_state: GroupState
