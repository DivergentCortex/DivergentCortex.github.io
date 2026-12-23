"""Timed transfers and latency probes against a speed test server.

A transfer runs several connections at once for a fixed time. The first seconds are thrown
away, because every TCP connection starts slow and speeds up; what is measured is the rate
after that. Latency is the time a new TCP connection takes to open, which is one round trip
and needs no raw socket privilege.
"""
from __future__ import annotations

import http.client
import socket
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass

_TIMEOUT_SECONDS = 5.0
_BLOCK_BYTES = 64 * 1024
_REQUEST_BYTES = 25_000_000
_SAMPLE_SECONDS = 1.0
_PROBE_INTERVAL_SECONDS = 0.25
_MAX_FAILURES = 3
# Bytes handed to the kernel count as sent. A small send buffer keeps that close to the truth.
_UPLOAD_BUFFER_BYTES = 512 * 1024


class SpeedTestError(RuntimeError):
    """The server could not be reached, refused the test, or moved no data."""


@dataclass(frozen=True)
class Endpoint:
    """The server a test runs against. It answers GET /__down?bytes=N and POST /__up."""

    host: str = "speed.cloudflare.com"
    port: int = 443
    secure: bool = True

    def connect(self) -> http.client.HTTPConnection:
        if self.secure:
            return http.client.HTTPSConnection(self.host, self.port, timeout=_TIMEOUT_SECONDS)
        return http.client.HTTPConnection(self.host, self.port, timeout=_TIMEOUT_SECONDS)


@dataclass(frozen=True)
class Transfer:
    """One direction's result. The rates cover the measured window only, never the warm-up."""

    mbps: float
    low_mbps: float
    high_mbps: float
    bytes_moved: int
    loaded_latencies_ms: tuple[float, ...]


class _Run:
    """What the connections of one transfer share: the byte count, the stop signal, failures."""

    def __init__(self, streams: int) -> None:
        self.stop = threading.Event()
        self.moved = [0] * streams  # one slot per connection, so no lock is needed
        self.errors: list[str] = []

    def total(self) -> int:
        return sum(self.moved)


_Mover = Callable[[Endpoint, http.client.HTTPConnection, _Run, int], None]


def _require_ok(response: http.client.HTTPResponse) -> None:
    if response.status != 200:
        raise SpeedTestError(f"server answered HTTP {response.status}")


def _download(endpoint: Endpoint, connection: http.client.HTTPConnection, run: _Run, slot: int) -> None:
    block = bytearray(_BLOCK_BYTES)
    connection.request("GET", f"/__down?bytes={_REQUEST_BYTES}", headers={"User-Agent": "pynetspeed"})
    response = connection.getresponse()
    _require_ok(response)
    while not run.stop.is_set():
        count = response.readinto(block)
        if not count:
            return
        run.moved[slot] += count


def _upload(endpoint: Endpoint, connection: http.client.HTTPConnection, run: _Run, slot: int) -> None:
    if connection.sock is None:
        connection.connect()
        connection.sock.setsockopt(socket.SOL_SOCKET, socket.SO_SNDBUF, _UPLOAD_BUFFER_BYTES)
    block = bytes(_BLOCK_BYTES)
    connection.putrequest("POST", "/__up")
    connection.putheader("User-Agent", "pynetspeed")
    connection.putheader("Content-Type", "application/octet-stream")
    connection.putheader("Content-Length", str(_REQUEST_BYTES))
    connection.endheaders()
    remaining = _REQUEST_BYTES
    while remaining and not run.stop.is_set():
        part = block[:remaining]
        connection.send(part)
        remaining -= len(part)
        run.moved[slot] += len(part)
    if not remaining:
        response = connection.getresponse()
        _require_ok(response)
        response.read()


def _keep_moving(mover: _Mover, endpoint: Endpoint, run: _Run, slot: int) -> None:
    """Repeat requests on one connection until told to stop, reconnecting after a failure."""
    connection = endpoint.connect()
    failures = 0
    try:
        while not run.stop.is_set() and failures < _MAX_FAILURES:
            try:
                mover(endpoint, connection, run, slot)
            except (OSError, http.client.HTTPException, SpeedTestError) as error:
                if run.stop.is_set():
                    return
                failures += 1
                run.errors.append(f"{type(error).__name__}: {error}")
                connection.close()
    finally:
        connection.close()


