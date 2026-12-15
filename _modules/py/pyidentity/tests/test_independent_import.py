"""Import the complete public module with application imports blocked from startup."""
from __future__ import annotations

import os
import sys
from pathlib import Path

from pyprocess import run_command

_PROBE = """
import builtins
import sys

original_import = builtins.__import__
forbidden = {"data", "db", "synapse", "agent_launch", "identity", "identity_route",
             "paths", "running_version", "library_logs", "handlers", "wake", "dashboard"}

def independent_import(name, globals=None, locals=None, fromlist=(), level=0):
    if level == 0 and name.split(".", 1)[0] in forbidden:
        raise AssertionError("application dependency requested: " + name)
    return original_import(name, globals, locals, fromlist, level)

builtins.__import__ = independent_import
import pyidentity

assert not forbidden.intersection(sys.modules)
for name in ("reserve_agent_instance", "activate_launch_identity", "register_agent_identity",
             "bind_managed_host", "bootstrap_parent_host", "auto_register",
             "verify_process_binding", "shutdown_generation", "release_agent_instance",
             "abandon_agent_instance", "reclaim_stale_reservations", "handle_control",
             "serve_recorded_host", "watch_binding", "establish_lease", "release_lease",
             "close_binding_if_host_dead", "record_tool_service", "detach_current_process",
             "get_agent_instance_reservation", "announce_presence", "record_departure"):
    assert callable(getattr(pyidentity, name)), name
# A consumer's startup: a credential name and no host object, then the same operations.
pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300)
assert pyidentity.default_roster_globs()
assert not forbidden.intersection(sys.modules)
print("independent_import_ok")
"""


def test_public_lifecycle_imports_without_application_code(tmp_path: Path) -> None:
    result = run_command(
        [sys.executable, "-c", _PROBE],
        env={"PYTHONPATH": os.pathsep.join(path for path in sys.path if path)},
        cwd=tmp_path,
        timeout_seconds=10,
        max_output_bytes=4096,
    )
    assert result.returncode == 0, result.stderr
    assert result.stdout.strip() == "independent_import_ok"
