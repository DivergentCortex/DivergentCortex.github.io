"""Test-only managed process entry with explicit source admission."""

import pytest

from pypaths import get_script_root, join_path
from pyprocess.managed import ManagedProcess

if __name__ == "__main__":
    assert callable(ManagedProcess.cancel)
    raise SystemExit(pytest.main([
        "-q", join_path(get_script_root(__file__), "pyprocess", "tests")
    ]))
