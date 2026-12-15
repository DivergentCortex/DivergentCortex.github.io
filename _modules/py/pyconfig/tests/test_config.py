from __future__ import annotations

import json
import os
import platform
import tempfile
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path

add_module_path()
from pyconfig import (
    detect_runtime_mode,
    get_env,
    get_env_bool,
    get_env_json,
    get_env_number,
    get_runtime_context,
    get_temp_workspace,
    load_config,
    merge_config,
    require_env,
)


def test_pyconfig_env_helpers_cover_string_bool_number_and_json() -> None:
    with patch.dict(
        os.environ,
        {
            "PYCONFIG_TEXT": " value ",
            "PYCONFIG_BOOL": "yes",
            "PYCONFIG_INT": "7",
            "PYCONFIG_FLOAT": "3.5",
            "PYCONFIG_JSON": '{"nested": true, "count": 2}',
        },
        clear=True,
    ):
        assert get_env("PYCONFIG_TEXT") == "value"
        assert get_env("PYCONFIG_MISSING", default="fallback") == "fallback"
        assert require_env("PYCONFIG_TEXT") == "value"
        assert get_env_bool("PYCONFIG_BOOL") is True
        assert get_env_number("PYCONFIG_INT") == 7
        assert get_env_number("PYCONFIG_FLOAT") == 3.5
        assert get_env_json("PYCONFIG_JSON") == {"nested": True, "count": 2}

        try:
            require_env("PYCONFIG_MISSING")
        except KeyError as error:
            assert "PYCONFIG_MISSING" in str(error)
        else:
            raise AssertionError("require_env should raise for missing values")


def test_raw_env_preserves_admission_sensitive_values() -> None:
    from pyconfig import get_raw_env

    with patch.dict(os.environ, {}, clear=True):
        assert get_raw_env("PYCONFIG_ABSENT") is None
        for value in ("", " advisor ", " token-with-padding "):
            os.environ["PYCONFIG_RAW"] = value
            assert get_raw_env(" pyconfig_raw ") == value
        try:
            get_raw_env(" ")
        except TypeError:
            pass
        else:
            raise AssertionError("empty variable names must be rejected")


def test_raw_environment_is_exact_non_aliasing_copy() -> None:
    from pyconfig import get_raw_environment

    expected = {"EMPTY": "", "PADDED": " advisor ", " mixed ": " token "}
    with patch.dict(os.environ, expected, clear=True):
        snapshot = get_raw_environment()
        assert snapshot == expected
        snapshot["EMPTY"] = "changed"
        snapshot["ADDED"] = "new"
        assert os.environ["EMPTY"] == ""
        assert "ADDED" not in os.environ
        os.environ["PADDED"] = "later"
        assert snapshot["PADDED"] == " advisor "


def test_pyconfig_load_and_merge_order() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        config_path = Path(tmp_dir) / "config.json"
        config_path.write_text(
            json.dumps(
                {
                    "feature": False,
                    "nested": {"base": "file", "file": 2},
                    "from_file": True,
                }
            ),
            encoding="utf-8",
        )

        defaults = {
            "feature": True,
            "nested": {"base": "default", "default": 1},
            "from_defaults": True,
        }
        overrides = {"nested": {"file": 3}, "from_overrides": True}

        loaded = load_config(config_path)
        merged = merge_config(defaults, loaded, overrides)

        assert loaded == {
            "feature": False,
            "nested": {"base": "file", "file": 2},
            "from_file": True,
        }
        assert merged == {
            "feature": False,
            "nested": {"base": "file", "default": 1, "file": 3},
            "from_defaults": True,
            "from_file": True,
            "from_overrides": True,
        }


def test_pyconfig_runtime_context_and_workspace_resolution() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        with patch.dict(
            os.environ,
            {
                "HOSTNAME": "runtime-host",
                "USER": "runtime-user",
                "PY_RUNTIME_MODE": "local",
                "PY_TEMP_WORKSPACE": str(Path(tmp_dir) / "workspace"),
            },
            clear=True,
        ), patch.object(platform, "system", return_value="Linux"), patch.object(
            os, "getpid", return_value=4242
        ):
            context = get_runtime_context()
            workspace = get_temp_workspace(create=True)

        assert context == {
            "host": "runtime-host",
            "user": "runtime-user",
            "pid": 4242,
            "platform": "linux",
            "runtime_mode": "development",
            "temp_workspace": str((Path(tmp_dir) / "workspace").resolve()),
        }
        assert workspace == str((Path(tmp_dir) / "workspace").resolve())
        assert detect_runtime_mode() == "development"
        assert Path(workspace).is_dir()


if __name__ == "__main__":
    test_pyconfig_env_helpers_cover_string_bool_number_and_json()
    test_pyconfig_load_and_merge_order()
    test_pyconfig_runtime_context_and_workspace_resolution()
    print("py/pyconfig smoke test passed")
