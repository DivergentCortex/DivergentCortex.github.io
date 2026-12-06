"""Fixture-backed complete chart proof plus real V7 unavailable-state proof."""

from pypaths import add_module_path

add_module_path()

import json
from builtins import ExceptionGroup
from pathlib import Path

from fixtures.chart_fixture import chart_backend
from fixtures.frontend_fixture import checked, free_port, response, verify_standalone
from fixtures.live_site_fixture import make_site
from pyconfig import get_raw_environment, load_config, require_env
from pylogger import init_log, log
from pypaths import join_path
from pyprocess import ManagedProcessOptions, spawn_managed, wait_for
from site_settings import load_settings


def verify_chart_case(real, evidence: Path, backend: str, mode: str) -> None:
    operation = "assemble consumer"
    handles = []
    failures = []
    log(f"Chart case requested: mode={mode}, evidence={evidence}, backend={backend}", "info")
    try:
        evidence.mkdir()
        web = make_site(real, evidence / "site", relocate_foundation=False)
        # Package the chart-only adapter into this disposable site's explicit area.
        (web / "palimpsest" / "api" / "usage_daily.py").write_text(
            (web / "tests" / "fixtures" / "chart_usage_fixture.py").read_text(encoding="utf-8"), encoding="utf-8",
        )
        # Dedicated disposable consumer: the live area remains unchanged.
        if mode == "activity":
            page_source = (
                "import { ActivityChartFixture } from '../tests/pages/ActivityChart.page'\n"
                "export default function ChartFixturePage() { return "
                f"<ActivityChartFixture backend={{{json.dumps(backend)}}} /> }}\n"
            )
        elif mode == "monitor":
            page_source = (
                "import { MonitorChartFixture } from '../tests/pages/MonitorChart.page'\n"
                "export default function ChartFixturePage() { return "
                f"<MonitorChartFixture backend={{{json.dumps(backend)}}} /> }}\n"
            )
        else:
            page_source = (
                "import { DailyBreakdownSection } from './DailyBreakdownSection'\n"
                "import { Tooltip } from '@/core/components/Tooltip'\n"
                "import { Button } from '@/core/components/Button'\n"
                "export default function ChartFixturePage() { return <>"
                "<Tooltip text='Token spacing'><Button compact>Tooltip spacing proof</Button></Tooltip>"
                "<DailyBreakdownSection /></> }\n"
            )
        (web / "palimpsest" / "PalimpsestPage.tsx").write_text(page_source, encoding="utf-8")
        config_path = web / "config" / "site.json"
        config = load_config(str(config_path))
        config["frontend"]["port"] = free_port()
        config["api"]["cors_origins"] = [f"http://127.0.0.1:{config['frontend']['port']}"]
        config["areas"][0]["backend_url"] = backend
        config_path.write_text(json.dumps(config), encoding="utf-8")
        settings = load_settings(str(web))
        environment = get_raw_environment()
        environment.update(PYTHONPATH=settings.modules_python, PYTHONDONTWRITEBYTECODE="1")
        frontend = join_path(real.foundation_dir, "frontend")
        artifacts = evidence / "browser"
        artifacts.mkdir()
        operation = "build consumer"
        checked(["npm", "run", "build", "--", "--config", str(web / "vite.config.ts"),
                 "--outDir", str(evidence / "dist"), "--emptyOutDir"],
                environment, frontend, str(evidence / "build.txt"))
        chrome_port = free_port()
        operation = "run consumer"
        for argv in (
            ["python3", str(web / "run.py")],
            ["npm", "run", "dev", "--", "--config", str(web / "vite.config.ts")],
            ["google-chrome-stable", "--headless=new", "--disable-gpu", "--no-first-run",
             "--no-default-browser-check", f"--remote-debugging-port={chrome_port}",
             f"--user-data-dir={evidence / 'chrome'}", "about:blank"],
        ):
            handles.append(spawn_managed(argv, options=ManagedProcessOptions(
                env=environment, cwd=frontend, timeout_seconds=120)))
        origin = f"http://{settings.frontend_host}:{settings.frontend_port}"
        debug = f"http://127.0.0.1:{chrome_port}"
        for url in (settings.api_url + "/health", origin, debug + "/json/version"):
            wait_for(lambda url=url: response(url), timeout_seconds=20)
        schema = json.loads(response(settings.api_url + "/openapi.json"))
        assert set(schema["paths"]) == {
            "/health", "/api/palimpsest/summary",
            "/api/palimpsest/component-health", "/api/palimpsest/adapter-status",
            "/api/palimpsest/usage/daily-providers", "/api/palimpsest/usage/day-provider-models",
            "/api/palimpsest/usage/model-daily", "/api/palimpsest/usage/model-hourly",
        }
        checked(["node", join_path(frontend, "tests", "e2e", "chartBrowser.driver.mjs"),
                 debug, origin, "/palimpsest", "/api/palimpsest/usage/",
                 backend, str(artifacts), mode, join_path(frontend, "node_modules", "axe-core", "axe.min.js")],
                environment, frontend, str(evidence / "browser.txt"))
        (evidence / "result.json").write_text(json.dumps({
            "mode": mode, "backend": backend, "origin": origin, "api_url": settings.api_url,
            "foundation": settings.foundation_dir,
            "data_claim": "real V7 chart contract unavailable" if mode == "live" else "declared fixture contract",
        }, indent=2), encoding="utf-8")
    except (OSError, ValueError, RuntimeError, AssertionError, KeyError, TypeError) as error:
        failures.append(error)
        log(f"Chart case failed: operation={operation}, mode={mode}, evidence={evidence}, "
            f"backend={backend}, error_type={type(error).__name__}, error={error!r}", "error")
    finally:
        for index, handle in enumerate(reversed(handles)):
            log(f"Chart process cleanup requested: mode={mode}, process={index}, evidence={evidence}", "verbose")
            try:
                result = handle.cancel()
                (evidence / f"process-{index}.txt").write_text(result.stdout + result.stderr, encoding="utf-8")
                assert result.cleanup_state == "absent"
                log(f"Chart process cleanup verified: mode={mode}, process={index}, cleanup=absent", "verbose")
            except (OSError, ValueError, RuntimeError, AssertionError) as error:
                failures.append(error)
                log(f"Chart process cleanup failed: mode={mode}, process={index}, evidence={evidence}, "
                    f"error_type={type(error).__name__}, error={error!r}", "error")
    if failures:
        raise ExceptionGroup(f"Chart case failed: mode={mode}, evidence={evidence}", failures)
    log(f"Chart browser case and cleanup passed: mode={mode}, evidence={evidence}", "success")


