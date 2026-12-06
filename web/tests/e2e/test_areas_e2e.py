"""Prove real V7 area data and explicit unavailable/failure states in one runtime."""

from pypaths import add_module_path

add_module_path()

import json
from pathlib import Path

from fixtures.frontend_fixture import checked, free_port, response
from fixtures.live_site_fixture import make_site
from fixtures.v7_fixture import fixture_v7
from pyconfig import get_raw_environment, load_config, require_env
from pylogger import init_log, log
from pypaths import join_path
from pyprocess import ManagedProcessOptions, spawn_managed, wait_for
from site_settings import load_settings

SERVICE_SECONDS = 120
READY_SECONDS = 20


def verify_case(real, evidence: Path, mode: str, backend: str | None = None) -> None:
    evidence.mkdir()
    root = evidence / "site"
    web = make_site(real, root, relocate_foundation=False)
    config_file = web / "config" / "site.json"
    config = load_config(str(config_file))
    config["frontend"]["port"] = free_port()
    config["api"]["cors_origins"] = [f"http://127.0.0.1:{config['frontend']['port']}"]
    if backend is not None:
        config["areas"][0]["backend_url"] = backend
    config_file.write_text(json.dumps(config), encoding="utf-8")
    settings = load_settings(str(web))
    artifacts = evidence / "browser"
    artifacts.mkdir()
    environment = get_raw_environment()
    environment.update(PYTHONPATH=settings.modules_python, PYTHONDONTWRITEBYTECODE="1")
    frontend = join_path(real.foundation_dir, "frontend")
    checked(["npm", "run", "build", "--", "--config", str(web / "vite.config.ts"),
             "--outDir", str(evidence / "dist"), "--emptyOutDir"],
            environment, frontend, str(evidence / "build.txt"))
    chrome_port = free_port()
    commands = [
        ["python3", str(web / "run.py")],
        ["npm", "run", "dev", "--", "--config", str(web / "vite.config.ts")],
        ["google-chrome-stable", "--headless=new", "--disable-gpu", "--no-first-run",
         "--no-default-browser-check", f"--remote-debugging-port={chrome_port}",
         f"--user-data-dir={evidence / 'chrome'}", "about:blank"],
    ]
    handles = []
    try:
        for argv in commands:
            handles.append(spawn_managed(argv, options=ManagedProcessOptions(
                env=environment, cwd=frontend, timeout_seconds=SERVICE_SECONDS)))
        origin = f"http://{settings.frontend_host}:{settings.frontend_port}"
        debug = f"http://127.0.0.1:{chrome_port}"
        for url in (settings.api_url + "/health", origin, debug + "/json/version"):
            wait_for(lambda url=url: response(url), timeout_seconds=READY_SECONDS)
        schema = json.loads(response(settings.api_url + "/openapi.json"))
        assert set(schema["paths"]) == {
            "/health", "/api/palimpsest/summary",
            "/api/palimpsest/component-health", "/api/palimpsest/adapter-status",
        }
        assert json.loads(response(origin + "/health"))["service"] == settings.service_name
        browser = str(web / "tests" / "e2e" / "areas.driver.mjs")
        modes = (mode, "failure") if mode == "success" else (mode,)
        for state in modes:
            if state == "failure":
                assert handles[0].cancel().cleanup_state == "absent"
            checked(["node", browser, str(root), debug, origin, str(artifacts), state],
                    environment, frontend, str(evidence / f"{state}.txt"))
        log(f"Area browser passed: mode={mode}, backend={settings.areas[0].backend_url}", "success")
    finally:
        for index, handle in enumerate(reversed(handles)):
            result = handle.cancel()
            (evidence / f"process-{index}.txt").write_text(result.stdout + result.stderr, encoding="utf-8")
            assert result.cleanup_state == "absent"


def verify_areas(template: str, evidence_dir: str) -> None:
    real = load_settings(template)
    evidence = Path(evidence_dir)
    evidence.mkdir(parents=True, exist_ok=False)
    init_log(str(evidence / "logs" / "test.areas.log"))
    init_log(str(evidence / "logs" / "test.areas.log"), target_name="pyprocess")
    verify_case(real, evidence / "closed", "unavailable", f"http://127.0.0.1:{free_port()}")
    with fixture_v7(status=500) as backend:
        verify_case(real, evidence / "upstream-error", "upstream-error", backend)
    verify_case(real, evidence / "live", "success")


def test_area_browser() -> None:
    verify_areas(require_env("VISAGE_E2E_TEMPLATE"), require_env("VISAGE_E2E_EVIDENCE"))
