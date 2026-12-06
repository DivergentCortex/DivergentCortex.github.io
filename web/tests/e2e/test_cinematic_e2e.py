"""Fresh-process browser proof for the Foundation cinematic example."""

from pypaths import add_module_path

add_module_path()

import json
from builtins import ExceptionGroup
from contextlib import ExitStack
from pathlib import Path

from fixtures.frontend_fixture import checked, free_port, response
from fixtures.live_site_fixture import make_site
from fixtures.v7_fixture import fixture_v7
from pyconfig import get_raw_environment, load_config, require_env
from pylogger import init_log, log
from pypaths import join_path
from pyprocess import ManagedProcessOptions, spawn_managed, wait_for
from site_settings import load_settings


def test_cinematic_browser() -> None:
    evidence = Path(require_env("VISAGE_E2E_EVIDENCE"))
    evidence.mkdir(parents=True, exist_ok=False)
    init_log(str(evidence / "logs" / "test.cinematic.log"))
    init_log(str(evidence / "logs" / "test.cinematic.log"), target_name="pyprocess")
    handles = []
    fixtures = ExitStack()
    failures = []
    operation = "assemble disposable site"
    log(f"Cinematic verification requested: evidence={evidence}", "info")
    try:
        real = load_settings(require_env("VISAGE_E2E_TEMPLATE"))
        web = make_site(real, evidence / "site", relocate_foundation=False)
        config_path = web / "config" / "site.json"
        config = load_config(str(config_path))
        config["frontend"]["port"] = free_port()
        config["api"]["cors_origins"] = [f"http://127.0.0.1:{config['frontend']['port']}"]
        config["areas"][0]["backend_url"] = fixtures.enter_context(fixture_v7())
        config_path.write_text(json.dumps(config), encoding="utf-8")
        operation = "install disposable surface fixtures"
        log(f"Surface fixture installation requested: web={web}", "verbose")
        (web / "api" / "endpoints" / "surface_fixture.py").write_text(
            "from fastapi import APIRouter\nfrom pylogger import log\nrouter = APIRouter()\n"
            "@router.get('/api/status/cards')\ndef cards():\n"
            "    log('Authored surface fixture requested', 'verbose')\n"
            "    result = {'rows': [{'status_card_id': 1, 'status_card_label': 'Fixture feed', "
            "'status_card_value': '42', 'status_card_state': 'ok', "
            "'status_card_detail': 'Authored surface proof, not live telemetry'}], "
            "'returned': 1, 'available': 1, 'complete': 1}\n"
            "    log('Authored surface fixture returned', 'verbose')\n    return result\n",
            encoding="utf-8",
        )
        (web / "site.baseline.config.ts").write_text(
            (web / "site.config.ts").read_text(encoding="utf-8"), encoding="utf-8")
        (web / "site.config.ts").write_text(
            "import baseline from './site.baseline.config'\n"
            "import HealthPage from './tests/pages/Health.page'\n"
            "export default {...baseline,pages:[...baseline.pages,"
            "{path:'/verification',title:'Health verification',component:HealthPage}]}\n",
            encoding="utf-8",
        )
        log(f"Surface fixtures installed: web={web}, production_files_changed=0", "verbose")
        settings = load_settings(str(web))
        frontend = join_path(real.foundation_dir, "frontend")
        environment = get_raw_environment()
        environment.update(PYTHONPATH=settings.modules_python, PYTHONDONTWRITEBYTECODE="1")
        debug = f"http://127.0.0.1:{free_port()}"
        origin = f"http://127.0.0.1:{settings.frontend_port}"
        operation = "launch managed headless browser and example"
        for argv in (
            ["python3", str(web / "run.py")],
            ["npm", "run", "dev", "--", "--config", str(web / "vite.config.ts")],
            ["google-chrome-stable", "--headless=new", "--disable-gpu", "--no-first-run",
             "--no-default-browser-check", f"--remote-debugging-port={debug.rsplit(':', 1)[1]}",
             f"--user-data-dir={evidence / 'chrome'}", "about:blank"],
        ):
            handles.append(spawn_managed(argv, options=ManagedProcessOptions(
                env=environment, cwd=frontend, timeout_seconds=240)))
        for url in (settings.api_url + "/health", origin, debug + "/json/version"):
            wait_for(lambda url=url: response(url), timeout_seconds=20)
        operation = "verify rendered example"
        checked(["node", join_path(frontend, "tests", "e2e", "cinematic.driver.mjs"), debug, origin,
                 str(evidence), join_path(frontend, "node_modules", "axe-core", "axe.min.js"),
                 environment.get("VISAGE_E2E_REFERENCE", "")],
                environment, frontend, str(evidence / "browser.txt"))
        operation = "run Lighthouse against owned headless Chrome"
        checked(["npx", "--yes", "--package=lighthouse", "lighthouse",
                 origin + "/examples/charts", "--port=" + debug.rsplit(":", 1)[1],
                 "--output=json", "--output-path=" + str(evidence / "lighthouse.json"),
                 "--only-categories=performance,accessibility", "--form-factor=desktop",
                 "--screenEmulation.disabled", "--throttling-method=provided", "--quiet"],
                environment, frontend, str(evidence / "lighthouse.txt"))
        report = json.loads((evidence / "lighthouse.json").read_text(encoding="utf-8"))
        summary = {name: report["audits"][name]["numericValue"] for name in (
            "largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time")}
        summary["categories"] = {name: item["score"] for name, item in report["categories"].items()}
        (evidence / "lighthouse-summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
        assert summary["largest-contentful-paint"] < 2500
        assert summary["cumulative-layout-shift"] < 0.1
    except (OSError, ValueError, RuntimeError, AssertionError, KeyError, TypeError) as error:
        failures.append(error)
        log(f"Cinematic verification failed: operation={operation}, evidence={evidence}, error={error!r}", "error")
    finally:
        for index, handle in enumerate(reversed(handles)):
            try:
                result = handle.cancel()
                (evidence / f"process-{index}.txt").write_text(result.stdout + result.stderr, encoding="utf-8")
                assert result.cleanup_state == "absent"
                log(f"Cinematic cleanup verified: process={index}, evidence={evidence}", "verbose")
            except (OSError, ValueError, RuntimeError, AssertionError) as error:
                failures.append(error)
                log(f"Cinematic cleanup failed: process={index}, evidence={evidence}, error={error!r}", "error")
        try:
            log(f"Surface fixture disposal requested: evidence={evidence}", "verbose")
            fixtures.close()
            log(f"Surface fixture disposal verified: evidence={evidence}", "verbose")
        except (OSError, ValueError, RuntimeError, AssertionError) as error:
            failures.append(error)
            log(f"Surface fixture disposal failed: evidence={evidence}, error={error!r}", "error")
    if failures:
        raise ExceptionGroup("Cinematic verification failed", failures)
    log(f"Cinematic browser and cleanup passed: evidence={evidence}", "success")
