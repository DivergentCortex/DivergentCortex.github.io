"""Direct streamed provider launch and bounded native lifecycle management."""

from __future__ import annotations

import math
import os
import subprocess
import threading
import time
from collections.abc import Sequence
from dataclasses import replace

from pylogger import log

from .log_target import LOG_TARGET
from .managed_group import inspect_scope, signal_scope
from .managed_io import ManagedIO
from .managed_types import (
    CleanupScope,
    GroupState,
    ManagedProcessOptions,
    ManagedReason,
    ManagedResult,
)
from .process import ProcessError, ProcessTimeout

_POLL_SECONDS = 0.02
_DRAIN_SECONDS = 1.0


class ManagedProcess:
    def __init__(
        self, process: subprocess.Popen[bytes], options: ManagedProcessOptions,
        scope: CleanupScope,
    ) -> None:
        self._process = process
        self._options = options
        self._scope = scope
        self._started = time.monotonic()
        self._lock = threading.Lock()
        self._wake = threading.Event()
        self._done = threading.Event()
        self._reason: ManagedReason | None = None
        self._result: ManagedResult | None = None
        self._io = ManagedIO(process, options, self._fail)

    @property
    def pid(self) -> int:
        return self._process.pid

    @property
    def cleanup_scope(self) -> CleanupScope:
        return self._scope

    def inspect_group(self) -> GroupState:
        return inspect_scope(self._process, self._scope)

    def wait(self, timeout_seconds: float | None = None) -> ManagedResult:
        if timeout_seconds is not None and (
            isinstance(timeout_seconds, bool) or not math.isfinite(timeout_seconds)
            or timeout_seconds <= 0
        ):
            raise ValueError("Wait deadline must be finite and positive.")
        if not self._done.wait(timeout_seconds):
            raise ProcessTimeout("Managed result is not ready before the wait deadline.")
        assert self._result is not None
        return self._result

    def cancel(self) -> ManagedResult:
        if not self._done.is_set():
            log(f"Cancelling managed process (pid={self.pid}).", "info", target=LOG_TARGET)
            self._fail("cancelled")
        return self.wait()

    def _fail(self, reason: ManagedReason) -> None:
        with self._lock:
            if self._reason is None:
                self._reason = reason
        self._wake.set()

    def _start(self) -> None:
        self._io.start()
        threading.Thread(
            target=self._supervise, daemon=True, name="pyprocess-lifecycle"
        ).start()

    def _cleanup(self) -> GroupState:
        if self.inspect_group() != "absent":
            signal_scope(self._process, self._scope, force=False)
            deadline = time.monotonic() + self._options.termination_grace_seconds
            while time.monotonic() < deadline:
                self._process.poll()
                if self.inspect_group() == "absent":
                    break
                time.sleep(_POLL_SECONDS)
            if self.inspect_group() != "absent":
                signal_scope(self._process, self._scope, force=True)
        try:
            self._process.wait(timeout=_DRAIN_SECONDS)
        except (OSError, subprocess.TimeoutExpired):
            log(f"Managed child reap failed (pid={self.pid}).", "error", target=LOG_TARGET)
            self._fail("cleanup-error")
        if not self._io.finish(_DRAIN_SECONDS):
            log(f"Managed pipe drain did not complete (pid={self.pid}).", "error",
                target=LOG_TARGET)
            self._fail("cleanup-error")
        state = self.inspect_group()
        if state != "absent":
            log(f"Managed cleanup scope is not confirmed absent (pid={self.pid}).", "error",
                target=LOG_TARGET)
            self._fail("cleanup-error")
        return state

    def _supervise(self) -> None:
        try:
            while self._process.poll() is None and self._reason is None:
                timeout = self._options.timeout_seconds
                if timeout is not None and time.monotonic() - self._started >= timeout:
                    self._fail("timeout")
                    break
                self._wake.wait(_POLL_SECONDS)
        except OSError:
            log(f"Managed lifecycle inspection failed (pid={self.pid}).", "error",
                target=LOG_TARGET)
            self._fail("io-error")
        try:
            state = self._cleanup()
        except OSError:
            log(f"Managed lifecycle cleanup failed (pid={self.pid}).", "error",
                target=LOG_TARGET)
            self._fail("cleanup-error")
            state = "unknown"
        stdout, stderr = self._io.captured()
        code = self._process.returncode
        reason: ManagedReason = self._reason or (
            "signal" if code is not None and code < 0 else "exit"
        )
        self._result = ManagedResult(code, stdout, stderr, reason, self._scope, state)
        self._done.set()
        log(f"Managed process completed (pid={self.pid}, reason={reason}, cleanup_state={state}).",
            "info", target=LOG_TARGET)

    def _abort_start(self) -> None:
        signal_scope(self._process, self._scope, force=True)
        try:
            self._process.wait(timeout=_DRAIN_SECONDS)
        except (OSError, subprocess.TimeoutExpired):
            log(f"Managed startup cleanup failed (pid={self.pid}).", "error", target=LOG_TARGET)
        self._io.finish(_DRAIN_SECONDS)


