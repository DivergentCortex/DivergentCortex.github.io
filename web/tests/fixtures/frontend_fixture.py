"""Shared helpers and standalone Foundation verification for frontend browser e2e suites."""

from __future__ import annotations

import json
import shutil
import socket
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen

from pyconfig import get_raw_environment
from pylogger import log
from pypaths import join_path
from pyprocess import run_command

HOST = "127.0.0.1"
COMMAND_SECONDS = 60


def free_port() -> int:
    with socket.socket() as probe:
        probe.bind((HOST, 0))
        return probe.getsockname()[1]


def response(url: str) -> bytes | None:
    try:
        with urlopen(url, timeout=1) as result:
            return result.read()
    except (URLError, TimeoutError, ConnectionError):
        return None


def checked(argv: list[str], environment: dict[str, str], cwd: str, output: str) -> None:
    log(f"Verification command requested: executable={argv[0]}, output={output}", "info")
    result = run_command(argv, env=environment, cwd=cwd, timeout_seconds=COMMAND_SECONDS)
    Path(output).write_text(result.stdout + result.stderr, encoding="utf-8")
    if not result.succeeded or '[tslogger] file write failed' in result.stderr:
        raise RuntimeError(f"Verification command failed: exit={result.returncode}, output={output}")
    log(f"Verification command passed: executable={argv[0]}, output={output}", "success")


def verify_standalone(foundation: str, modules: str, evidence: str) -> None:
    root = join_path(evidence, "standalone")
    frontend = join_path(root, "foundation", "frontend")
    consumer = join_path(root, "fixture")
    Path(consumer).mkdir(parents=True)
    shutil.copytree(join_path(foundation, "frontend"), frontend,
                    ignore=shutil.ignore_patterns("node_modules", "dist", ".runtime"))
    Path(join_path(root, "_modules")).symlink_to(modules, target_is_directory=True)
    Path(join_path(frontend, "node_modules")).symlink_to(
        join_path(foundation, "frontend", "node_modules"), target_is_directory=True)
    Path(join_path(consumer, "site.config.ts")).write_text(
        "export default { name: 'Standalone Foundation', pages: [] }\n", encoding="utf-8")
    Path(join_path(consumer, "tsconfig.json")).write_text(json.dumps({
        "compilerOptions": {"resolveJsonModule": True, "types": [], "paths": {}},
        "include": ["site.config.ts"],
    }), encoding="utf-8")
    settings = {
        "siteConfigFile": join_path(consumer, "site.config.ts"),
        "siteTsconfigFile": join_path(consumer, "tsconfig.json"),
        "runtimeDir": join_path(consumer, "runtime"), "allowedDirs": [consumer],
        "modulesDir": join_path(root, "_modules", "ts"),
        "host": HOST, "port": free_port(), "apiUrl": f"http://{HOST}:{free_port()}",
    }
    standalone_config = join_path(consumer, "vite.config.mjs")
    Path(standalone_config).write_text(
        "import { init_log } from " +
        json.dumps(join_path(modules, "ts", "tslogger", "dist", "index.js")) + "\n" +
        "import foundationConfig from " +
        json.dumps(join_path(frontend, "createViteConfig.ts")) + "\n" +
        "init_log(" + json.dumps(join_path(root, "logs", "test.standalone.log")) + ")\n" +
        "export default env => foundationConfig({...env, cortex:" +
        json.dumps(settings) + "})\n",
        encoding="utf-8",
    )
    environment = get_raw_environment()
    environment["CMLOG_PATH"] = join_path(root, "logs", "test.standalone.log")
    assert not Path(join_path(root, "web")).exists()
    for name, command in (
        ("typecheck", ["npm", "run", "typecheck"]),
        ("lint", ["npm", "run", "lint"]),
        ("build", ["npm", "run", "build", "--", "--config", standalone_config]),
        ("unit", ["node", "--test", join_path(frontend, "tests", "unit", "apiResponse.test.mjs")]),
    ):
        checked(command, environment, frontend, join_path(root, f"{name}.txt"))
    log(f"Foundation without a website passed: typecheck, lint, build; root={root}", "success")
