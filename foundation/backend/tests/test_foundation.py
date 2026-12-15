"""Foundation backend tests. No website directory exists in these tests.

Every router comes from a module written into pytest's temporary directory, and
the application is assembled from settings the test supplies, which is exactly
what a website does. Run with PYTHONPATH set to the canonical module root; see
index.md.
"""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path
from unittest.mock import patch

import pytest
import visage_foundation
from fastapi import APIRouter, HTTPException
from fastapi.testclient import TestClient
from pylogger import close_log, init_log
from pypaths import join_path
from visage_foundation import AppSettings, create_app, load_site_routers

ROUTE_MODULE = """
from fastapi import APIRouter

router = APIRouter()


@router.get("/api/probe")
def read_probe() -> dict[str, str]:
    return {"probe": "ok"}
"""

FORBIDDEN_LITERALS = ("web/", '"web"', "'web'", "VISAGE_SITE_ROOT", "@site", "site_api_dir")


@pytest.fixture(autouse=True)
def initialized_log(tmp_path: Path) -> Iterator[None]:
    init_log(join_path(tmp_path, "test.log"))
    yield
    close_log()


@pytest.fixture
def settings(tmp_path: Path) -> AppSettings:
    return AppSettings(
        service_name="probe-service",
        log_file=join_path(tmp_path, "logs", "api.log"),
        version_path=str(tmp_path),
        cors_origins=("http://127.0.0.1:5710",),
    )


@pytest.fixture
def endpoints(tmp_path: Path) -> Path:
    directory = tmp_path / "endpoints"
    directory.mkdir()
    (directory / "probe.py").write_text(ROUTE_MODULE, encoding="utf-8")
    return directory


def error_lines(settings: AppSettings) -> list[str]:
    return [
        line
        for path in Path(settings.log_file).parent.glob("api_*.log")
        for line in path.read_text(encoding="utf-8").splitlines()
        if 'type="3"' in line
    ]


def test_app_builds_with_no_website_directory(settings: AppSettings, endpoints: Path, tmp_path: Path) -> None:
    assert not (tmp_path / "web").exists()

    app = create_app(settings, lambda: load_site_routers(str(endpoints)))

    client = TestClient(app)
    assert client.get("/api/probe").json() == {"probe": "ok"}
    assert app.state.service_name == "probe-service"
    assert app.state.version is None
    assert app.version == "unavailable"
    assert app.title == "probe-service"


def test_app_mounts_nothing_the_website_did_not_supply(settings: AppSettings) -> None:
    app = create_app(settings, list)

    assert TestClient(app).get("/health").status_code == 404
    assert [route.path for route in app.routes if route.path.startswith("/api")] == []


def test_foundation_source_names_no_website(settings: AppSettings) -> None:
    package_dir = Path(visage_foundation.__file__).parent
    sources = sorted(package_dir.glob("*.py"))
    assert sources
    hits = [
        f"{source.name}: {literal}"
        for source in sources
        for literal in FORBIDDEN_LITERALS
        if literal in source.read_text(encoding="utf-8")
    ]
    assert hits == []


def test_site_loader_takes_routers_and_skips_the_rest(tmp_path: Path) -> None:
    (tmp_path / "good.py").write_text(ROUTE_MODULE, encoding="utf-8")
    (tmp_path / "no_router.py").write_text("VALUE = 1\n", encoding="utf-8")
    (tmp_path / "_private.py").write_text(ROUTE_MODULE, encoding="utf-8")

    routers = load_site_routers(str(tmp_path))

    assert len(routers) == 1


def test_loader_scans_only_the_directory_it_is_given(settings: AppSettings, endpoints: Path) -> None:
    (endpoints.parent / "obsolete.py").write_text(
        'raise RuntimeError("A directory above the one named must not be scanned")\n',
        encoding="utf-8",
    )
    (endpoints / "nested").mkdir()
    (endpoints / "nested" / "deeper.py").write_text(
        'raise RuntimeError("A nested directory must not be scanned")\n',
        encoding="utf-8",
    )

    app = create_app(settings, lambda: load_site_routers(str(endpoints)))

    assert TestClient(app).get("/api/probe").json() == {"probe": "ok"}


def test_site_loader_propagates_import_failure(tmp_path: Path) -> None:
    (tmp_path / "broken.py").write_text(
        'raise RuntimeError("endpoint import failed")\n', encoding="utf-8"
    )

    with pytest.raises(RuntimeError, match="endpoint import failed"):
        load_site_routers(str(tmp_path))


def test_cors_allows_the_configured_origin_only(settings: AppSettings, endpoints: Path) -> None:
    client = TestClient(create_app(settings, lambda: load_site_routers(str(endpoints))))

    allowed = client.get("/api/probe", headers={"Origin": "http://127.0.0.1:5710"})
    refused = client.get("/api/probe", headers={"Origin": "http://elsewhere.invalid"})

    assert allowed.headers["access-control-allow-origin"] == "http://127.0.0.1:5710"
    assert "access-control-allow-origin" not in refused.headers


