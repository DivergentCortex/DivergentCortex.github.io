"""Exercise chart transport against the declared fixture, never invented V7 data."""

from dataclasses import replace
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen

import pytest
from conftest import area_app as live_area_app
from fastapi.testclient import TestClient
from fixtures.chart_fixture import DAILY, HOURLY, MODELS, PROVIDERS, chart_backend
from fixtures.chart_usage_fixture import router


def area_app(settings, app_settings):
    app = live_area_app(settings, app_settings)
    app.include_router(router, prefix="/api/palimpsest")
    assert set(app.openapi()["paths"]) == {
        "/health", "/api/client-log", "/api/palimpsest/summary",
        "/api/palimpsest/component-health", "/api/palimpsest/adapter-status",
        "/api/palimpsest/claude/context-sessions", "/api/palimpsest/agent/usage-daily",
        "/api/palimpsest/usage/daily-providers", "/api/palimpsest/usage/day-provider-models",
        "/api/palimpsest/usage/model-daily", "/api/palimpsest/usage/model-hourly",
    }
    return app

CASES = [
    ("daily-providers?from=2026-09-01&to=2026-10-31", PROVIDERS,
     {"from": ["2026-09-01"], "to": ["2026-10-31"]}),
    ("day-provider-models?local_date=2026-10-01&provider=anthropic&limit=12", MODELS,
     {"local_date": ["2026-10-01"], "provider": ["anthropic"], "limit": ["12"]}),
    ("model-daily?exact_model=fixture-model", DAILY, {"exact_model": ["fixture-model"]}),
    ("model-hourly?exact_model=fixture-model&local_date=2026-10-02", HOURLY,
     {"exact_model": ["fixture-model"], "local_date": ["2026-10-02"]}),
]


@pytest.mark.parametrize("path,payload,parameters", CASES)
def test_chart_route_preserves_rows_fields_and_parameters(area_settings, app_settings, path, payload, parameters):
    import json

    with chart_backend() as backend:
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        response = TestClient(area_app(settings, app_settings)).get("/api/palimpsest/usage/" + path)
        with urlopen(backend + "/fixture/requests") as reading:
            requests = json.load(reading)
    assert response.status_code == 200
    assert response.json() == payload
    assert parse_qs(urlsplit(requests[-1]).query) == parameters


@pytest.mark.parametrize("path", [
    "day-provider-models", "model-daily", "model-hourly",
    "day-provider-models?local_date=wrong&provider=a",
    "day-provider-models?local_date=2026-10-01&provider=a&limit=0",
])
def test_chart_invalid_selection_fails_without_upstream_read(area_settings, app_settings, path):
    from unittest.mock import patch

    app = area_app(area_settings, app_settings)
    with patch("api.relay_contract.urlopen") as upstream:
        response = TestClient(app).get("/api/palimpsest/usage/" + path)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_request"
    upstream.assert_not_called()


@pytest.mark.parametrize("mode,status,code", [("unavailable", 404, "not_found"), ("error", 500, "internal_error")])
def test_chart_route_preserves_truthful_upstream_refusal(area_settings, app_settings, mode, status, code):
    with chart_backend() as backend:
        with urlopen(backend + "/fixture/state/" + mode):
            pass
        settings = replace(area_settings, areas=(replace(area_settings.areas[0], backend_url=backend),))
        response = TestClient(area_app(settings, app_settings)).get("/api/palimpsest/usage/daily-providers")
    assert response.status_code == status
    assert response.json()["error"]["code"] == code
