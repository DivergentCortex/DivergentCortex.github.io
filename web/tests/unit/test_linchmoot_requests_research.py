"""LinchMoot deferral request and research reads: operator relay, forwarded parameters, refusals and the stamped envelope."""

from __future__ import annotations

from dataclasses import replace
from unittest.mock import patch

import pytest
from conftest import area_app
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

REQUESTS_READ = "site_api_deferral_requests.read_linchmoot"
RESEARCH_READ = "site_api_research.read_linchmoot"
PROJECT = "/home/example/project"


def linchmoot_client(real_settings, app_settings) -> TestClient:
    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    return TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings))


def test_deferral_requests_relay_the_operator_session_and_stamp_the_relay_version(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    payload = {"ok": True, "items": [{"request_id": 4}]}
    with patch(REQUESTS_READ, return_value=JSONResponse(payload)) as read:
        response = client.get("/api/linchmoot/requests", params={"view": "deferral", "project_path": PROJECT})
    assert response.status_code == 200
    assert response.json() == {**payload, "relay_service_version": client.app.state.version}
    assert response.headers["X-Relay-Service-Version"] == client.app.state.version
    assert read.call_args.args[1:] == ("/api/task-deferral-requests", [("project_path", PROJECT)])
    assert read.call_args.kwargs == {"operator": True}


def test_deferral_requests_default_to_the_deferral_view(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch(REQUESTS_READ, return_value=JSONResponse({"ok": True})) as read:
        response = client.get("/api/linchmoot/requests", params={"project_path": PROJECT})
    assert response.status_code == 200
    assert read.call_args.args[1] == "/api/task-deferral-requests"


@pytest.mark.parametrize(("params", "status", "code"), [
    ({"view": "deferral"}, 400, "parameter_required"),
    ({"view": "pending", "project_path": PROJECT}, 400, "view_not_found"),
    ({"view": "deferral", "project_path": PROJECT, "limit": "5"}, 400, "InvalidArgument"),
])
def test_deferral_requests_refuse_a_bad_request_before_linchmoot_is_called(real_settings, app_settings, params, status, code):
    client = linchmoot_client(real_settings, app_settings)
    with patch(REQUESTS_READ) as read:
        response = client.get("/api/linchmoot/requests", params=params)
    assert response.status_code == status
    assert response.json()["error"]["code"] == code
    read.assert_not_called()


def test_deferral_requests_keep_linchmoots_refusal_status(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    refusal = JSONResponse({"detail": "Operator session required"}, status_code=403)
    with patch(REQUESTS_READ, return_value=refusal):
        response = client.get("/api/linchmoot/requests", params={"view": "deferral", "project_path": PROJECT})
    assert response.status_code == 403
    assert response.json() == {"detail": "Operator session required", "relay_service_version": client.app.state.version}


def test_research_search_forwards_every_filter_and_the_operator_session(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    page = {"ok": True, "rows": [{"research_id": 128}], "returned": 1, "available": 10, "complete": False}
    with patch(RESEARCH_READ, return_value=JSONResponse(page)) as read:
        response = client.get("/api/linchmoot/research", params={"project_path": PROJECT, "limit": "2", "offset": "4"})
    assert response.status_code == 200
    assert response.json() == {**page, "relay_service_version": client.app.state.version}
    assert read.call_args.args[1:] == ("/api/research", [("project_path", PROJECT), ("limit", "2"), ("offset", "4")])
    assert read.call_args.kwargs == {"operator": True}


def test_research_record_reads_the_id_path_with_its_revision(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch(RESEARCH_READ, return_value=JSONResponse({"ok": True, "research_id": 128})) as read:
        response = client.get("/api/linchmoot/research", params={"id": "128", "revision_seq": "0", "project_path": PROJECT})
    assert response.status_code == 200
    assert read.call_args.args[1:] == ("/api/research/128", [("revision_seq", "0"), ("project_path", PROJECT)])
    assert read.call_args.kwargs == {"operator": True}


@pytest.mark.parametrize(("params", "code"), [
    ({"id": "abc"}, "invalid_id"),
    ({"id": "0"}, "invalid_id"),
    ({"id": "128", "view": "search"}, "InvalidArgument"),
    ({"id": "128", "limit": "5"}, "InvalidArgument"),
    ({"view": "tags"}, "view_not_found"),
    ({"view": "search", "revision_seq": "0"}, "InvalidArgument"),
])
def test_research_refuses_a_bad_request_before_linchmoot_is_called(real_settings, app_settings, params, code):
    client = linchmoot_client(real_settings, app_settings)
    with patch(RESEARCH_READ) as read:
        response = client.get("/api/linchmoot/research", params=params)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == code
    read.assert_not_called()
