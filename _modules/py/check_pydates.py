"""Test-only entry for dates tests and bounded source checks."""

import sys

import pytest

from pypaths import get_script_root, join_path
from pyprocess import run_command


def quality_checks() -> None:
    root = get_script_root(__file__)
    files = [join_path(root, "pydates", part) for part in (
        "job_clock.py", "__init__.py", "tests/test_job_clock.py"
    )]
    status = 0
    for arguments in (
        ["ruff", "check", *files],
        ["ruff", "format", "--check", *files],
        ["mypy", "--strict", "--follow-imports=silent", *files],
    ):
        result = run_command(
            [sys.executable, "-m", *arguments], timeout_seconds=60, env={}
        )
        sys.stdout.write(result.stdout)
        sys.stderr.write(result.stderr)
        if result.returncode:
            status = result.returncode
    raise SystemExit(status)


if __name__ == "__main__":
    raise SystemExit(pytest.main(["-q", join_path(get_script_root(__file__), "pydates", "tests")]))
