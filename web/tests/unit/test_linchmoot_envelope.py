"""LinchMoot area envelope: relay stamping, own-data responses and the direct synapse_v33 reads."""

from __future__ import annotations

import json
from dataclasses import replace
from http.cookies import SimpleCookie
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from api.endpoints.linchmoot.operator_network import read_network_sockets
from conftest import area_app
from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
from pypostgres import DatabaseError, Page
from pyprocess import CommandResult

SESSION_COOKIE = "linchmoot_operator_session"
PAGE_ROW = {
    "items": [{"agent_id": "seat-a", "activity": "working"}],
    "returned": 1, "available": 5, "complete": False, "page": 1, "page_size": 1, "next_page": 2,
}


class FakeDatabase:
    """Stands in for the opened pypostgres database; records every statement it is asked to run."""

    def __init__(self, rows=None, page=None, error=None):
        self.rows, self.page, self.error, self.calls = rows or [], page, error, []

    def query(self, statement, sql, arguments):
        self.calls.append((statement, sql, arguments))
        if self.error:
            raise self.error
        return self.rows

    def query_page(self, statement, sql, arguments):
        self.calls.append((statement, sql, arguments))
        if self.error:
            raise self.error
        return self.page


def linchmoot_client(real_settings, app_settings, reader_secret=None) -> TestClient:
    linchmoot = replace(next(area for area in real_settings.areas if area.id == "linchmoot"), reader_secret=reader_secret)
    return TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings))


def signed_in(client: TestClient) -> TestClient:
    client.cookies.set(SESSION_COOKIE, "fixture-session", path="/")
    return client


def operator_confirmed(authenticated: bool = True):
    return patch("api.endpoints.linchmoot._direct.read_linchmoot", return_value=JSONResponse({"ok": True, "authenticated": authenticated}))


def test_network_sockets_require_operator_and_group_live_peers():
    output = (
        'tcp ESTAB 0 0 127.0.0.1:9100 127.0.0.1:45001 users:(("local-api",pid=8,fd=4),("local-api",pid=9,fd=4))\n'
        'udp ESTAB 0 0 [::1]:45002 [::1]:9100 users:(("local-api",pid=8,fd=5),("local-api",pid=8,fd=6))\n'
        'tcp ESTAB 0 0 192.0.2.2:45003 192.0.2.3:443\n'
        'tcp LISTEN 0 0 127.0.0.1:9100 0.0.0.0:* users:(("local-api",pid=8,fd=7))\n'
        'udp UNCONN 0 0 127.0.0.1:45005 0.0.0.0:* users:(("local-api",pid=8,fd=8))\n'
    )
    scope = {"type": "http", "app": SimpleNamespace(state=SimpleNamespace(version="test")), "headers": [], "query_string": b""}
    with patch("api.endpoints.linchmoot.operator_network.run_command", return_value=CommandResult(0, output, "")) as read:
        assert read_network_sockets(Request(scope)).status_code == 401
        read.assert_not_called()
        scope["headers"] = [(b"cookie", b"linchmoot_operator_session=fixture-session")]
        with operator_confirmed():
            response = read_network_sockets(Request(scope))
        assert response.status_code == 200
        assert response.headers["Cache-Control"] == "private, no-store"
        body = json.loads(response.body)
        assert body["unattributed"] == 1
        group, = body["rows"]
        assert group["application"] == "local-api"
        assert group["connection_count"] == 2
        assert [(row["pid"], row["protocol"], row["local"], row["remote"]) for row in group["sockets"]] == [
            (8, "TCP", "127.0.0.1:9100", "127.0.0.1:45001"),
            (8, "UDP", "[::1]:45002", "[::1]:9100"),
            (9, "TCP", "127.0.0.1:9100", "127.0.0.1:45001"),
        ]


