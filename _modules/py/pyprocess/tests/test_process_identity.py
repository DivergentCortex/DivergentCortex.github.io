"""Real OS evidence and refusal contracts; no database or inherited identity."""
import json
import os
import sys
from unittest.mock import patch

import pytest

from pyprocess import (
    ProcessInspectionError,
    ProcessNotRunning,
    inspect_parent_chain,
    inspect_process,
    run_command,
)


def test_current_process_instance():
    value = inspect_process(os.getpid())
    assert value.pid == os.getpid()
    assert value.ppid == os.getppid()
    assert value.real_uid == os.getuid()
    assert value.effective_uid == os.geteuid()
    assert value.start_ticks > 0
    assert inspect_process(value.pid) == value


def test_os_parent_ignores_claimed_pid_and_environment():
    program = (
        "import json,os;"
        "from pyprocess import inspect_process;"
        "p=inspect_process(os.getpid());"
        "print(json.dumps({'pid':p.pid,'ppid':p.ppid}))"
    )
    result = run_command([sys.executable, "-c", program, "999", "claimed-advisor"],
                         timeout_seconds=5,
                         env={"PYTHONPATH": os.environ["PYTHONPATH"],
                              "SYNAPSE_AGENT_ID": "poisoned-advisor",
                              "SYNAPSE_LAUNCH_TOKEN": "poisoned"})
    assert result.returncode == 0
    value = json.loads(result.stdout)
    assert value["ppid"] == os.getpid()
    assert value["pid"] not in (999, os.getpid())
    with pytest.raises(ProcessNotRunning):
        inspect_process(value["pid"])


@pytest.mark.parametrize("pid", [0, -1, True, "123"])
def test_invalid_process_reference_refused(pid):
    with pytest.raises(ValueError):
        inspect_process(pid)


def test_inaccessible_evidence_is_not_process_death():
    with patch("pyprocess.process_identity.os.readlink", side_effect=PermissionError(13, "denied")):
        with pytest.raises(ProcessInspectionError) as failure:
            inspect_process(os.getpid())
        assert not isinstance(failure.value, ProcessNotRunning)


def test_changed_process_snapshot_refused():
    with (
        patch("pyprocess.process_identity._stat", side_effect=[(1, 10), (1, 11)]),
        pytest.raises(ProcessInspectionError, match="changed"),
    ):
        inspect_process(os.getpid())


@pytest.mark.parametrize("missing", ["boot_id", "namespace"])
def test_missing_supporting_evidence_does_not_prove_process_death(missing):
    from pathlib import Path

    original = Path.read_text

    def read(path, *args, **kwargs):
        if missing == "boot_id" and path.name == "boot_id":
            raise FileNotFoundError(2, "missing supporting evidence")
        return original(path, *args, **kwargs)

    with (
        patch.object(Path, "read_text", read),
        patch("pyprocess.process_identity.os.readlink",
              side_effect=FileNotFoundError(2, "missing namespace")) if missing == "namespace"
        else patch("pyprocess.process_identity.os.readlink", wraps=os.readlink),
        pytest.raises(ProcessInspectionError) as failure,
    ):
        inspect_process(os.getpid())
    assert not isinstance(failure.value, ProcessNotRunning)


def test_ancestry_limit_is_refusal():
    with pytest.raises(ProcessInspectionError, match="bound"):
        inspect_parent_chain(max_depth=1)


def test_parent_metadata_does_not_require_namespace_handle_but_host_identity_does():
    from pyprocess import inspect_process_link

    with patch("pyprocess.process_identity.os.readlink", side_effect=PermissionError(13, "denied")):
        parent_metadata = inspect_process_link(os.getpid())
        assert parent_metadata.pid == os.getpid()
        assert parent_metadata.ppid == os.getppid()
        assert parent_metadata.start_ticks > 0
        with pytest.raises(ProcessInspectionError):
            inspect_process(os.getpid())
