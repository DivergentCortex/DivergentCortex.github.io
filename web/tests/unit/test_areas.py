"""Explicit area registration and unchanged V7 transport with owned fixtures."""

import importlib
from dataclasses import replace
from io import BytesIO
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlsplit

import pytest
import site_settings
from area_routers import discover_routers
from conftest import area_app
from fastapi.testclient import TestClient
from fixtures.v7_fixture import (
    ADAPTERS,
    COMPONENTS,
    ERROR,
    HEALTH,
    REQUESTS,
    USAGE,
    fixture_v7,
)



@pytest.fixture
def real_settings():
    """Build the relay test app with the Palimpsest and LinchMoot backends only."""
    read_config = site_settings.load_config

    def relay_config(path):
        config = read_config(path)
        areas = [area for area in config["areas"] if area["id"] in {"palimpsest", "linchmoot"}]
        return {**config, "areas": areas}

    with patch.object(site_settings, "load_config", relay_config):
        return site_settings.load_settings()
EMPTY_USAGE = {"ok": True, "rows": [], "returned": 0, "available": 0, "offset": 0, "complete": True, "next_offset": None}


def test_global_and_area_routes_share_one_app(area_settings, app_settings):
    app = area_app(area_settings, app_settings)
    assert set(app.openapi()["paths"]) == {
        "/health", "/api/client-log", "/api/palimpsest/summary",
        "/api/palimpsest/component-health", "/api/palimpsest/adapter-status",
        "/api/palimpsest/claude/context-sessions", "/api/palimpsest/agent/usage-daily",
    }
    client = TestClient(app)
    assert client.get("/health").status_code == 200
    response = client.get("/api/palimpsest/summary")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "backend_unavailable"


@pytest.mark.parametrize("duplicate", ["id", "namespace"])
def test_duplicate_registration_stops_assembly_with_one_error(area_settings, duplicate):
    original = area_settings.areas[0]
    second = original if duplicate == "id" else replace(original, id="other")
    with patch("area_routers.log") as diagnostic, pytest.raises(ValueError, match="Duplicate area"):
        discover_routers(replace(area_settings, areas=(original, second)))
    errors = [call for call in diagnostic.call_args_list if call.args[1] == "error"]
    assert len(errors) == 1
    assert "reason=duplicate" in errors[0].args[0]


@pytest.mark.parametrize("route,payload", [
    ("summary", HEALTH), ("component-health", COMPONENTS), ("adapter-status", ADAPTERS),
    ("agent/usage-daily", USAGE),
])
def test_fixture_v7_transport_preserves_every_key_and_value(area_settings, app_settings, route, payload):
    with fixture_v7() as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        response = TestClient(app).get(f"/api/palimpsest/{route}")
    assert response.status_code == 200
    assert response.json() == {**payload, "relay_service_version": app.state.version}
    assert response.headers["X-Relay-Service-Version"] == app.state.version


def test_usage_read_sends_the_served_day_unchanged(area_settings, app_settings):
    with fixture_v7() as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        response = TestClient(app).get(
            "/api/palimpsest/agent/usage-daily",
            params={"offset": "100", "limit": "50", "agent_id": "fixture-agent"},
        )
    assert response.status_code == 200
    assert response.json() == {**USAGE, "relay_service_version": app.state.version}
    assert len(REQUESTS) == 2
    assert REQUESTS[0] == "/api/agent?view=usage-daily&limit=1"
    second = urlsplit(REQUESTS[1])
    assert second.path == "/api/agent"
    assert parse_qs(second.query) == {
        "view": ["usage-daily"],
        "from": [USAGE["rows"][0]["local_date"]],
        "to": [USAGE["rows"][0]["local_date"]],
        "offset": ["100"],
        "limit": ["50"],
        "agent_id": ["fixture-agent"],
    }


def test_usage_read_without_a_served_day_answers_the_error_envelope(area_settings, app_settings):
    with fixture_v7(payloads={"/api/agent?view=usage-daily": EMPTY_USAGE}) as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        response = TestClient(app).get("/api/palimpsest/agent/usage-daily")
    assert response.status_code == 503
    assert response.json() == {
        "error": {"code": "day_unavailable", "message": "Palimpsest V7 serves no usage day yet; retry after V7 records one."},
        "relay_service_version": app.state.version,
    }
    assert response.headers["X-Relay-Service-Version"] == app.state.version
    assert REQUESTS == ["/api/agent?view=usage-daily&limit=1"]


def test_usage_read_refuses_a_parameter_the_provider_does_not_accept(area_settings, app_settings):
    with fixture_v7() as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        response = TestClient(app).get("/api/palimpsest/agent/usage-daily", params={"from": "2026-11-01"})
    assert response.status_code == 400
    assert response.json() == {
        "error": {
            "code": "InvalidArgument",
            "message": "from not accepted here; accepted: agent_id, agent_label, attribution_states, limit, offset, source.",
        },
        "relay_service_version": app.state.version,
    }
    assert REQUESTS == []