@pytest.mark.parametrize(
    ("target", "operation"),
    [
        ("visage_foundation.app.get_version_string", "version_lookup"),
        ("visage_foundation.app.FastAPI", "application_initialization"),
        ("visage_foundation.app.FastAPI.add_middleware", "middleware_installation"),
        ("visage_foundation.app.FastAPI.include_router", "Router mounting failed"),
    ],
)
def test_assembly_failure_is_logged_once_and_propagated(
    settings: AppSettings, endpoints: Path, target: str, operation: str
) -> None:
    failure = RuntimeError("assembly probe failed")
    with patch(target, side_effect=failure), pytest.raises(RuntimeError) as caught:
        create_app(settings, lambda: load_site_routers(str(endpoints)))

    assert caught.value is failure
    errors = error_lines(settings)
    assert len(errors) == 1
    assert operation in errors[0]
    assert "error_type=RuntimeError" in errors[0]
    assert 'component="create_app"' in errors[0]
    assert "service=probe-service" in errors[0]


def test_import_failure_has_one_execution_owned_diagnostic(settings: AppSettings, tmp_path: Path) -> None:
    broken = tmp_path / "broken_endpoints"
    broken.mkdir()
    (broken / "broken.py").write_text('raise RuntimeError("endpoint import failed")\n', encoding="utf-8")

    with pytest.raises(RuntimeError, match="endpoint import failed"):
        create_app(settings, lambda: load_site_routers(str(broken)))

    errors = error_lines(settings)
    assert len(errors) == 1
    assert 'component="_import_router"' in errors[0]
    assert "Site endpoint import failed" in errors[0]
    assert "broken.py, module=site_api_broken, error_type=RuntimeError" in errors[0]


def test_discovery_failure_is_logged_once_and_zero_matches_are_valid(
    settings: AppSettings, tmp_path: Path
) -> None:
    assert load_site_routers(str(tmp_path)) == []
    failure = PermissionError("discovery probe failed")
    with (
        patch("visage_foundation.site_loader.Path.glob", side_effect=failure),
        pytest.raises(PermissionError) as caught,
    ):
        create_app(settings, lambda: load_site_routers(str(tmp_path)))

    assert caught.value is failure
    errors = error_lines(settings)
    assert len(errors) == 1
    assert 'component="load_site_routers"' in errors[0]
    assert "Site endpoint discovery failed" in errors[0]
    assert f"directory={tmp_path}, pattern=*.py" in errors[0]
    assert "error_type=PermissionError" in errors[0]


@pytest.mark.parametrize(
    ("path", "status", "code"),
    [
        ("/missing", 404, "not_found"),
        ("/explicit_missing", 404, "not_found"),
        ("/validated?limit=probe-input", 400, "InvalidArgument"),
        ("/explode", 500, "internal_error"),
        ("/forbidden", 403, "forbidden"),
        ("/structured_detail", 409, "conflict"),
    ],
)
def test_framework_errors_have_one_safe_envelope_and_error_record(
    settings: AppSettings, tmp_path: Path, path: str, status: int, code: str
) -> None:
    router = APIRouter()

    @router.get("/validated")
    def validated(limit: int) -> dict[str, int]:
        return {"limit": limit}

    @router.get("/explode")
    def explode() -> None:
        raise RuntimeError("probe-input")

    @router.get("/explicit_missing")
    def explicit_missing() -> None:
        raise HTTPException(404, "probe-input")

    @router.get("/forbidden")
    def forbidden() -> None:
        raise HTTPException(403, "Reader role required; request access.")

    @router.get("/structured_detail")
    def structured_detail() -> None:
        raise HTTPException(409, {"private": "probe-input"})

    assert not (tmp_path / "web").exists()
    app = create_app(settings, lambda: [router])
    documented = app.openapi()["paths"]["/validated"]["get"]["responses"]
    assert "422" not in documented
    assert "4XX" in documented
    response = TestClient(app, raise_server_exceptions=False).get(path)
    body = response.json()
    assert response.status_code == status
    assert set(body) == {"service_version", "error"}
    assert body["service_version"] is None
    assert set(body["error"]) == {"code", "message"}
    assert body["error"]["code"] == code
    assert isinstance(body["error"]["message"], str)
    assert "probe-input" not in response.text
    assert "Traceback" not in response.text
    if status == 404:
        assert body["error"]["message"] == (
            f"No resource at GET {path}. Check the route against GET /openapi.json."
        )
    if status == 400:
        assert body["error"]["message"].startswith("Request failed validation: query.limit ")
        assert body["error"]["message"].endswith("Correct the named field and retry.")
    if status == 500:
        assert body["error"]["message"] == (
            "The service failed while handling GET /explode. See the service log for the diagnostic."
        )
    errors = error_lines(settings)
    assert len(errors) == 1
    assert f"status={status}, code={code}, error_type=" in errors[0]
    assert "probe-input" not in errors[0]
    print(f"{path}: status={status}, body={body}, error_records={len(errors)}")


def test_endpoint_detail_is_verbose_while_batch_summaries_stay_info(endpoints: Path) -> None:
    with patch("visage_foundation.site_loader.log") as record:
        load_site_routers(str(endpoints))
    detail = [call.args for call in record.call_args_list
              if call.args[0].startswith(("Importing site endpoint", "Site endpoint router loaded:"))]
    assert len(detail) == 2
    assert all(level == "verbose" for _, level in detail)
    assert any("Site route modules loaded:" in message and level == "info"
               for message, level in (call.args for call in record.call_args_list))