def _server_address(endpoint: Endpoint) -> tuple[socket.AddressFamily, tuple[str, int]]:
    """Resolve once, so a name lookup never lands inside a latency reading."""
    try:
        family, _, _, _, address = socket.getaddrinfo(
            endpoint.host, endpoint.port, type=socket.SOCK_STREAM)[0]
    except OSError as error:
        raise SpeedTestError(f"cannot resolve {endpoint.host}: {error}") from error
    return family, (str(address[0]), int(address[1]))


def _open_time_ms(family: socket.AddressFamily, address: tuple[str, int]) -> float | None:
    """Milliseconds to open one connection, or None when it did not open."""
    with socket.socket(family, socket.SOCK_STREAM) as probe:
        probe.settimeout(_TIMEOUT_SECONDS)
        started = time.perf_counter()
        try:
            probe.connect(address)
        except OSError:
            return None
        return (time.perf_counter() - started) * 1000


def idle_latencies(endpoint: Endpoint, count: int) -> tuple[float, ...]:
    """Open count connections one after another on a quiet line."""
    family, address = _server_address(endpoint)
    readings: list[float] = []
    for _ in range(count):
        reading = _open_time_ms(family, address)
        if reading is not None:
            readings.append(reading)
        time.sleep(0.05)
    if not readings:
        raise SpeedTestError(f"no connection to {endpoint.host}:{endpoint.port} opened")
    return tuple(readings)


def _probe_until_stopped(endpoint: Endpoint, stop: threading.Event, readings: list[float]) -> None:
    family, address = _server_address(endpoint)
    while not stop.wait(_PROBE_INTERVAL_SECONDS):
        reading = _open_time_ms(family, address)
        if reading is not None:
            readings.append(reading)


def _run_transfer(mover: _Mover, endpoint: Endpoint, seconds: float, warmup: float, streams: int) -> Transfer:
    run = _Run(streams)
    workers = [
        threading.Thread(target=_keep_moving, args=(mover, endpoint, run, slot), daemon=True)
        for slot in range(streams)
    ]
    latencies: list[float] = []
    prober = threading.Thread(target=_probe_until_stopped, args=(endpoint, run.stop, latencies), daemon=True)
    for worker in workers:
        worker.start()
    rates: list[float] = []
    try:
        time.sleep(warmup)
        prober.start()
        first_time, first_bytes = time.perf_counter(), run.total()
        last_time, last_bytes = first_time, first_bytes
        while (left := first_time + seconds - time.perf_counter()) > 0:
            time.sleep(min(_SAMPLE_SECONDS, left))
            now, moved = time.perf_counter(), run.total()
            if now - last_time >= _SAMPLE_SECONDS / 2:  # a sliver at the end is too short to rate
                rates.append((moved - last_bytes) * 8 / 1e6 / (now - last_time))
                last_time, last_bytes = now, moved
        end_time, end_bytes = time.perf_counter(), run.total()
    finally:
        run.stop.set()
    for thread in (*workers, prober):
        thread.join(_TIMEOUT_SECONDS + 1)
    if end_bytes == first_bytes:
        reason = run.errors[-1] if run.errors else "no data moved during the measured window"
        raise SpeedTestError(reason)
    mbps = (end_bytes - first_bytes) * 8 / 1e6 / (end_time - first_time)
    return Transfer(
        mbps=mbps,
        low_mbps=min(rates, default=mbps),
        high_mbps=max(rates, default=mbps),
        bytes_moved=run.total(),
        loaded_latencies_ms=tuple(latencies),
    )


def download(endpoint: Endpoint, seconds: float, warmup: float, streams: int) -> Transfer:
    """Measure the download rate over seconds, after warmup, across streams connections."""
    return _run_transfer(_download, endpoint, seconds, warmup, streams)


def upload(endpoint: Endpoint, seconds: float, warmup: float, streams: int) -> Transfer:
    """Measure the upload rate over seconds, after warmup, across streams connections."""
    return _run_transfer(_upload, endpoint, seconds, warmup, streams)