def test_v7_http_error_preserves_the_whole_body_and_logs_safe_context(area_settings, app_settings):
    with fixture_v7(status=500) as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        with patch("api.relay_contract.log") as diagnostic:
            response = TestClient(app).get("/api/palimpsest/summary")
    assert response.status_code == 500
    assert response.json() == {**ERROR, "relay_service_version": app.state.version}
    assert response.headers["X-Relay-Service-Version"] == app.state.version
    message, level = diagnostic.call_args.args
    assert level == "warning"
    assert f"target={backend}/api/health" in message
    assert "error_type=HTTPError" in message
    assert "reason=Internal Server Error" in message


def test_non_json_upstream_error_uses_the_site_envelope(area_settings, app_settings):
    with fixture_v7(status=502, raw=True) as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        app = area_app(settings, app_settings)
        response = TestClient(app).get("/api/palimpsest/summary")
    assert response.status_code == 502
    assert response.json() == {
        "error": {"code": "upstream_refused", "message": "Palimpsest V7 refused the request: 502 Bad Gateway."},
        "relay_service_version": app.state.version,
    }
    assert response.headers["X-Relay-Service-Version"] == app.state.version


def test_transport_failure_logs_target_type_and_safe_reason(area_settings, app_settings):
    app = area_app(area_settings, app_settings)
    cause = ConnectionRefusedError(111, "Connection refused")
    with patch("api.relay_contract.urlopen", side_effect=URLError(cause)), patch("api.relay_contract.log") as diagnostic:
        response = TestClient(app).get("/api/palimpsest/summary")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "backend_unavailable"
    message, level = diagnostic.call_args.args
    assert level == "warning"
    assert "target=http://127.0.0.1:1/api/health" in message
    assert "error_type=URLError" in message and "reason=Connection refused" in message


def test_http_refusal_closes_response_and_does_not_log_url_credentials(area_settings, app_settings):
    settings = replace(area_settings, areas=(replace(
        area_settings.areas[0], backend_url="http://fixture-user:fixture-password@127.0.0.1:1",
    ),))
    app = area_app(settings, app_settings)
    body = BytesIO(b'{"ok":false,"error":{"code":"internal_error","message":"fixture"}}')
    failure = HTTPError("http://127.0.0.1:1", 503, "untrusted reason", {}, body)
    with patch("api.relay_contract.urlopen", side_effect=failure), patch("api.relay_contract.log") as diagnostic:
        TestClient(app).get("/api/palimpsest/summary")
    assert body.closed
    messages = str(diagnostic.call_args_list)
    assert "fixture-user" not in messages and "fixture-password" not in messages
    assert "untrusted reason" not in messages
    assert "reason=Service Unavailable" in messages


def test_unexpected_failure_uses_foundation_envelope(area_settings, app_settings):
    app = area_app(area_settings, app_settings)
    app.state.areas = {}
    response = TestClient(app, raise_server_exceptions=False).get("/api/palimpsest/summary")
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"


def test_linchmoot_topics_relay_preserves_query_and_envelope(real_settings, app_settings):
    from fastapi.responses import JSONResponse

    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    app = area_app(replace(real_settings, areas=(linchmoot,)), app_settings)
    module = importlib.import_module("site_api_watch")
    payload = {"ok": True, "topics": [], "operator_topic": None, "returned": 0,
               "available": 0, "complete": True, "continuation": None}
    with patch.object(module, "read", return_value=JSONResponse(payload)) as upstream:
        response = TestClient(app).get("/api/linchmoot/thread/topics", params={"project_path": "/tmp/a & b", "limit": 3})
    assert response.status_code == 200
    assert response.json() == {**payload, "relay_service_version": app.state.version}
    assert upstream.call_args.args[1] == "/api/thread/topics?project_path=%2Ftmp%2Fa+%26+b&limit=3"


def test_static_only_areas_load_and_assemble_without_endpoints(area_settings, app_settings):
    loaded = site_settings.load_settings()
    by_id = {area.id: area for area in loaded.areas}
    assert {area_id: by_id[area_id].endpoints_dir for area_id in ("awlwrite", "library")} == {
        "awlwrite": None, "library": None,
    }
    static_area = site_settings.AreaSettings(id="weltline", display_name="WeltLine", route_namespace="/weltline")
    settings = replace(area_settings, areas=(area_settings.areas[0], static_area))
    with patch("area_routers.log") as diagnostic:
        app = area_app(settings, app_settings)
    paths = set(app.openapi()["paths"])
    assert not any(path.startswith("/api/weltline") for path in paths)
    assert "/api/palimpsest/summary" in paths
    completed = [call.args[0] for call in diagnostic.call_args_list if call.args[1] == "success"]
    assert completed and "static=['weltline']" in completed[0]
