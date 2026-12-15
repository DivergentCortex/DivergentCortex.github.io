"""Published V7 wire keys, served only on a test-owned ephemeral listener."""

import json
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit

from pylogger import log

HEALTH = {
    "ok": True, "database": "fixture_v7", "now": "2026-11-03T12:00:00",
    "open_generations": "3", "migrations_applied": "20", "latest_migration": "fixture",
    "last_tick_at": None, "last_quota_capture_at": None, "last_anthropic_capture_at": None,
    "engine_run_id": "fixture-run", "engine_mode": "continuous", "engine_state": "running",
    "engine_heartbeat_age_seconds": 1, "engine_started_at": "2026-11-03T11:00:00",
    "adapters_processing": "1", "adapters_failing": "0", "adapters_unavailable": "0",
    "collectors_failing": "0", "source_changes_24h": 2, "commands_pending": "0", "commands_orphaned": "0",
    "degraded": False,
}
COMPONENTS = {"ok": True, "rows": [{
    "component": "adapter:fixture", "kind": "adapter", "state": "processing",
    "detail": None, "last_activity_at": "2026-11-03T12:00:00",
}], "returned": 1, "complete": True}
ADAPTERS = {"ok": True, "rows": [{
    "source": "fixture", "kind": "transcript", "engine_state": "running",
    "engine_run_id": "fixture-run", "last_sweep_id": "fixture-sweep",
    "last_sweep_trigger": "scheduled", "last_sweep_started_at": "2026-11-03T12:00:00",
    "last_sweep_finished_at": None, "last_sweep_outcome": None, "last_sweep_state": "running",
    "stage": "reading", "current_file_path": "fixture.jsonl", "files_discovered": "8",
    "files_done": "3", "files_remaining": "5", "percent_done": "37.5",
    "last_sweep_files_failed": "0", "last_sweep_rows_inserted": "42",
    "last_sweep_bytes_read": "1024", "last_sweep_duration_seconds": None, "roots": ["/fixture"],
    "last_success_at": None, "last_failure_at": None, "last_error": None,
    "failures_since_success": "0", "files_tracked": "8", "indexed_bytes": "1024",
    "indexed_lines": "42", "last_ingest_at": "2026-11-03T12:00:00",
    "newest_source_mtime": "2026-11-03T11:59:00", "changes_24h": 2,
    "last_change_at": "2026-11-03T11:59:00", "last_change_kind": "grown",
    "key_paths": 8, "new_keys": 1, "missing_keys": 0, "ingestion_lag_seconds": "60",
    "since_success_seconds": None, "adapter_state": "processing", "freshness": "fresh",
}], "returned": 1, "complete": True}
USAGE = {"ok": True, "rows": [{
    "local_date": "2026-11-23", "source": "claude_code", "agent_label": "fixture-agent",
    "agent_id": "fixture-agent", "project": "/fixture", "surface": "claude_code",
    "sessions": 1, "total_tokens": 1200,
}], "returned": 1, "available": 1, "offset": 0, "complete": True, "next_offset": None}
PAYLOADS = {
    "/api/health": HEALTH, "/api/operations?view=component-health": COMPONENTS,
    "/api/operations?view=adapter-status": ADAPTERS, "/api/agent?view=usage-daily": USAGE,
}
ERROR = {"ok": False, "error": {"code": "internal_error", "message": "fixture V7 read failed"}}
# Every request the fixture served, in order. The context manager clears it, and tests assert on it.
REQUESTS: list[str] = []


@contextmanager
def fixture_v7(status=200, payloads=None, raw=False):
    table = {**PAYLOADS, **(payloads or {})}
    REQUESTS.clear()

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            REQUESTS.append(self.path)
            if raw:
                body = b"bad gateway"
                self.send_response(status)
                self.send_header("Content-Type", "text/plain")
                self.end_headers()
                self.wfile.write(body)
                return
            target = urlsplit(self.path)
            key = self.path.partition("&")[0] if target.path == "/api/agent" else self.path
            payload = table[key] if status == 200 else ERROR
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(payload).encode())

        def log_message(self, format, *args):
            log("Fixture V7 HTTP request completed", "info")

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = Thread(target=server.serve_forever)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)
        assert not thread.is_alive()
