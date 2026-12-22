"""The one reader of web/config/site.json.

Every relative value in the file resolves against the website's own directory,
which is this file's location, never the working directory. The website's entry
point, launcher and tests all read their settings here, so no other file
calculates a path or reads the configuration.

web/config/site.json is published with the repository, so it holds no local
address. The machine's own listener addresses, provider backend URLs and
plugin locations live in web/config/site.local.json, which is not tracked and
is merged over site.json when it exists: objects merge key by key, and an
entry of `areas` merges into the site.json entry with the same `id`.
"""

from __future__ import annotations

from dataclasses import dataclass

from pyconfig import load_config
from pypaths import file_exists, get_script_root, join_path, resolve_path
from pyvalidate import http_url, required

CONFIG_FILE = join_path("config", "site.json")
LOCAL_CONFIG_FILE = join_path("config", "site.local.json")
FOUNDATION_BACKEND = "backend"
FOUNDATION_UVICORN = join_path(".venv", "bin", "uvicorn")
MODULES_PYTHON = join_path("_modules", "py")
LOGS_DIR = "logs"
API_LOG_FILE = "srv.api.log"
LAUNCHER_LOG_FILE = "srv.launcher.log"
LAUNCHER_NAME_SUFFIX = "-launcher"


@dataclass(frozen=True)
class AreaSettings:
    """One explicitly registered website area and its independent backend."""

    id: str
    display_name: str
    route_namespace: str
    endpoints_dir: str
    backend_url: str | None = None
    reader_secret: str | None = None
    # Where an area that reconnects MCP servers finds them: the user-level Claude configuration file and the directory of plugin projects.
    mcp_claude_config: str | None = None
    mcp_plugin_root: str | None = None
    grouped_backend_url: str | None = None


@dataclass(frozen=True)
class WebSettings:
    """Every resolved value the website needs, as absolute paths or plain values."""

    web_dir: str
    site_name: str
    site_context: str
    foundation_dir: str
    foundation_backend_dir: str
    foundation_uvicorn: str
    site_root: str
    version_path: str
    modules_python: str
    runtime_dir: str
    logs_dir: str
    log_file: str
    launcher_log_file: str
    endpoints_dir: str
    service_name: str
    launcher_process_name: str
    api_host: str
    api_port: int
    api_url: str
    cors_origins: tuple[str, ...]
    frontend_host: str
    frontend_port: int
    areas: tuple[AreaSettings, ...] = ()


def load_settings(web_dir: str | None = None) -> WebSettings:
    """Read site.json from the website directory and resolve it.

    web_dir defaults to the directory holding this file. A caller passes another
    directory only to read a different copy of the website.
    """
    root = resolve_path(web_dir) if web_dir is not None else get_script_root(__file__)
    config_path = join_path(root, CONFIG_FILE)
    if not file_exists(config_path):
        raise FileNotFoundError(f"Website configuration not found: {config_path}")
    config = load_config(config_path)
    local_path = join_path(root, LOCAL_CONFIG_FILE)
    if file_exists(local_path):
        config = _merge(config, load_config(local_path))

    site_root = resolve_path(root, _value(config, config_path, "paths", "site_root"))
    foundation_dir = resolve_path(root, _value(config, config_path, "foundation", "dir"))
    runtime_dir = resolve_path(root, _value(config, config_path, "paths", "runtime"))
    logs_dir = join_path(site_root, LOGS_DIR)
    service_name = str(_value(config, config_path, "api", "service_name"))
    return WebSettings(
        web_dir=root,
        site_name=str(_value(config, config_path, "site", "name")),
        site_context=str(_value(config, config_path, "site", "context")),
        foundation_dir=foundation_dir,
        foundation_backend_dir=join_path(foundation_dir, FOUNDATION_BACKEND),
        foundation_uvicorn=join_path(foundation_dir, FOUNDATION_BACKEND, FOUNDATION_UVICORN),
        site_root=site_root,
        version_path=resolve_path(root, config["paths"]["changelog"]) if "changelog" in config["paths"]
        else join_path(site_root, "docs", "CHANGELOG.md"),
        modules_python=join_path(site_root, MODULES_PYTHON),
        runtime_dir=runtime_dir,
        logs_dir=logs_dir,
        log_file=join_path(logs_dir, API_LOG_FILE),
        launcher_log_file=join_path(logs_dir, LAUNCHER_LOG_FILE),
        endpoints_dir=resolve_path(root, _value(config, config_path, "paths", "endpoints")),
        service_name=service_name,
        launcher_process_name=service_name + LAUNCHER_NAME_SUFFIX,
        api_host=str(_value(config, config_path, "api", "host")),
        api_port=int(_value(config, config_path, "api", "port")),
        api_url=str(_value(config, config_path, "api", "url")),
        cors_origins=tuple(str(origin) for origin in _value(config, config_path, "api", "cors_origins")),
        frontend_host=str(_value(config, config_path, "frontend", "host")),
        frontend_port=int(_value(config, config_path, "frontend", "port")),
        areas=tuple(AreaSettings(
            id=required(area["id"]),
            display_name=required(area["display_name"]),
            route_namespace=required(area["route_namespace"]),
            endpoints_dir=resolve_path(root, required(area["endpoints"])),
            backend_url=http_url(area["backend_url"]) if "backend_url" in area else None,
            grouped_backend_url=http_url(area["grouped_backend_url"]) if "grouped_backend_url" in area else None,
            reader_secret=required(area["reader_secret"]) if "reader_secret" in area else None,
            mcp_claude_config=resolve_path(root, area["mcp"]["claude_config"]) if "mcp" in area else None,
            mcp_plugin_root=resolve_path(root, area["mcp"]["plugin_root"]) if "mcp" in area else None,
        ) for area in config.get("areas", [])),
    )


def _merge(base: dict, local: dict) -> dict:
    """Return base with local laid over it: objects merge by key, `areas` entries merge by `id`, any other value is replaced."""
    merged = dict(base)
    for key, value in local.items():
        current = merged.get(key)
        if key == "areas" and isinstance(current, list) and isinstance(value, list):
            merged[key] = [
                _merge(area, next((entry for entry in value if entry.get("id") == area.get("id")), {}))
                for area in current
            ]
        elif isinstance(current, dict) and isinstance(value, dict):
            merged[key] = _merge(current, value)
        else:
            merged[key] = value
    return merged


def _value(config: dict, config_path: str, section: str, key: str):
    """Return config[section][key] or fail naming the files that can hold the missing setting."""
    try:
        return config[section][key]
    except (KeyError, TypeError) as error:
        raise KeyError(f"Missing setting {section}.{key} in {config_path} or in the site.local.json beside it") from error
