"""Concurrent managed-process pipe delivery with incremental UTF-8 decoding."""

from __future__ import annotations

import codecs
import subprocess
import threading
import time
from collections.abc import Callable
from typing import IO

from pylogger import log

from .log_target import LOG_TARGET
from .managed_types import ManagedProcessOptions, ManagedReason

_CHUNK_BYTES = 65536


class ManagedIO:
    def __init__(
        self, process: subprocess.Popen[bytes], options: ManagedProcessOptions,
        fail: Callable[[ManagedReason], None],
    ) -> None:
        self._process = process
        self._options = options
        self._fail = fail
        self._lock = threading.Lock()
        self._total = 0
        self._stdout: list[str] = []
        self._stderr: list[str] = []
        self._threads: list[threading.Thread] = []

    def start(self) -> None:
        streams = (
            (self._process.stdout, self._options.on_stdout, self._stdout),
            (self._process.stderr, self._options.on_stderr, self._stderr),
        )
        for stream, listener, capture in streams:
            assert stream is not None
            worker = threading.Thread(
                target=self._read, args=(stream, listener, capture), daemon=True,
                name="pyprocess-output",
            )
            worker.start()
            self._threads.append(worker)
        if self._process.stdin is not None:
            worker = threading.Thread(target=self._write, daemon=True, name="pyprocess-input")
            worker.start()
            self._threads.append(worker)

    def _deliver(
        self, text: str, listener: Callable[[str], None] | None, capture: list[str]
    ) -> bool:
        if not text:
            return True
        if self._options.capture_output:
            capture.append(text)
        if listener is not None:
            try:
                listener(text)
            except BaseException:  # noqa: BLE001 - user callbacks may raise SystemExit in a pipe thread.
                log(f"Managed output listener failed (pid={self._process.pid}).", "error",
                    target=LOG_TARGET)
                self._fail("listener-error")
                return False
        return True

    def _read(
        self, stream: IO[bytes], listener: Callable[[str], None] | None,
        capture: list[str],
    ) -> None:
        decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
        try:
            while True:
                chunk = stream.read(_CHUNK_BYTES)
                if not chunk:
                    self._deliver(decoder.decode(b"", final=True), listener, capture)
                    return
                with self._lock:
                    self._total += len(chunk)
                    limit = self._options.max_output_bytes
                    overflow = limit is not None and self._total > limit
                if overflow:
                    log(f"Managed output byte limit exceeded (pid={self._process.pid}).", "error",
                        target=LOG_TARGET)
                    self._fail("output-limit")
                    return
                if not self._deliver(decoder.decode(chunk), listener, capture):
                    return
        except (OSError, ValueError):
            log(f"Managed output pipe failed (pid={self._process.pid}).", "error",
                target=LOG_TARGET)
            self._fail("io-error")
        finally:
            self._close(stream)

    def _write(self) -> None:
        stream = self._process.stdin
        assert stream is not None
        value = self._options.stdin
        try:
            payload = value.encode("utf-8") if isinstance(value, str) else (value or b"")
            remaining = memoryview(payload)
            while remaining:
                written = stream.write(remaining[:_CHUNK_BYTES].tobytes())
                if written is None or written == 0:
                    self._fail("stdin-error")
                    return
                remaining = remaining[written:]
        except BrokenPipeError:
            pass
        except (OSError, ValueError):
            log(f"Managed input pipe failed (pid={self._process.pid}).", "error",
                target=LOG_TARGET)
            self._fail("stdin-error")
        finally:
            self._close(stream)

    def _close(self, stream: IO[bytes]) -> None:
        try:
            stream.close()
        except OSError:
            log(f"Managed pipe close failed (pid={self._process.pid}).", "error",
                target=LOG_TARGET)
            self._fail("io-error")

    def finish(self, timeout_seconds: float) -> bool:
        deadline = time.monotonic() + timeout_seconds
        for worker in self._threads:
            worker.join(max(0.0, deadline - time.monotonic()))
        complete = not any(worker.is_alive() for worker in self._threads)
        if not complete:
            for stream in (self._process.stdin, self._process.stdout, self._process.stderr):
                if stream is not None:
                    self._close(stream)
        return complete

    def captured(self) -> tuple[str, str]:
        return "".join(self._stdout), "".join(self._stderr)
