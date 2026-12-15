"""The supported launcher environment keeps CLI stdout version-only."""

import os
import sys
from pathlib import Path

from pypaths import add_module_path
from pyprocess import run_command
from pyversion import get_version_string
from pyversion import version as version_module


def test_version_cli_with_canonical_launcher_path(tmp_path: Path) -> None:
    root = add_module_path()
    (tmp_path / "CHANGELOG.md").write_text("## [2026.01.02.042] - fixture\n", encoding="utf-8")
    result = run_command(
        [sys.executable, version_module.__file__, str(tmp_path)],
        timeout_seconds=5,
        env={**os.environ, "PYTHONPATH": root, "CMLOG_PATH": str(tmp_path / "cli.log")},
    )
    assert result.returncode == 0
    assert result.stdout == get_version_string(path=tmp_path) + "\n"
    assert result.stderr == ""
