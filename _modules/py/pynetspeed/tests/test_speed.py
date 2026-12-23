"""measure_speed against a local server: both directions move data, and a refusal is an error."""
from __future__ import annotations

import threading
from collections.abc import Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

import pytest

from pynetspeed import Endpoint, SpeedTestError, measure_speed
from pynetspeed.speed import jitter


class _SpeedHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    status = 200

    def do_GET(self) -> None:
        size = int(parse_qs(urlparse(self.path).query)["bytes"][0]) if self.status == 200 else 0
        self.send_response(self.status)
        self.send_header("Content-Length", str(size))
        self.end_headers()
        block = bytes(65536)
        try:
            while size > 0:
                self.wfile.write(block[:size])
                size -= len(block)
        except OSError:
            self.close_connection = True

    def do_POST(self) -> None:
        left = int(self.headers["Content-Length"])
        try:
            while left > 0 and (part := self.rfile.read(min(65536, left))):
                left -= len(part)
        except OSError:
            left = 1
        if left:
            self.close_connection = True
            return
        self.send_response(self.status)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, format: str, *args: object) -> None:
        return


class _RefusingHandler(_SpeedHandler):
    status = 429


def _serve(handler: type[_SpeedHandler]) -> Iterator[Endpoint]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield Endpoint("127.0.0.1", server.server_port, secure=False)
    finally:
        server.shutdown()
        server.server_close()


@pytest.fixture
def speed_server() -> Iterator[Endpoint]:
    yield from _serve(_SpeedHandler)


@pytest.fixture
def refusing_server() -> Iterator[Endpoint]:
    yield from _serve(_RefusingHandler)


def test_both_directions_are_measured(speed_server: Endpoint) -> None:
    result = measure_speed(seconds=1, warmup=0.2, streams=2, endpoint=speed_server)
    assert result.download_mbps > 0
    assert result.upload_mbps > 0
    assert result.download_low_mbps <= result.download_mbps <= result.download_high_mbps
    assert result.latency_ms > 0
    assert result.bytes_used > 0


def test_a_refusing_server_is_an_error_not_a_zero(refusing_server: Endpoint) -> None:
    with pytest.raises(SpeedTestError, match="HTTP 429"):
        measure_speed(seconds=0.5, warmup=0.1, streams=1, endpoint=refusing_server)


def test_jitter_is_the_average_step_between_readings() -> None:
    assert jitter([10.0, 14.0, 12.0]) == 3.0
    assert jitter([10.0]) == 0.0


def test_zero_streams_is_rejected() -> None:
    with pytest.raises(ValueError, match="streams"):
        measure_speed(streams=0)
