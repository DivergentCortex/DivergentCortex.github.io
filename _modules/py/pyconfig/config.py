"""Canonical Python config helpers for the fleet portable standard."""

from __future__ import annotations

import getpass
import json
import os
import platform
import socket
import tempfile
from collections.abc import Mapping
from pathlib import Path
from typing import Any

__all__ = [
    "detect_runtime_mode",
    "get_env",
    "get_env_bool",
    "get_env_json",
    "get_env_number",
    "get_raw_env",
    "get_raw_environment",
    "get_runtime_context",
    "get_temp_workspace",
    "load_config",
    "merge_config",
    "require_env",
]

_TRUE_VALUES = {"1", "true", "yes", "y", "on"}
_FALSE_VALUES = {"0", "false", "no", "n", "off"}
_RUNTIME_ALIASES = {
    "prod": "production",
    "production": "production",
    "dev": "development",
    "development": "development",
    "local": "development",
    "test": "test",
    "testing": "test",
    "ci": "test",
    "stage": "staging",
    "staging": "staging",
}
_RUNTIME_ENV_NAMES = (
    "PY_RUNTIME_MODE",
    "RUNTIME_MODE",
    "APP_MODE",
    "NODE_ENV",
    "ENV",
)
_WORKSPACE_ENV_NAMES = (
    "PY_TEMP_WORKSPACE",
    "TEMP_WORKSPACE",
    "TMP_WORKSPACE",
)


def _clean_text(value: Any, label: str) -> str:
    if value is None:
        raise TypeError(f"{label} cannot be empty.")

    text = str(value).strip()
    if not text:
        raise TypeError(f"{label} cannot be empty.")

    return text


def _normalize_name(name: Any, label: str = "Environment variable name") -> str:
    return _clean_text(name, label).upper()


def _normalize_default(value: Any) -> Any:
    return value.strip() if isinstance(value, str) else value


def _merge_pair(base: Mapping[str, Any], overlay: Mapping[str, Any]) -> dict[str, Any]:
    merged: dict[str, Any] = dict(base)
    for key, value in overlay.items():
        current = merged.get(key)
        if isinstance(current, Mapping) and isinstance(value, Mapping):
            merged[key] = _merge_pair(current, value)
        else:
            merged[key] = value
    return merged


def _coerce_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value

    if isinstance(value, int):
        if value in (0, 1):
            return bool(value)
        raise TypeError(f"Unsupported boolean value: {value}")

    text = _clean_text(value, "Boolean value").lower()
    if text in _TRUE_VALUES:
        return True
    if text in _FALSE_VALUES:
        return False

    raise TypeError(f"Unsupported boolean value: {value}")


def _coerce_number(value: Any) -> int | float:
    if isinstance(value, bool):
        raise TypeError("Boolean values are not valid numbers.")

    if isinstance(value, int):
        return value
    if isinstance(value, float):
        return value

    text = _clean_text(value, "Number value")
    if any(marker in text for marker in (".", "e", "E")):
        try:
            return float(text)
        except (TypeError, ValueError) as error:
            raise TypeError(f"Unsupported number value: {value}") from error

    try:
        return int(text)
    except (TypeError, ValueError):
        try:
            return float(text)
        except (TypeError, ValueError) as error:
            raise TypeError(f"Unsupported number value: {value}") from error


def _coerce_json(value: Any) -> Any:
    if isinstance(value, str):
        return json.loads(value)
    return value


def _resolve_host_name() -> str:
    candidate = os.environ.get("HOSTNAME") or os.environ.get("COMPUTERNAME") or socket.gethostname()
    return _clean_text(candidate, "Host name")


def _resolve_user_name() -> str:
    candidate = (
        os.environ.get("USER")
        or os.environ.get("USERNAME")
        or os.environ.get("LOGNAME")
        or getpass.getuser()
    )
    return _clean_text(candidate, "User name")


def _resolve_platform_name() -> str:
    candidate = platform.system().strip() or os.name
    return candidate.lower()


def get_raw_environment() -> dict[str, str]:
    """Copy exact inherited transport values without filtering or logging."""
    return dict(os.environ)


