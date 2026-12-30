"""Quota gate relay: the operator session and CSRF header go upstream, bodies and refusals come back unchanged."""

from __future__ import annotations

import io
import json
from dataclasses import replace
from typing import Self
from unittest.mock import patch
from urllib.error import HTTPError

import pytest
from conftest import area_app
from fastapi.testclient import TestClient

SITE_SESSION_COOKIE = "linchmoot_operator_session"
QUOTA_PATH = "/api/settings/quota-gate"
QUOTA_READ = {
    "ok": True,
    "surfaces": ["claude", "codex"],
    "providers": ["anthropic", "openai"],
    "modes": ["enforce", "warn", "off"],
    "default_mode": "enforce",
    "settings": [{
        "key": "quota_gate.claude.anthropic",
        "value": "enforce",
        "scope": "global",
        "updated_at": None,
        "updated_by": None,
    }],
    "readings": [{
        "provider": "anthropic",
        "source": "palimpsest",
        "group_key": "usage",
        "bucket_key": "claude",
        "state": "ok",
        "used_percent": 12.5,
        "resets_at_epoch": 1764000000,
        "captured_ts_epoch": 1763999000,
        "is_capped": False,
        "stale": False,
        "capture_health": "current",
    }],
    "readings_error": None,
}
QUOTA_WRITE = {"surface": "claude", "provider": "anthropic", "mode": "warn"}
QUOTA_WRITE_RESULT = {
    "ok": True,
    "surface": "claude",
    "provider": "anthropic",
    "mode": "warn",
    "key": "quota_gate.claude.anthropic",
    "scope": "global",
}


class FakeHeaders:
    def get_all(self, _name: str) -> list[str]:
        return []


class FakeResponse:
    def __init__(self, body: bytes, status: int = 200) -> None:
        self._body = body
        self.status = status
        self.headers = FakeHeaders()

    def read(self, *_: object) -> bytes:
        return self._body

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *_: object) -> bool:
        return False


def refusal(status: int, body: bytes) -> HTTPError:
    return HTTPError(f"http://linchmoot{QUOTA_PATH}", status, "refused", {}, io.BytesIO(body))


def linchmoot_client(real_settings, app_settings) -> TestClient:
    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    return TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings))


def signed_in(client: TestClient) -> TestClient:
    client.cookies.set(SITE_SESSION_COOKIE, "fixture-session", path="/api/linchmoot")
    return client


def sent_headers(upstream) -> dict[str, str]:
    return {key.lower(): value for key, value in upstream.header_items()}


def test_quota_read_relays_the_upstream_body_with_the_operator_session(real_settings, app_settings) -> None:
    client = signed_in(linchmoot_client(real_settings, app_settings))
    captured = []

    def fake_urlopen(upstream, timeout=None):
        captured.append(upstream)
        return FakeResponse(json.dumps(QUOTA_READ).encode())

    with patch("site_api_watch.urlopen", side_effect=fake_urlopen):
        response = client.get("/api/linchmoot/settings/quota-gate", headers={"X-CSRF-Token": "fixture-csrf"})
    assert response.status_code == 200
    assert response.json() == {**QUOTA_READ, "relay_service_version": client.app.state.version}
    assert response.headers["X-Relay-Service-Version"] == client.app.state.version
    upstream = captured[0]
    assert upstream.full_url.endswith(QUOTA_PATH)
    assert upstream.get_method() == "GET"
    sent = sent_headers(upstream)
    assert sent["cookie"] == "operator_session=fixture-session"
    assert sent["x-csrf-token"] == "fixture-csrf"


