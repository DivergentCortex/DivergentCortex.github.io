"""Website tests: the site reads web/config/site.json, owns its endpoints, and runs on Foundation.

The in-process tests exercise the shipped website. The live tests use the
live_sites fixture: two copies of the website in temporary site roots, each
started through its own run.py on its own free port against the same Foundation.
One copy keeps the default foundation.dir; the other relocates Foundation by
changing only that one setting and carries a module named `service`, to prove a
site's own top-level names cannot shadow Foundation.

Run with run_site_tests.sh, which sets PYTHONPATH to the canonical module root,
Foundation's backend and this website directory.
"""

from __future__ import annotations

import importlib
import json
from pathlib import Path
from unittest.mock import patch

import fastapi
import pytest
from fastapi.testclient import TestClient
from fixtures.live_site_fixture import FIXTURE_VERSION, LiveSite, find_process, ready
from pyconfig import load_config
from pypaths import resolve_path
from pyversion import get_version_string
from site_settings import CONFIG_FILE, WebSettings, load_settings
from visage_foundation import AppSettings, create_app, load_site_routers


def test_site_entry_import_is_inert_and_factory_initializes_once() -> None:
    with (
        patch("pylogger.init_log") as initialize_log,
        patch("pyprocess.set_process_name") as name_process,
        patch("site_settings.load_settings") as read_settings,
        patch("visage_foundation.create_app") as assemble,
    ):
        entry = importlib.reload(importlib.import_module("main"))
        for operation in (initialize_log, name_process, read_settings, assemble):
            operation.assert_not_called()
        assert not hasattr(entry, "app")
        assert entry.build_app() is assemble.return_value
        initialize_log.assert_called_once_with(
            read_settings.return_value.log_file, target_name="pyprocess"
        )
        name_process.assert_called_once_with(read_settings.return_value.service_name)
        assemble.assert_called_once()
    print(f"Foundation interpreter FastAPI version={fastapi.__version__}")


