"""Generate independent sites and start their documented python3 launchers."""

from __future__ import annotations

import json
import socket
from concurrent.futures import Future, ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

from pyconfig import get_raw_environment
from pypaths import join_path, real_path
from pyprocess import run_command
from site_settings import CONFIG_FILE, WebSettings, load_settings

HOST = "127.0.0.1"
SERVICE_SECONDS = 12
UNREACHABLE_BACKEND_URL = f"http://{HOST}:1"
UNREACHABLE_BACKEND_AREAS = ("palimpsest", "linchmoot")
FIXTURE_VERSION = "2026.10.27.386"
SHADOW_MODULE = 'raise RuntimeError("a site module named service must never be imported by Foundation")\n'


@dataclass(frozen=True)
class LiveSite:
    root: Path
    settings: WebSettings
    future: Future


def free_port() -> int:
    with socket.socket() as probe:
        probe.bind((HOST, 0))
        return probe.getsockname()[1]


def ready(url: str) -> bytes | None:
    try:
        with urlopen(url, timeout=1) as response:
            return response.read()
    except HTTPError as error:
        return error.read()
    except (URLError, TimeoutError, ConnectionError):
        return None


def find_process(title: str) -> tuple[int, str, str] | None:
    """Return (pid, comm, cmdline) for the exact process title."""
    for entry in Path("/proc").iterdir():
        if not entry.name.isdigit():
            continue
        try:
            cmdline = (entry / "cmdline").read_bytes().replace(b"\0", b" ").decode().strip()
            comm = (entry / "comm").read_text().strip()
        except OSError:
            continue
        if cmdline == title:
            return int(entry.name), comm, cmdline
    return None


def assign_local_addresses(config: dict, *, api_port: int, frontend_port: int) -> None:
    """Give a generated site the listener and provider addresses the published site.json leaves out.

    The generated site has no site.local.json, so its api, frontend and area providers are
    defined here: its own free ports, and a refused local port for each area backend.
    """
    config["api"].update(host=HOST, port=api_port, url=f"http://{HOST}:{api_port}",
                         cors_origins=[f"http://{HOST}:{frontend_port}"])
    config["frontend"] = {"host": HOST, "port": frontend_port}
    for area in config["areas"]:
        if area["id"] in UNREACHABLE_BACKEND_AREAS:
            area["backend_url"] = UNREACHABLE_BACKEND_URL
        if area["id"] == "linchmoot":
            area["grouped_backend_url"] = UNREACHABLE_BACKEND_URL


def make_site(real: WebSettings, root: Path, *, relocate_foundation: bool) -> Path:
    """Use create-site, then assign free ports and one of the Foundation locations."""
    root.mkdir(parents=True)
    web = root / "web"
    environment = get_raw_environment()
    environment.update(PYTHONPATH=real.modules_python, MODULES_ROOT=join_path(real.site_root, "_modules"))
    generated = run_command(
        ["bash", join_path(real.foundation_dir, "visage.sh"), "create-site", str(web),
         "--template", real.web_dir, "--foundation-dir", real.foundation_dir,
         "--modules", real_path(real.site_root, "_modules"), "--name", root.name],
        env=environment, cwd=root, timeout_seconds=10,
    )
    assert generated.returncode == 0, generated.stderr
    config_path = web / CONFIG_FILE
    config = json.loads(config_path.read_text(encoding="utf-8"))
    config["api"]["service_name"] = f"visage-{root.name.replace('_', '-')}"
    assign_local_addresses(config, api_port=free_port(), frontend_port=free_port())
    if relocate_foundation:
        elsewhere = f"{root.name}_elsewhere"
        moved = root.parent / elsewhere / "shared_foundation"
        moved.parent.mkdir()
        moved.symlink_to(real.foundation_dir, target_is_directory=True)
        config["foundation"]["dir"] = f"../../{elsewhere}/shared_foundation"
        (web / "service.py").write_text(SHADOW_MODULE, encoding="utf-8")
    else:
        (root / "foundation").symlink_to(real.foundation_dir, target_is_directory=True)
        config["foundation"]["dir"] = "../foundation"
        # Runtime-only fixture data represents a registered site with its own history.
        (root / "docs").mkdir()
        (root / "docs" / "CHANGELOG.md").write_text(
            f"# Fixture history\n\n## [{FIXTURE_VERSION}] - 2026-10-27\nFixture release.\n",
            encoding="utf-8",
        )
    config_path.write_text(json.dumps(config, indent=2), encoding="utf-8")
    return web


def start_site(real: WebSettings, root: Path, outside: Path, *, relocate_foundation: bool) -> LiveSite:
    """Start the documented command; the deadline reaps only its process group."""
    web = make_site(real, root, relocate_foundation=relocate_foundation)
    settings = load_settings(str(web))
    environment = get_raw_environment()
    environment.update(PYTHONPATH=settings.modules_python, PYTHONDONTWRITEBYTECODE="1")
    executor = ThreadPoolExecutor(max_workers=1)
    future = executor.submit(
        run_command,
        ["python3", str(web / "run.py")],
        env=environment,
        cwd=outside,
        timeout_seconds=SERVICE_SECONDS,
    )
    executor.shutdown(wait=False)
    return LiveSite(root=root, settings=settings, future=future)
