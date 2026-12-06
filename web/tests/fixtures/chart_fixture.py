"""Declared chart consumer contract only, not a V7 implementation or live data."""

import json
from builtins import ExceptionGroup
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit

from fixtures.activity_chart_fixture import ACTIVITY_CHART_PAYLOADS
from fixtures.monitor_chart_fixture import MONITOR_CHART_PAYLOADS
from fixtures.v7_fixture import PAYLOADS
from pylogger import log

PROVIDERS = {"rows": [
    {"local_date": "2026-10-01", "provider": "anthropic", "total_tokens": 100, "events": 4},
    {"local_date": "2026-10-01", "provider": "openai", "total_tokens": 40, "events": 2},
    {"local_date": "2026-10-02", "provider": "anthropic", "total_tokens": 60, "events": 3},
], "returned": 3, "available": 3, "complete": True, "offset": 0}
MODELS = {"rows": [
    {"local_date": "2026-10-01", "provider": "anthropic", "exact_model": "fixture-model",
     "total_tokens": 80, "events": 3, "model_rank": 1},
    {"local_date": "2026-10-01", "provider": "anthropic", "exact_model": "fixture-small",
     "total_tokens": 20, "events": 1, "model_rank": 2},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
DAILY = {"rows": [
    {"local_date": "2026-09-01", "exact_model": "fixture-model", "total_tokens": 30, "events": 2},
    {"local_date": "2026-10-01", "exact_model": "fixture-model", "total_tokens": 80, "events": 3},
    {"local_date": "2026-10-02", "exact_model": "fixture-model", "total_tokens": 60, "events": 3},
], "returned": 3, "available": 3, "complete": True, "offset": 0}
HOURLY = {"rows": [
    {"local_date": "2026-10-02", "local_hour": "08", "exact_model": "fixture-model", "total_tokens": 20, "events": 1},
    {"local_date": "2026-10-02", "local_hour": "10", "exact_model": "fixture-model", "total_tokens": 40, "events": 2},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
CHART_PAYLOADS = {
    "/api/usage/daily-providers": PROVIDERS, "/api/usage/day-provider-models": MODELS,
    "/api/usage/model-daily": DAILY, "/api/usage/model-hourly": HOURLY,
    **MONITOR_CHART_PAYLOADS,
    **ACTIVITY_CHART_PAYLOADS,
}


@contextmanager
def chart_backend():
    state = {"mode": "success", "requests": []}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            status = 200
            log(f"Chart fixture response requested: path={path}, mode={state['mode']}", "verbose")
            try:
                if path.startswith("/fixture/state/"):
                    state["mode"] = path.removeprefix("/fixture/state/")
                    payload = {"mode": state["mode"]}
                elif path == "/fixture/requests":
                    payload = state["requests"]
                elif path in PAYLOADS:
                    payload = PAYLOADS[path]
                else:
                    state["requests"].append(self.path)
                    mode = state["mode"]
                    if mode == "empty":
                        payload = {"rows": [], "returned": 0, "available": 0, "complete": True, "offset": 0}
                    elif mode in ("unavailable", "error") or path not in CHART_PAYLOADS:
                        status = 404 if mode == "unavailable" or path not in CHART_PAYLOADS else 500
                        payload = {"error": {"code": "not_found" if status == 404 else "internal_error",
                                             "message": "Declared fixture chart contract " + mode}}
                    else:
                        payload = CHART_PAYLOADS[path]
                        if mode == "partial":
                            payload = {**payload, "complete": False, "available": 99}
                body = json.dumps(payload).encode()
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(body)
                log(f"Chart fixture response delivered: path={path}, status={status}, bytes={len(body)}", "verbose")
            except (OSError, TypeError, ValueError) as error:
                log(f"Chart fixture response failed: path={path}, status={status}, "
                    f"error_type={type(error).__name__}, error={error!r}", "error")
                raise

        def log_message(self, format, *args):
            log(f"Chart fixture HTTP diagnostic: path={urlsplit(self.path).path}", "verbose")

    server = None
    log("Chart fixture startup requested: host=127.0.0.1, port=ephemeral", "info")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
    except (OSError, RuntimeError) as error:
        log(f"Chart fixture startup failed: host=127.0.0.1, "
            f"error_type={type(error).__name__}, error={error!r}", "error")
        if server is not None:
            try:
                server.server_close()
            except OSError as cleanup_error:
                log(f"Chart fixture partial-start cleanup failed: error={cleanup_error!r}", "error")
                raise ExceptionGroup("Fixture startup and cleanup failed", [error, cleanup_error]) from None
        raise
    target = f"http://127.0.0.1:{server.server_port}"
    log(f"Chart fixture started: target={target}, thread_alive={thread.is_alive()}", "success")
    try:
        yield target
    finally:
        failures = []
        for operation, action in (("shutdown", server.shutdown), ("close listener", server.server_close)):
            log(f"Chart fixture cleanup requested: operation={operation}, target={target}", "verbose")
            try:
                action()
                log(f"Chart fixture cleanup verified: operation={operation}, target={target}", "verbose")
            except (OSError, RuntimeError) as error:
                failures.append(error)
                log(f"Chart fixture cleanup failed: operation={operation}, target={target}, "
                    f"error_type={type(error).__name__}, error={error!r}", "error")
        try:
            thread.join(timeout=3)
            assert not thread.is_alive()
        except (RuntimeError, AssertionError) as error:
            failures.append(error)
            log(f"Chart fixture thread termination failed: target={target}, error={error!r}", "error")
        if failures:
            raise ExceptionGroup(f"Chart fixture cleanup failed: target={target}", failures)
        log(f"Chart fixture stopped: target={target}, thread_alive=False", "success")