def test_quota_write_forwards_the_body_and_the_operator_headers(real_settings, app_settings) -> None:
    client = signed_in(linchmoot_client(real_settings, app_settings))
    captured = []

    def fake_urlopen(upstream, timeout=None):
        captured.append(upstream)
        return FakeResponse(json.dumps(QUOTA_WRITE_RESULT).encode())

    with patch("site_api_watch.urlopen", side_effect=fake_urlopen):
        response = client.post(
            "/api/linchmoot/settings/quota-gate",
            json=QUOTA_WRITE,
            headers={"X-CSRF-Token": "fixture-csrf"},
        )
    assert response.status_code == 200
    assert response.json() == {**QUOTA_WRITE_RESULT, "relay_service_version": client.app.state.version}
    upstream = captured[0]
    assert upstream.get_method() == "POST"
    assert json.loads(upstream.data) == QUOTA_WRITE
    sent = sent_headers(upstream)
    assert sent["cookie"] == "operator_session=fixture-session"
    assert sent["x-csrf-token"] == "fixture-csrf"
    assert sent["content-type"] == "application/json"


def test_unsigned_quota_read_sends_no_cookie_and_relays_linchmoots_refusal(real_settings, app_settings) -> None:
    client = linchmoot_client(real_settings, app_settings)
    captured = []
    detail = {"detail": "Operator session required. Log in at POST /api/operator/session first."}

    def fake_urlopen(upstream, timeout=None):
        captured.append(upstream)
        raise refusal(401, json.dumps(detail).encode())

    with patch("site_api_watch.urlopen", side_effect=fake_urlopen):
        response = client.get("/api/linchmoot/settings/quota-gate")
    assert response.status_code == 401
    assert response.json() == {**detail, "relay_service_version": client.app.state.version}
    assert "cookie" not in sent_headers(captured[0])


def test_expired_session_refusal_keeps_status_and_body(real_settings, app_settings) -> None:
    client = signed_in(linchmoot_client(real_settings, app_settings))
    detail = {"detail": "Operator session expired."}
    with patch("site_api_watch.urlopen", side_effect=refusal(403, json.dumps(detail).encode())):
        response = client.post(
            "/api/linchmoot/settings/quota-gate",
            json=QUOTA_WRITE,
            headers={"X-CSRF-Token": "fixture-csrf"},
        )
    assert response.status_code == 403
    assert response.json() == {**detail, "relay_service_version": client.app.state.version}


def test_unknown_read_parameter_is_refused_before_the_upstream_call(real_settings, app_settings) -> None:
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with patch("site_api_watch.urlopen") as upstream:
        response = client.get("/api/linchmoot/settings/quota-gate", params={"limit": "1"})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "InvalidArgument"
    assert "limit" in response.json()["error"]["message"]
    upstream.assert_not_called()


def test_unknown_write_parameter_and_body_field_are_refused_before_the_upstream_call(
    real_settings, app_settings
) -> None:
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with patch("site_api_watch.urlopen") as upstream:
        response = client.post(
            "/api/linchmoot/settings/quota-gate",
            params={"limit": "1"},
            json={**QUOTA_WRITE, "mode_extra": "x"},
            headers={"X-CSRF-Token": "fixture-csrf"},
        )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "InvalidArgument"
    assert "limit" in response.json()["error"]["message"]
    assert "mode_extra" in response.json()["error"]["message"]
    upstream.assert_not_called()


@pytest.mark.parametrize(("route", "payload", "target", "expected"), [
    ("/settings/override", {"key": "fixture.count", "value": 5},
     "/api/settings/override", {"key": "fixture.count", "scope_type": "global", "value": 5}),
    ("/settings/dispatch/review", {"enabled": False},
     "/api/dispatch/fleet/review", {"enabled": False}),
    ("/settings/project/review_dispatch", {"project_path": "/work/project", "enabled": True},
     "/api/projects/review_dispatch", {"project_path": "/work/project", "enabled": True}),
])
def test_control_center_writes_use_the_fixed_operator_route(real_settings, app_settings, route, payload, target, expected):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with patch("site_api_watch.urlopen", return_value=FakeResponse(b'{"ok": true}')) as upstream:
        response = client.post(f"/api/linchmoot{route}", json=payload, headers={"X-CSRF-Token": "fixture-csrf"})
    assert response.status_code == 200
    request = upstream.call_args.args[0]
    assert request.full_url.endswith(target)
    assert json.loads(request.data) == expected
    assert sent_headers(request)["cookie"] == "operator_session=fixture-session"
    assert sent_headers(request)["x-csrf-token"] == "fixture-csrf"


