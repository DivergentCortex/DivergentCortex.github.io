"""Bounded POSIX command execution for fleet services; no shell or implicit retries."""
import math
import os
import selectors
import shutil
import signal
import subprocess
import time
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from numbers import Real
from typing import TypeVar

_T = TypeVar("_T")


@dataclass(frozen=True)
class CommandResult:
    """Finished command: exit code, decoded output and how long run_command took.

    duration_ms is wall time in whole milliseconds measured by run_command (0 when a
    caller builds a result by hand). succeeded is only returncode == 0; a command whose
    nonzero exit is a valid answer computes its own notion on top of it.
    """

    returncode: int
    stdout: str
    stderr: str
    duration_ms: int = 0

    @property
    def succeeded(self) -> bool:
        return self.returncode == 0


class ProcessError(RuntimeError):
    """A command failed; command arguments and captured secrets are not in the message."""


class ProcessTimeout(ProcessError):
    pass


class ProcessOutputLimit(ProcessError):
    pass


def require_binary(name: str, install_hint: str = "") -> None:
    """Raise ProcessError naming `name` when it is not on PATH.

    Checked before launching so the failure names the missing binary instead of the
    generic launch failure, which could equally mean a bad working directory. The
    optional install_hint is appended to the message; it is caller-supplied text, never
    command arguments or output.
    """
    if not shutil.which(name):
        hint = f" {install_hint}" if install_hint else ""
        raise ProcessError(f"{name} was not found on PATH.{hint}")


def _encode_stdin(stdin: str | bytes) -> bytes:
    """UTF-8 for text, strictly: a lone surrogate is refused rather than altered.

    Replacing it would change what the child is told with no signal, so the command is
    not started. The message never carries the text.
    """
    if isinstance(stdin, bytes):
        return stdin
    try:
        return stdin.encode("utf-8")
    except UnicodeEncodeError:
        raise ProcessError("Process stdin is not valid Unicode (lone surrogate); nothing was sent.") from None


def run_command(
    argv: Sequence[str | os.PathLike[str]], *, timeout_seconds: float,
    env: Mapping[str, str], cwd: str | os.PathLike[str] | None = None,
    max_output_bytes: int = 1048576, stdin: str | bytes | None = None,
) -> CommandResult:
    """Run argv with an explicit environment and a combined stdout/stderr byte limit.

    POSIX only. Timeout, cancellation, or excess output kills the command's process
    group and reaps the direct child. No command arguments or output enter errors.
    stdin, a str (UTF-8 encoded) or bytes, is written to the command's standard input
    under the same deadline and then closed; without it standard input is closed at
    launch. The content is never logged or placed in errors. A command that exits
    without reading all of its input is not an error.
    Successful commands may intentionally start services; callers own their cleanup.
    A nonzero exit is returned for the caller to interpret. No automatic retries.
    """
    if os.name != "posix":
        raise ProcessError("This process implementation requires POSIX process groups.")
    if isinstance(argv, (str, bytes)) or not argv:
        raise TypeError("Use a nonempty argument sequence, never a shell command string.")
    if (isinstance(timeout_seconds, bool) or not isinstance(timeout_seconds, Real)
            or not math.isfinite(timeout_seconds) or timeout_seconds <= 0):
        raise ValueError("Process deadline must be finite and positive.")
    if isinstance(max_output_bytes, bool) or not isinstance(max_output_bytes, int) or max_output_bytes <= 0:
        raise ValueError("Process output bound must be a positive integer.")
    if stdin is not None and not isinstance(stdin, (str, bytes)):
        raise TypeError("Process stdin must be str or bytes.")
    pending = memoryview(_encode_stdin(stdin)) if stdin is not None else None
    output = {"stdout": bytearray(), "stderr": bytearray()}
    total = 0
    started = time.monotonic()
    deadline = started + timeout_seconds
    try:
        process = subprocess.Popen(
            list(argv), stdin=subprocess.DEVNULL if pending is None else subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, cwd=cwd, env=dict(env), shell=False,
            start_new_session=True, close_fds=True)
    except OSError:
        raise ProcessError("Command could not be started.") from None
    try:
        with selectors.DefaultSelector() as selector:
            for label, stream in (("stdout", process.stdout), ("stderr", process.stderr)):
                os.set_blocking(stream.fileno(), False)
                selector.register(stream, selectors.EVENT_READ, label)
            if pending is not None:
                os.set_blocking(process.stdin.fileno(), False)
                selector.register(process.stdin, selectors.EVENT_WRITE, "stdin")
            while selector.get_map():
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise ProcessTimeout("Command exceeded its configured deadline.")
                for key, _ in selector.select(remaining):
                    if key.data == "stdin":
                        try:
                            pending = pending[os.write(key.fileobj.fileno(), pending[:65536]):]
                        except BrokenPipeError:
                            pending = pending[len(pending):]
                        if not pending:
                            selector.unregister(key.fileobj)
                            key.fileobj.close()
                        continue
                    chunk = os.read(key.fileobj.fileno(), 65536)
                    if not chunk:
                        selector.unregister(key.fileobj)
                        continue
                    total += len(chunk)
                    if total > max_output_bytes:
                        raise ProcessOutputLimit("Command exceeded its configured output limit.")
                    output[key.data].extend(chunk)
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise ProcessTimeout("Command exceeded its configured deadline.")
        try:
            returncode = process.wait(timeout=remaining)
        except subprocess.TimeoutExpired:
            raise ProcessTimeout("Command exceeded its configured deadline.") from None
        return CommandResult(returncode, output["stdout"].decode("utf-8", errors="replace"),
                             output["stderr"].decode("utf-8", errors="replace"),
                             round((time.monotonic() - started) * 1000))
    except BaseException:
        try:
            os.killpg(process.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        process.wait()
        raise
    finally:
        if process.stdin is not None:
            process.stdin.close()
        process.stdout.close()
        process.stderr.close()

def wait_for(
    probe: Callable[[], _T], *, timeout_seconds: float, interval_seconds: float = 0.1,
) -> _T:
    """Poll a bounded, nonblocking readiness probe; return its first truthy result.

    The probe owns and bounds any I/O it performs. The deadline prevents new
    attempts; an in-flight probe may finish after it. A failed probe returns None;
    exceptions propagate. This helper never retries a consequential command.
    """
    for value in (timeout_seconds, interval_seconds):
        if isinstance(value, bool) or not isinstance(value, Real) or not math.isfinite(value) or value <= 0:
            raise ValueError("Readiness deadline and interval must be finite and positive.")
    deadline = time.monotonic() + timeout_seconds
    while True:
        if time.monotonic() >= deadline:
            raise ProcessTimeout("Readiness probe exceeded its configured deadline.")
        result = probe()
        if result:
            return result
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise ProcessTimeout("Readiness probe exceeded its configured deadline.")
        time.sleep(min(interval_seconds, remaining))