def spawn_managed(
    argv: Sequence[str | os.PathLike[str]], *, options: ManagedProcessOptions
) -> ManagedProcess:
    """Launch without a shell; return the actual child PID and owned lifecycle.

    Listeners run synchronously on internal pipe threads and must not block or
    wait on this handle. Auto mode manages a POSIX group or a Windows child only.
    """
    if isinstance(argv, (str, bytes)) or not argv:
        raise TypeError("Use a nonempty argument sequence, never a shell command string.")
    if options.cleanup_mode not in ("auto", "group", "child"):
        raise ValueError("Unsupported managed cleanup mode.")
    if options.cleanup_mode == "group" and os.name != "posix":
        raise ProcessError("Process-group cleanup is unsupported on this platform.")
    if options.termination_grace_seconds is None:
        raise ValueError("Managed termination grace must be finite and positive.")
    for duration in (options.timeout_seconds, options.termination_grace_seconds):
        if duration is not None and (
            isinstance(duration, bool) or not math.isfinite(duration) or duration <= 0
        ):
            raise ValueError("Managed deadlines must be finite and positive.")
    limit = options.max_output_bytes
    if limit is not None and (isinstance(limit, bool) or not isinstance(limit, int) or limit <= 0):
        raise ValueError("Managed output limit must be a positive integer or None.")
    if not isinstance(options.capture_output, bool):
        raise TypeError("Managed capture policy must be boolean.")
    if options.stdin is not None and not isinstance(options.stdin, (str, bytes)):
        raise TypeError("Managed stdin must be text or bytes.")
    if any(listener is not None and not callable(listener)
           for listener in (options.on_stdout, options.on_stderr)):
        raise TypeError("Managed listeners must be callable.")
    snapshot = replace(options, env=dict(options.env))
    scope: CleanupScope = "group" if os.name == "posix" and options.cleanup_mode != "child" else "child"
    log(f"Launching managed process (argc={len(argv)}, scope={scope}).", "info", target=LOG_TARGET)
    try:
        process = subprocess.Popen(
            list(argv), env=dict(snapshot.env), cwd=snapshot.cwd, shell=False,
            stdin=subprocess.DEVNULL if snapshot.stdin is None else subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=0,
            start_new_session=os.name == "posix", close_fds=True,
            creationflags=getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0) if os.name == "nt" else 0,
        )
    except (OSError, ValueError, TypeError):
        log("Managed process launch failed.", "error", target=LOG_TARGET)
        raise ProcessError("Managed command could not be started.") from None
    handle = ManagedProcess(process, snapshot, scope)
    try:
        handle._start()
    except RuntimeError:
        handle._abort_start()
        log(f"Managed process monitor startup failed (pid={handle.pid}).", "error",
            target=LOG_TARGET)
        raise ProcessError("Managed process monitor could not be started.") from None
    log(f"Managed process launched (pid={handle.pid}).", "success", target=LOG_TARGET)
    return handle