def test_relayed_object_gains_relay_version_and_header_without_changing_keys(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    payload = {"ok": True, "items": [1, 2], "service_version": "upstream"}
    with patch("site_api_watch.read", return_value=JSONResponse(payload)):
        response = client.get("/api/linchmoot/tasks/7")
    version = client.app.state.version
    assert response.json() == {**payload, "relay_service_version": version}
    assert response.headers["X-Relay-Service-Version"] == version


def test_upstream_relay_version_is_preserved(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    payload = {"ok": True, "relay_service_version": "upstream-slot"}
    with patch("site_api_watch.read", return_value=JSONResponse(payload)):
        response = client.get("/api/linchmoot/tasks/7")
    assert response.json() == payload
    assert response.headers["X-Relay-Service-Version"] == client.app.state.version


def test_array_body_is_unwrapped_and_gets_the_header_only(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch("site_api_watch.read", return_value=JSONResponse([{"a": 1}])):
        response = client.get("/api/linchmoot/tasks/7")
    assert response.json() == [{"a": 1}]
    assert response.headers["X-Relay-Service-Version"] == client.app.state.version


def test_stamping_keeps_the_session_cookie_the_relay_sets(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    granted = SimpleCookie()
    granted.load("operator_session=granted-value")
    with patch("site_api_watch.call_linchmoot", return_value=(JSONResponse({"ok": True, "csrf_token": "t"}), granted)):
        response = client.post("/api/linchmoot/operator/session", json={"operator_token": "fixture-token"})
    assert response.json()["relay_service_version"] == client.app.state.version
    assert client.cookies.get(SESSION_COOKIE) == "granted-value"


def test_relay_generated_error_carries_the_relay_version(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    response = client.get("/api/linchmoot/tasks", params={"view": "nonexistent"})
    assert response.status_code == 400
    body = response.json()
    assert body["error"]["code"] == "view_not_found"
    assert body["relay_service_version"] == client.app.state.version
    assert "service_version" not in body


def test_own_data_route_carries_service_version_and_no_relay_version(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch("site_api_watch.scan_mcp_servers", return_value=[]):
        response = client.get("/api/linchmoot/mcp-servers")
    assert response.json() == {
        "service_version": client.app.state.version, "ok": True, "servers": [], "returned": 0,
        "available": 0, "complete": True,
    }
    assert "X-Relay-Service-Version" not in response.headers


def test_direct_read_without_a_session_is_401_before_any_database_access(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader")
    with patch("api.endpoints.linchmoot._direct.get_db") as database:
        response = client.get("/api/linchmoot/agents", params={"view": "activity"})
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "authentication_required"
    assert response.json()["service_version"] == client.app.state.version
    database.assert_not_called()


def test_direct_read_with_an_unconfirmed_session_is_401(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    with operator_confirmed(authenticated=False), patch("api.endpoints.linchmoot._direct.get_db") as database:
        response = client.get("/api/linchmoot/agents", params={"view": "activity"})
    assert response.status_code == 401
    database.assert_not_called()


@pytest.mark.parametrize("params", [
    {"view": "activity", "page_size": "0"},
    {"view": "activity", "page_size": "201"},
    {"view": "activity", "page": "0"},
    {"view": "activity", "page": "x"},
    {"view": "activity", "activity": " "},
])
def test_direct_read_refuses_out_of_range_parameters_with_400(real_settings, app_settings, params):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    response = client.get("/api/linchmoot/agents", params=params)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_parameter"


def test_direct_read_refuses_a_parameter_the_view_does_not_take(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    response = client.get("/api/linchmoot/thread", params={"view": "messages_read", "filter": "mine"})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "InvalidArgument"


@pytest.mark.parametrize("route, view", [("thread", "messages_read"), ("agents", "activity")])
def test_filter_and_order_are_refused_by_name_before_any_database_access(real_settings, app_settings, route, view):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    with patch("api.endpoints.linchmoot._direct.get_db") as database:
        response = client.get(f"/api/linchmoot/{route}", params={"view": view, "filter": "mine", "order": "asc"})
    assert response.status_code == 400
    error = response.json()["error"]
    assert error["code"] == "InvalidArgument"
    assert error["message"].startswith("filter and order not available")
    database.assert_not_called()


def test_the_removed_task_matrix_is_a_view_not_found_envelope(real_settings, app_settings):
    client = linchmoot_client(real_settings, app_settings)
    with patch("api.relay_contract.urlopen") as upstream:
        response = client.get("/api/linchmoot/tasks", params={"view": "matrix", "project_path": "/p"})
    assert response.status_code == 400
    error = response.json()["error"]
    assert error["code"] == "view_not_found"
    assert error["message"] == "view must be one of attention, filters, lanes, list."
    upstream.assert_not_called()


def test_activity_page_returns_the_sql_row_unchanged_with_service_version(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    database = FakeDatabase(rows=[PAGE_ROW])
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db", return_value=database):
        response = client.get("/api/linchmoot/agents", params={"view": "activity", "activity": "working", "page_size": "1"})
    assert response.status_code == 200
    assert response.json() == {"service_version": client.app.state.version, **PAGE_ROW}
    statement, _, arguments = database.calls[0]
    assert statement == "fn_agent_activity_page"
    assert arguments == (None, "working", 1, 1)
    assert "X-Relay-Service-Version" not in response.headers


def test_thread_messages_page_binds_topic_and_project(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    database = FakeDatabase(rows=[PAGE_ROW])
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db", return_value=database):
        response = client.get("/api/linchmoot/thread", params={
            "view": "messages_read", "project_path": "/p", "topic": "t", "page": "2", "page_size": "10",
        })
    assert response.status_code == 200
    assert database.calls[0][0] == "fn_thread_messages_page"
    assert database.calls[0][2] == ("/p", "t", 2, 10)


def test_agent_detail_returns_page_rows_with_sql_counts(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    row = {"agent_id": "seat-a", "claimed_task_count": 3}
    database = FakeDatabase(page=Page([row], 1, 1, True))
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db", return_value=database):
        response = client.get("/api/linchmoot/agents", params={"view": "detail", "id": "seat-a"})
    assert response.status_code == 200
    assert response.json() == {
        "service_version": client.app.state.version, "rows": [row], "returned": 1, "available": 1, "complete": True,
    }
    assert database.calls[0][2] == ("seat-a",)


def test_agent_detail_for_an_unknown_agent_is_404(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    database = FakeDatabase(page=Page([], 0, 0, True))
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db", return_value=database):
        response = client.get("/api/linchmoot/agents", params={"view": "detail", "id": "missing-seat"})
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"


def test_agent_detail_requires_an_id(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    response = client.get("/api/linchmoot/agents", params={"view": "detail"})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "parameter_required"


def test_database_failure_is_a_503_envelope_not_an_empty_page(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    database = FakeDatabase(error=DatabaseError())
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db", return_value=database):
        response = client.get("/api/linchmoot/agents", params={"view": "activity"})
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "view_unavailable"
    assert "items" not in response.json()


def test_unconfigured_reader_is_a_503_that_names_the_setting(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings))
    with operator_confirmed(), patch("api.endpoints.linchmoot._direct.get_db") as database:
        response = client.get("/api/linchmoot/agents", params={"view": "activity"})
    assert response.status_code == 503
    assert "reader_secret" in response.json()["error"]["message"]
    database.assert_not_called()


def test_unreachable_session_check_fails_closed_with_503(real_settings, app_settings):
    client = signed_in(linchmoot_client(real_settings, app_settings, reader_secret="linchmoot/fixture-reader"))
    unavailable = JSONResponse({"error": {"code": "backend_unavailable", "message": "LinchMoot is unavailable."}}, status_code=503)
    with patch("api.endpoints.linchmoot._direct.read_linchmoot", return_value=unavailable):
        response = client.get("/api/linchmoot/agents", params={"view": "activity"})
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "backend_unavailable"
