"""LinchMoot task detail reads: each requested include section keeps its upstream body unchanged."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import replace
from unittest.mock import patch

from conftest import area_app
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

TASK_RECORD = {"ok": True, "task": {"task_id": 7, "status": "reviewing"}}
STATUS_HISTORY = {
    "ok": True,
    "task_id": 7,
    "current_status": "reviewing",
    "lacks_recorded_authority": False,
    "status_history": [{
        "history_id": 3,
        "previous_status": "in_progress",
        "new_status": "reviewing",
        "actor_id": "seat-a",
        "rationale": "built",
        "revisit_trigger": None,
        "successor_task_id": None,
        "changed_at": "2026-11-24T08:00:00-08:00",
    }],
}
REVIEWS = {
    "ok": True,
    "task_id": 7,
    "reviews": [{
        "review_id": 11,
        "task_id": 7,
        "verdict": "PASS",
        "review_text": "verified",
        "model_used": "fixture",
        "artifact_path": None,
        "review_prompt": None,
        "runner_pid": None,
        "created_at": "2026-11-24T08:10:00-08:00",
        "reviewer_id": "huginn",
        "reviewer_persona": "huginn",
        "reviewer_provider": "fixture",
        "reviewer_project": "/project",
        "in_current_cycle": True,
    }],
}


def linchmoot_client(real_settings, app_settings) -> TestClient:
    linchmoot = next(area for area in real_settings.areas if area.id == "linchmoot")
    return TestClient(area_app(replace(real_settings, areas=(linchmoot,)), app_settings))


def upstream(bodies: dict[str, dict]) -> Callable[..., JSONResponse]:
    """Answer each requested LinchMoot path with its recorded body."""

    def read_linchmoot(_request, path: str, query=None, operator: bool = False) -> JSONResponse:
        return JSONResponse(bodies[path])

    return read_linchmoot


def test_status_history_section_keeps_the_upstream_body_and_served_row_keys(real_settings, app_settings) -> None:
    client = linchmoot_client(real_settings, app_settings)
    bodies = {"/api/tasks/7": TASK_RECORD, "/api/tasks/7/status-history": STATUS_HISTORY}
    with patch("site_api_tasks.read_linchmoot", side_effect=upstream(bodies)) as read:
        response = client.get("/api/linchmoot/tasks", params={"id": "7", "include": "status_history"})
    assert response.status_code == 200
    assert response.json() == {
        **TASK_RECORD,
        "status_history": STATUS_HISTORY,
        "relay_service_version": client.app.state.version,
    }
    assert read.call_args_list[1].args[1] == "/api/tasks/7/status-history"
    row = response.json()["status_history"]["status_history"][0]
    assert set(row) == {
        "history_id",
        "previous_status",
        "new_status",
        "actor_id",
        "rationale",
        "revisit_trigger",
        "successor_task_id",
        "changed_at",
    }


def test_reviews_section_keeps_the_upstream_body(real_settings, app_settings) -> None:
    client = linchmoot_client(real_settings, app_settings)
    bodies = {"/api/tasks/7": TASK_RECORD, "/api/tasks/7/reviews": REVIEWS}
    with patch("site_api_tasks.read_linchmoot", side_effect=upstream(bodies)) as read:
        response = client.get("/api/linchmoot/tasks", params={"id": "7", "include": "reviews"})
    assert response.status_code == 200
    assert response.json() == {
        **TASK_RECORD,
        "reviews": REVIEWS,
        "relay_service_version": client.app.state.version,
    }
    assert read.call_args_list[1].args[1] == "/api/tasks/7/reviews"
    assert response.json()["reviews"]["reviews"][0]["in_current_cycle"] is True


def test_unknown_include_names_the_offered_sections(real_settings, app_settings) -> None:
    client = linchmoot_client(real_settings, app_settings)
    response = client.get("/api/linchmoot/tasks", params={"id": "7", "include": "timeline"})
    assert response.status_code == 400
    assert response.json()["error"]["message"] == (
        "include must be a comma list of accountability, axon_operations, ledger, reviews, status_history."
    )