def get_raw_env(name: Any) -> str | None:
    """Read exact presence and value for admission-sensitive configuration."""
    return os.environ.get(_normalize_name(name))


def get_env(name: Any, default: Any = None) -> Any:
    """Read an environment variable with an optional default."""
    env_name = _normalize_name(name)
    raw = os.environ.get(env_name)
    if raw is None or not raw.strip():
        return _normalize_default(default)
    return raw.strip()


def require_env(name: Any) -> str:
    value = get_env(name)
    if value is None:
        raise KeyError(f"Missing required environment variable: {_normalize_name(name)}")
    return _clean_text(value, "Environment variable value")


def get_env_bool(name: Any, default: Any = None, *, required: bool = False) -> bool | None:
    value = get_env(name, default=default)
    if value is None:
        if required:
            raise KeyError(f"Missing required environment variable: {_normalize_name(name)}")
        return None
    return _coerce_bool(value)


def get_env_number(name: Any, default: Any = None, *, required: bool = False) -> int | float | None:
    value = get_env(name, default=default)
    if value is None:
        if required:
            raise KeyError(f"Missing required environment variable: {_normalize_name(name)}")
        return None
    return _coerce_number(value)


def get_env_json(name: Any, default: Any = None, *, required: bool = False) -> Any:
    value = get_env(name, default=default)
    if value is None:
        if required:
            raise KeyError(f"Missing required environment variable: {_normalize_name(name)}")
        return None
    return _coerce_json(value)


def load_config(path: Any, default: Mapping[str, Any] | None = None) -> dict[str, Any]:
    """Load a JSON config object, returning the provided default when missing."""
    config_path = Path(_clean_text(path, "Config path")).expanduser()
    if not config_path.exists():
        return dict(default or {})

    loaded = json.loads(config_path.read_text(encoding="utf-8"))
    if not isinstance(loaded, Mapping):
        raise TypeError("Config file must contain a JSON object.")

    result = dict(loaded)
    if default is None:
        return result
    return merge_config(default, result)


def merge_config(*configs: Mapping[str, Any] | None) -> dict[str, Any]:
    """Deep merge config mappings from left to right, with later values winning."""
    merged: dict[str, Any] = {}
    for config in configs:
        if config is None:
            continue
        if not isinstance(config, Mapping):
            raise TypeError("merge_config accepts mapping values only.")
        merged = _merge_pair(merged, config)
    return merged


def get_temp_workspace(name: Any | None = None, *, create: bool = False) -> str:
    """Discover a writable temporary workspace location."""
    for env_name in _WORKSPACE_ENV_NAMES:
        candidate = os.environ.get(env_name)
        if candidate and candidate.strip():
            workspace = Path(candidate.strip()).expanduser().resolve()
            break
    else:
        workspace_name = _clean_text(name or "pyconfig", "Workspace name")
        workspace = Path(tempfile.gettempdir()) / workspace_name

    if create:
        workspace.mkdir(parents=True, exist_ok=True)

    return str(workspace.resolve())


def detect_runtime_mode(default: Any = "development") -> str:
    """Resolve the runtime mode from the standard environment variable set."""
    for env_name in _RUNTIME_ENV_NAMES:
        candidate = os.environ.get(env_name)
        if candidate and candidate.strip():
            normalized = candidate.strip().lower()
            return _RUNTIME_ALIASES.get(normalized, normalized)

    fallback = _clean_text(default, "Runtime mode").lower()
    return _RUNTIME_ALIASES.get(fallback, fallback)


def get_runtime_context(
    *,
    workspace_name: Any | None = None,
    create_workspace: bool = False,
) -> dict[str, Any]:
    """Collect the runtime metadata the config family standardizes."""
    return {
        "host": _resolve_host_name(),
        "user": _resolve_user_name(),
        "pid": os.getpid(),
        "platform": _resolve_platform_name(),
        "runtime_mode": detect_runtime_mode(),
        "temp_workspace": get_temp_workspace(workspace_name, create=create_workspace),
    }