def test_catalog_uses_the_site_session_without_a_proxy_cookie(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with patch("site_api_watch.urlopen", return_value=FakeResponse(b'{"ok": true, "groups": []}')) as upstream:
        response = client.get("/api/linchmoot/settings/catalog")
    assert response.status_code == 200
    request = upstream.call_args.args[0]
    assert request.full_url == "http://linchmoot.api.divergentcortex/settings?view=catalog"
    assert sent_headers(request)["cookie"] == "operator_session=fixture-session"


def test_grouped_hostname_receives_public_path_and_legacy_keeps_its_route(real_settings, app_settings):
    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    linchmoot = replace(
        linchmoot,
        backend_url="http://linchmoot.legacy.divergentcortex",
        grouped_backend_url="http://linchmoot.api.divergentcortex",
    )
    client = signed_in(TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings)))
    with patch("site_api_watch.urlopen", return_value=FakeResponse(b'{"ok": true}')) as upstream:
        assert client.get("/api/linchmoot/settings/catalog").status_code == 200
        assert client.get("/api/linchmoot/operator/session").status_code == 200
    grouped, legacy = (call.args[0] for call in upstream.call_args_list)
    assert grouped.full_url == "http://linchmoot.api.divergentcortex/settings?view=catalog"
    assert legacy.full_url == "http://linchmoot.legacy.divergentcortex/api/operator/session"
    assert sent_headers(grouped)["cookie"] == sent_headers(legacy)["cookie"] == "operator_session=fixture-session"


@pytest.mark.parametrize("authenticated", [True, False])
def test_operator_status_restores_grouped_cookie_only_for_valid_sessions(real_settings, app_settings, authenticated):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    upstream_body = json.dumps({"ok": True, "authenticated": authenticated}).encode()
    with patch("site_api_watch.urlopen", return_value=FakeResponse(upstream_body)):
        response = client.get("/api/linchmoot/operator/session")
    assert response.headers["Cache-Control"] == "no-store"
    cookies = response.headers.get_list("set-cookie")
    if authenticated:
        assert len(cookies) == 1
        assert cookies[0].startswith("operator_session=fixture-session;")
        assert "Path=/upstream/linchmoot/api/linchmoot" in cookies[0]
        assert "HttpOnly" in cookies[0]
        assert "SameSite=strict" in cookies[0]
    else:
        assert cookies == []


def test_advisor_send_preserves_recipient_and_csrf_without_project(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    payload = {"agent_id": "fixture-advisor", "body": "Fixture message"}
    with patch("site_api_watch.urlopen", return_value=FakeResponse(b'{"ok":true,"message_id":7}')) as upstream:
        response = client.post("/api/linchmoot/advisor/message", json=payload, headers={"X-CSRF-Token": "fixture-csrf"})
    assert response.json()["message_id"] == 7
    request = upstream.call_args.args[0]
    assert request.full_url == "http://linchmoot.legacy.divergentcortex/api/advisor/message"
    assert json.loads(request.data) == payload
    assert sent_headers(request)["cookie"] == "operator_session=fixture-session"
    assert sent_headers(request)["x-csrf-token"] == "fixture-csrf"


def test_project_setting_cannot_use_a_fleet_wide_target(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with patch("site_api_watch.urlopen") as upstream:
        response = client.post("/api/linchmoot/settings/project/review_dispatch", json={
            "project_path": "global", "enabled": False,
        })
    assert response.status_code == 400
    upstream.assert_not_called()
