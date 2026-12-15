"""Bounded test-only verification entry for pypaths."""

from pypaths import add_module_path

add_module_path()

import sys

import pytest
from pylogger import log
from pypaths import get_module_root, join_path
from pyprocess import run_command


def verify() -> None:
    root = get_module_root()
    log("Running pypaths verification.", "info")
    status = pytest.main(["-q", join_path(root, "tests")])
    files = [join_path(root, part) for part in (
        "lexical.py", "__init__.py", "tests/test_lexical.py"
    )]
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
            status = 1
    log(f"Pypaths verification exit status: {int(status)}.", "info")
    raise SystemExit(status)


if __name__ == "__main__":
    verify()
