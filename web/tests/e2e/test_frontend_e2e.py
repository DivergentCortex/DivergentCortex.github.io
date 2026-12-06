"""Generate two sites and prove their frontend, API proxy and rendered health states."""

from pypaths import add_module_path

add_module_path()

import argparse
import json
import shutil
from pathlib import Path

from fixtures.frontend_fixture import HOST, checked, free_port, response, verify_standalone
from pyconfig import get_raw_environment, load_config, require_env
from pylogger import init_log, log
from pypaths import join_path, resolve_path
from pyprocess import ManagedProcessOptions, spawn_managed, wait_for

SERVICE_SECONDS = 120
READY_SECONDS = 20


def verify_site(template: str, foundation: str, modules: str, evidence: str, relocated: bool) -> None:
    label = "relocated" if relocated else "default"
    root = join_path(evidence, label)
    web = join_path(root, "web")
    artifacts = join_path(root, "evidence")
    Path(artifacts).mkdir(parents=True)
    foundation_value = foundation if relocated else "../foundation"
    if not relocated:
        Path(join_path(root, "foundation")).symlink_to(foundation, target_is_directory=True)
    environment = get_raw_environment()
    environment.update(PYTHONPATH=join_path(modules, "py"), MODULES_ROOT=modules, PYTHONDONTWRITEBYTECODE="1")
    checked(["bash", join_path(foundation, "visage.sh"), "create-site", web,
             "--template", template, "--foundation-dir", foundation_value,
             "--modules", modules, "--name", f"Generated {label}"],
            environment, evidence, join_path(artifacts, "create-site.txt"))
    config_path = join_path(web, "config", "site.json")
    config = load_config(config_path)
    api_port, frontend_port, chrome_port = free_port(), free_port(), free_port()
    config["api"].update(port=api_port, url=f"http://{HOST}:{api_port}", service_name=f"visage-e2e-{label}")
    config["frontend"].update(host=HOST, port=frontend_port)
    config["api"]["cors_origins"] = [f"http://{HOST}:{frontend_port}"]
    Path(config_path).write_text(json.dumps(config, indent=2), encoding="utf-8")
    shutil.copyfile(join_path(web, "site.config.ts"), join_path(web, "site.baseline.config.ts"))
    Path(join_path(web, "site.config.ts")).write_text(
        "import baseline from './site.baseline.config'\n"
        "import HealthPage from './tests/pages/Health.page'\n"
        "export default { ...baseline, pages: [...baseline.pages, "
        "{ path: '/verification', title: 'Health verification', component: HealthPage }] }\n",
        encoding="utf-8",
    )
    frontend = join_path(foundation, "frontend")
    checked(["npm", "run", "build", "--", "--config", join_path(web, "vite.config.ts"),
             "--outDir", join_path(artifacts, "dist"), "--emptyOutDir"],
            environment, frontend, join_path(artifacts, "build.txt"))
    node_config = join_path(artifacts, "tsconfig.entry.json")
    Path(node_config).write_text(json.dumps({
        "extends": join_path(frontend, "tsconfig.node.json"),
        "compilerOptions": {
            "paths": {"vite": [join_path(frontend, "node_modules", "vite", "dist", "node", "index.d.ts")]},
            "typeRoots": [join_path(frontend, "node_modules", "@types")],
        },
        "include": [join_path(web, "vite.config.ts")],
    }), encoding="utf-8")
    checked([join_path(frontend, "node_modules", ".bin", "tsc"), "--noEmit", "-p", node_config],
            environment, frontend, join_path(artifacts, "entry-typecheck.txt"))
    handles = []
    try:
        for argv in (
            ["python3", join_path(web, "run.py")],
            ["npm", "run", "dev", "--", "--config", join_path(web, "vite.config.ts")],
            ["google-chrome-stable", "--headless=new", "--disable-gpu", "--no-first-run",
             "--no-default-browser-check", f"--remote-debugging-port={chrome_port}",
             f"--user-data-dir={join_path(artifacts, 'chrome-profile')}", "about:blank"],
        ):
            handles.append(spawn_managed(argv, options=ManagedProcessOptions(
                env=environment, cwd=frontend, timeout_seconds=SERVICE_SECONDS)))
        api_url = config["api"]["url"]
        frontend_url = f"http://{HOST}:{frontend_port}"
        debug_url = f"http://{HOST}:{chrome_port}"
        for url in (f"{api_url}/health", frontend_url, f"{debug_url}/json/version"):
            wait_for(lambda url=url: response(url), timeout_seconds=READY_SECONDS)
        health = json.loads(response(f"{api_url}/health"))
        assert health["service"] == config["api"]["service_name"]
        assert json.loads(response(f"{frontend_url}/health")) == health
        browser = join_path(web, "tests", "e2e", "health.driver.mjs")
        checked(["node", browser, root, debug_url, f"{frontend_url}/verification", artifacts,
                 "success", f"{api_url}/health"], environment, evidence, join_path(artifacts, "browser-success.txt"))
        stopped = handles[0].cancel()
        assert stopped.cleanup_state == "absent", stopped
        checked(["node", browser, root, debug_url, f"{frontend_url}/verification", artifacts,
                 "failure", f"{api_url}/health"], environment, evidence, join_path(artifacts, "browser-failure.txt"))
        assert not relocated or not Path(join_path(root, "foundation")).exists()
        Path(join_path(artifacts, "result.json")).write_text(json.dumps({
            "site": label, "foundation": foundation_value, "api_port": api_port,
            "frontend_port": frontend_port, "health": health, "states": ["loading", "success", "failure"],
        }, indent=2), encoding="utf-8")
        log(f"Generated site passed: site={label}, api={api_port}, frontend={frontend_port}, screenshots={artifacts}", "success")
    finally:
        for index, handle in enumerate(reversed(handles)):
            result = handle.cancel()
            Path(join_path(artifacts, f"process-{index}.txt")).write_text(result.stdout + result.stderr, encoding="utf-8")
            assert result.cleanup_state == "absent", result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--template", required=True)
    parser.add_argument("--foundation", required=True)
    parser.add_argument("--modules", required=True)
    parser.add_argument("--evidence", required=True)
    args = parser.parse_args(argv)
    evidence = resolve_path(args.evidence)
    Path(evidence).mkdir(parents=True, exist_ok=False)
    init_log(join_path(evidence, "logs", "test.frontend.log"), console=True)
    init_log(join_path(evidence, "logs", "test.frontend.log"), target_name="pyprocess")
    log(f"Generated frontend verification started: evidence={evidence}", "info")
    try:
        verify_standalone(resolve_path(args.foundation), resolve_path(args.modules), evidence)
        for relocated in (False, True):
            verify_site(resolve_path(args.template), resolve_path(args.foundation), resolve_path(args.modules), evidence, relocated)
    except (OSError, ValueError, RuntimeError, AssertionError, KeyError, TypeError) as error:
        log(f"Generated frontend verification failed: {error}", "error")
        return 1
    log("Generated frontend verification passed: sites=2, states=6, cleanup=absent", "success")
    return 0


def test_generated_frontend() -> None:
    """Opt-in integration entry; all inputs are explicit, never discovered."""
    assert main([
        "--template", require_env("VISAGE_E2E_TEMPLATE"),
        "--foundation", require_env("VISAGE_E2E_FOUNDATION"),
        "--modules", require_env("VISAGE_E2E_MODULES"),
        "--evidence", require_env("VISAGE_E2E_EVIDENCE"),
    ]) == 0


if __name__ == "__main__":
    raise SystemExit(main())
