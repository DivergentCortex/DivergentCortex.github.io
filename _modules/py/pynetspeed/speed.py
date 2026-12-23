"""One internet speed test: idle latency, download, upload, and latency while each runs."""
from __future__ import annotations

import statistics
from collections.abc import Sequence
from dataclasses import dataclass

from pylogger import declare_target, log

from .transfer import Endpoint, SpeedTestError, download, idle_latencies, upload

LOG_TARGET = "pynetspeed"
declare_target(LOG_TARGET)

_IDLE_PROBES = 20


@dataclass(frozen=True)
class SpeedResult:
    """What one test measured. A loaded latency is None when no probe got through."""

    server: str
    download_mbps: float
    download_low_mbps: float
    download_high_mbps: float
    upload_mbps: float
    upload_low_mbps: float
    upload_high_mbps: float
    latency_ms: float
    jitter_ms: float
    download_latency_ms: float | None
    upload_latency_ms: float | None
    bytes_used: int


def jitter(readings: Sequence[float]) -> float:
    """Average change from one latency reading to the next."""
    if len(readings) < 2:
        return 0.0
    return statistics.fmean(abs(b - a) for a, b in zip(readings, readings[1:], strict=False))


def _median(readings: Sequence[float]) -> float | None:
    return round(statistics.median(readings), 1) if readings else None


def measure_speed(
    *, seconds: float = 10.0, warmup: float = 2.0, streams: int = 6, endpoint: Endpoint | None = None,
) -> SpeedResult:
    """Run one speed test and return it. Raises SpeedTestError when it cannot be measured.

    seconds is the measured time in each direction, warmup the time discarded before it, and
    streams the number of connections open at once. The test uses real data: a fast line moves
    hundreds of megabytes.
    """
    if seconds <= 0 or warmup < 0 or streams < 1:
        raise ValueError("seconds must be above 0, warmup 0 or more, and streams 1 or more.")
    server = endpoint or Endpoint()
    log(f"Speed test started server={server.host} seconds={seconds} warmup={warmup} streams={streams}",
        "info", target=LOG_TARGET)
    try:
        idle = idle_latencies(server, _IDLE_PROBES)
        down = download(server, seconds, warmup, streams)
        up = upload(server, seconds, warmup, streams)
    except SpeedTestError as error:
        log(f"Speed test failed server={server.host} error={error}", "error", target=LOG_TARGET)
        raise
    result = SpeedResult(
        server=server.host,
        download_mbps=round(down.mbps, 1),
        download_low_mbps=round(down.low_mbps, 1),
        download_high_mbps=round(down.high_mbps, 1),
        upload_mbps=round(up.mbps, 1),
        upload_low_mbps=round(up.low_mbps, 1),
        upload_high_mbps=round(up.high_mbps, 1),
        latency_ms=round(statistics.median(idle), 1),
        jitter_ms=round(jitter(idle), 1),
        download_latency_ms=_median(down.loaded_latencies_ms),
        upload_latency_ms=_median(up.loaded_latencies_ms),
        bytes_used=down.bytes_moved + up.bytes_moved,
    )
    log(f"Speed test finished server={result.server} download_mbps={result.download_mbps} "
        f"upload_mbps={result.upload_mbps} latency_ms={result.latency_ms} jitter_ms={result.jitter_ms} "
        f"download_latency_ms={result.download_latency_ms} upload_latency_ms={result.upload_latency_ms} "
        f"bytes_used={result.bytes_used}", "success", target=LOG_TARGET)
    return result