def test_settings_resolve_against_the_web_directory_not_the_cwd(
    real_settings: WebSettings, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.chdir(tmp_path)

    moved_cwd = load_settings()

    assert moved_cwd == real_settings
    assert Path(real_settings.foundation_uvicorn).is_file()
    assert Path(real_settings.endpoints_dir) == Path(real_settings.web_dir) / "api" / "endpoints"
    assert Path(real_settings.logs_dir) == Path(real_settings.site_root) / "logs"
    assert Path(real_settings.log_file) == Path(real_settings.logs_dir) / "srv.api.log"
    assert Path(real_settings.launcher_log_file) == Path(real_settings.logs_dir) / "srv.launcher.log"
    configured_changelog = load_config(str(Path(real_settings.web_dir) / CONFIG_FILE))["paths"]["changelog"]
    assert Path(real_settings.version_path) == Path(resolve_path(real_settings.web_dir, configured_changelog))
    assert Path(real_settings.version_path).is_file()
    assert Path(real_settings.modules_python) == Path(real_settings.site_root) / "_modules" / "py"


def test_missing_setting_names_the_file_and_the_key(tmp_path: Path) -> None:
    web = tmp_path / "web"
    (web / "config").mkdir(parents=True)
    (web / CONFIG_FILE).write_text(json.dumps({"site": {"name": "x", "context": "y"}}), encoding="utf-8")

    with pytest.raises(KeyError, match=r"Missing setting paths\.site_root"):
        load_settings(str(web))


def test_baseline_mounts_health_once_from_the_site_endpoints(
    real_settings: WebSettings, app_settings: AppSettings
) -> None:
    routers = load_site_routers(real_settings.endpoints_dir)
    app = create_app(app_settings, lambda: routers)
    health_routes = [route for router in routers for route in router.routes if route.path == "/health"]
    assert len(health_routes) == 1
    served_endpoints = []

    @app.middleware("http")
    async def capture_served_endpoint(request, call_next):
        response = await call_next(request)
        served_endpoints.append(request.scope["endpoint"])
        return response

    body = TestClient(app).get("/health").json()
    assert served_endpoints == [health_routes[0].endpoint]
    endpoint = served_endpoints[0]
    assert endpoint.__module__ == "site_api_health"
    assert Path(endpoint.__code__.co_filename) == Path(real_settings.endpoints_dir) / "health.py"
    assert set(app.openapi()["paths"]) == {"/health", "/api/client-log"}
    print(f"Mounted /health once: module={endpoint.__module__}, file={endpoint.__code__.co_filename}")
    assert set(body) == {"status", "service", "version", "service_version"}
    assert body["status"] == "ok"
    assert body["service"] == real_settings.service_name
    assert body["version"] == app.state.version
    assert body["version"] != "1.0.0"


def test_health_logs_verified_outcome_and_local_failure(
    real_settings: WebSettings, app_settings: AppSettings
) -> None:
    app = create_app(app_settings, lambda: load_site_routers(real_settings.endpoints_dir))
    client = TestClient(app)
    client.get("/health").raise_for_status()
    del app.state.version

    with pytest.raises(AttributeError):
        client.get("/health")

    records = [
        line
        for path in Path(app_settings.log_file).parent.glob("srv.api_*.log")
        for line in path.read_text(encoding="utf-8").splitlines()
        if 'component="read_health"' in line
    ]
    assert len(records) == 4
    assert "Health probe requested" in records[0]
    assert f"status=ok, version={app.version}, duration_ms=" in records[1]
    assert "Health probe requested" in records[2]
    assert "Health probe failed" in records[3]
    assert "error_type=AttributeError, duration_ms=" in records[3]
    assert 'type="3"' in records[3]


@pytest.mark.parametrize("site_name", ["default_foundation", "relocated_foundation"])
def test_copied_site_starts_and_serves_health_from_its_own_endpoints(
    live_sites: dict[str, LiveSite], site_name: str
) -> None:
    site = live_sites[site_name]
    health = json.loads(ready(f"{site.settings.api_url}/health"))
    schema = json.loads(ready(f"{site.settings.api_url}/openapi.json"))

    assert set(health) == {"status", "service", "version", "service_version"}
    assert health["status"] == "ok"
    assert health["service"] == site.settings.service_name
    assert health["version"] == schema["info"]["version"]
    assert health["service_version"] == health["version"]
    paths = set(schema["paths"])
    assert {"/health", "/api/client-log", "/api/palimpsest/summary",
            "/api/palimpsest/component-health", "/api/palimpsest/adapter-status",
            "/api/synapse/agents"} <= paths
    assert all(path == "/health" or path == "/api/client-log"
               or path.startswith(("/api/palimpsest/", "/api/synapse/", "/api/telemetry/")) for path in paths)
    assert list(schema["paths"]["/health"]) == ["get"]
    loaded = [
        line
        for log_file in Path(site.settings.logs_dir).glob("srv.api_*.log")
        for line in log_file.read_text(encoding="utf-8").splitlines()
        if "Loading site route modules from" in line
    ]
    palimpsest = next(area for area in site.settings.areas if area.id == "palimpsest")
    assert any(str(Path(site.settings.endpoints_dir)) in line for line in loaded)
    assert any(str(Path(palimpsest.endpoints_dir)) in line for line in loaded)
    print(f"{site_name}: foundation={site.settings.foundation_dir}, url={site.settings.api_url}, health={health}")
    print(loaded[0])


@pytest.mark.parametrize("site_name", ["default_foundation", "relocated_foundation"])
def test_each_site_process_carries_its_service_name(live_sites: dict[str, LiveSite], site_name: str) -> None:
    service = live_sites[site_name].settings.service_name
    api = find_process(service)
    launcher = find_process(f"{service}-launcher")

    assert api is not None and launcher is not None
    assert api[1] == service[:15]
    assert launcher[1] == f"{service}-launcher"[:15]
    assert api[0] != launcher[0]
    for pid, comm, cmdline in (launcher, api):
        print(f"{site_name}: pid={pid} comm={comm} cmdline={cmdline}")


def test_the_two_sites_are_independent(live_sites: dict[str, LiveSite]) -> None:
    first = live_sites["default_foundation"]
    second = live_sites["relocated_foundation"]

    assert first.settings.api_port != second.settings.api_port
    assert first.settings.logs_dir != second.settings.logs_dir
    assert first.settings.foundation_dir != second.settings.foundation_dir
    assert (Path(second.settings.web_dir) / "service.py").is_file()
    assert not (second.root / "foundation").exists()


@pytest.mark.parametrize("site_name", ["default_foundation", "relocated_foundation"])
def test_site_version_and_flat_log_inventory(live_sites: dict[str, LiveSite], site_name: str) -> None:
    site = live_sites[site_name]
    health = json.loads(ready(f"{site.settings.api_url}/health"))
    expected = get_version_string(path=site.settings.version_path, default="unavailable")
    assert expected == (FIXTURE_VERSION if site_name == "default_foundation" else "unavailable")
    assert health["version"] == expected
    logs = Path(site.settings.logs_dir)
    assert logs == site.root / "logs"
    inventory = (logs / "README.md").read_text()
    files = sorted(file.name for file in logs.iterdir())
    assert len(list(logs.glob("srv.api_*.log"))) == 1
    assert len(list(logs.glob("srv.launcher_*.log"))) == 1
    assert not (Path(site.settings.runtime_dir) / "logs").exists()
    assert all(name == "README.md" or name.startswith(("srv.api", "srv.launcher")) for name in files)
    assert all(name in inventory for name in (
        "srv.api.log", "srv.launcher.log", "srv.api.log.lock", "srv.launcher.log.lock"
    ))
    assert (site.root / ".gitignore").read_text() == "logs/*\n!logs/README.md\n"
    print(f"{site_name}: changelog={site.settings.version_path}, expected_version={expected}, logs={files}")


@pytest.mark.parametrize("site_name", ["default_foundation", "relocated_foundation"])
def test_live_unknown_path_uses_shared_error_contract(live_sites: dict[str, LiveSite], site_name: str) -> None:
    from urllib.error import HTTPError
    from urllib.request import urlopen

    site = live_sites[site_name]
    with pytest.raises(HTTPError) as caught:
        urlopen(f"{site.settings.api_url}/missing", timeout=1)
    with caught.value as response:
        assert response.code == 404
        body = json.loads(response.read())
    assert body == {"error": {"code": "not_found", "message":
                    "No resource at GET /missing. Check the route against GET /openapi.json."}}
    errors = [line for file in Path(site.settings.logs_dir).glob("srv.api_*.log")
              for line in file.read_text().splitlines() if "code=not_found" in line]
    assert len(errors) == 1 and 'type="3"' in errors[0]
    print(f"{site_name}: GET /missing status=404 body={body}, error_records={len(errors)}")
