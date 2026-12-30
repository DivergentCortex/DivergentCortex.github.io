"""The real LinchMoot read: refusals relayed unchanged, outage and unreadable-body branches, and the release when none is known."""

from __future__ import annotations

import io
from dataclasses import replace
from types import SimpleNamespace
from typing import Self
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import pytest
from api.endpoints.health import read_health
from conftest import area_app
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

URLOPEN = "api.relay_contract.urlopen"
PROJECT = "/home/example/project"
REQUESTS = "/api/linchmoot/requests"


class FakeResponse:
    """What urlopen yields for a 200: a context manager with a status and a readable body."""

    status = 200

    def __init__(self, body: bytes) -> None:
        self._body = body

    def read(self, *_: object) -> bytes:
        return self._body

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *_: object) -> bool:
        return False


def refusal(status: int, body: bytes) -> HTTPError:
    return HTTPError("http://linchmoot/api/task-deferral-requests", status, "refused", {}, io.BytesIO(body))


def linchmoot_client(real_settings, app_settings) -> TestClient:
    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    return TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings))


def get_requests(client: TestClient):
    return client.get(REQUESTS, params={"view": "deferral", "project_path": PROJECT})


def test_refusal_403_keeps_status_and_linchmoots_own_body(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    body = b'{"detail":"Operator session required. Log in at POST /api/operator/session first."}'
    with patch(URLOPEN, side_effect=refusal(403, body)):
        response = get_requests(client)
    assert response.status_code == 403
    assert response.json() == {
        "detail": "Operator session required. Log in at POST /api/operator/session first.",
        "relay_service_version": client.app.state.version,
    }
    assert response.headers["X-Relay-Service-Version"] == client.app.state.version


def test_refusal_422_keeps_status_and_the_validation_list(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    detail = [{"type": "missing", "loc": ["query", "project_path"], "msg": "Field required", "input": None}]
    with patch(URLOPEN, side_effect=refusal(422, b'{"detail":[{"type":"missing","loc":["query","project_path"],"msg":"Field required","input":null}]}')):
        response = get_requests(client)
    assert response.status_code == 422
    assert response.json()["detail"] == detail
    assert "error" not in response.json()


def test_refusal_with_a_body_that_is_not_json_gets_the_site_envelope(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch(URLOPEN, side_effect=refusal(403, b"<html>forbidden</html>")):
        response = get_requests(client)
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "upstream_refused"
    assert "403" in response.json()["error"]["message"]


@pytest.mark.parametrize("failure", [TimeoutError(), URLError("connection refused"), ConnectionResetError()])
def test_unreachable_linchmoot_is_503_backend_unavailable(real_settings, app_settings, failure):
    client = linchmoot_client(real_settings, app_settings)
    with patch(URLOPEN, side_effect=failure):
        response = get_requests(client)
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "backend_unavailable"


def test_a_200_body_that_is_not_json_is_502(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch(URLOPEN, return_value=FakeResponse(b"not json")):
        response = get_requests(client)
    assert response.status_code == 502
    assert response.json()["error"]["code"] == "upstream_invalid_response"


def test_a_200_body_is_relayed_with_the_relay_version(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch(URLOPEN, return_value=FakeResponse(b'{"ok":true,"items":[]}')):
        response = get_requests(client)
    assert response.status_code == 200
    assert response.json() == {"ok": True, "items": [], "relay_service_version": client.app.state.version}


def test_own_data_service_version_is_null_when_no_release_was_established(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    client.app.state.version = None
    with patch("site_api_watch.scan_mcp_servers", return_value=[]):
        response = client.get("/api/linchmoot/mcp-servers")
    assert response.json() == {
        "service_version": None, "ok": True, "servers": [], "returned": 0, "available": 0, "complete": True,
    }


def test_relayed_response_says_unknown_when_no_release_was_established(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    client.app.state.version = None
    with patch("site_api_deferral_requests.read_linchmoot", return_value=JSONResponse({"ok": True})):
        response = get_requests(client)
    assert response.json() == {"ok": True, "relay_service_version": "unknown"}
    assert response.headers["X-Relay-Service-Version"] == "unknown"
    assert "service_version" not in response.json()


def test_health_accepts_a_missing_release():
    request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(service_name="visage", version=None)))
    health = read_health(request)
    assert health.version is None
    assert health.service_version is None