def test_chart_browser() -> None:
    evidence = None
    operation = "load test inputs"
    try:
        real = load_settings(require_env("VISAGE_E2E_TEMPLATE"))
        evidence = Path(require_env("VISAGE_E2E_EVIDENCE"))
        evidence.mkdir(parents=True, exist_ok=False)
        init_log(str(evidence / "logs" / "test.charts.log"))
        init_log(str(evidence / "logs" / "test.charts.log"), target_name="pyprocess")
        log(f"Chart verification requested: evidence={evidence}", "info")
        operation = "verify standalone"
        verify_standalone(real.foundation_dir, join_path(real.site_root, "_modules"), str(evidence))
        standalone = join_path(str(evidence), "standalone", "foundation", "frontend")
        checked(["node", join_path(standalone, "tests", "unit", "chartUnits.driver.mjs"), standalone, str(evidence)],
                get_raw_environment(), standalone, str(evidence / "standalone-charts.txt"))
        operation = "verify lifecycle fault boundaries"
        checked(["node", "--experimental-vm-modules", join_path(standalone, "tests", "unit", "chartLifecycle.driver.mjs"),
                 standalone, str(evidence)], get_raw_environment(), standalone,
                str(evidence / "standalone-lifecycle.txt"))
        operation = "verify consumers"
        with chart_backend() as backend:
            verify_chart_case(real, evidence / "fixture", backend, "fixture")
            verify_chart_case(real, evidence / "monitor", backend, "monitor")
            verify_chart_case(real, evidence / "activity", backend, "activity")
        verify_chart_case(real, evidence / "live", real.areas[0].backend_url, "live")
    except (OSError, ValueError, RuntimeError, AssertionError, KeyError, TypeError, ExceptionGroup) as error:
        log(f"Chart verification failed: operation={operation}, evidence={evidence}, "
            f"error_type={type(error).__name__}, error={error!r}", "error")
        raise
    log(f"Chart verification and cleanup passed: evidence={evidence}", "success")
