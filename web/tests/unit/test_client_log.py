"""Browser beacon ingestion through the website endpoint."""

import importlib
from dataclasses import replace
from unittest.mock import patch

import pytest
from conftest import area_app
from fastapi.testclient import TestClient


@pytest.fixture
def client(real_settings, app_settings):
    app = area_app(replace(real_settings, areas=()), app_settings)
    return TestClient(app, raise_server_exceptions=False)


def test_beacon_is_ingested_unchanged(client):
    record = {"level": "error", "context": "site", "component": "panel", "source": "view", "line": 4,
              "target": "default", "message": "beacon marker", "data": {"key": "value"}}
    module = importlib.import_module("site_api_client_log")
    original = module.ingest_client_log
    with patch.object(module, "ingest_client_log", wraps=original) as ingest:
        response = client.post("/api/client-log", json=record, headers={"origin": "http://testserver"})
    assert response.status_code == 204 and response.content == b""
    assert ingest.call_args.args == (record,)
    assert ingest.call_args.kwargs["origin"] == "http://testserver"
    assert ingest.call_args.kwargs["host"] == "testserver"
    assert ingest.call_args.kwargs["body_length"] == len(response.request.content)


@pytest.mark.parametrize("body,headers,status,code", [
    (b"{", {}, 400, "client_log_invalid_json"),
    (b'{"level":"info","message":"' + b'x' * 180001 + b'"}', {}, 400, "client_log_too_large"),
    (b'[]', {}, 400, "client_log_invalid_record"),
    (b'{"level":"unknown"}', {}, 400, "client_log_invalid_level"),
    (b'{"level":"error"}', {"origin": "https://other.example"}, 403, "client_log_cross_origin"),
])
def test_refusals_are_error_envelopes(client, body, headers, status, code):
    response = client.post("/api/client-log", content=body, headers=headers)
    assert response.status_code == status
    assert response.json()["service_version"] is None
    assert response.json()["error"]["code"] == code
    assert "other.example" not in response.text


def test_ingestion_failure_is_not_success(client):
    module = importlib.import_module("site_api_client_log")
    with patch.object(module, "ingest_client_log", side_effect=RuntimeError("private diagnostic")):
        response = client.post("/api/client-log", json={"level": "error"})
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"
    assert "private diagnostic" not in response.text
