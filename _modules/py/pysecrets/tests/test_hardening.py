"""Audit hardening remains bounded and best-effort without touching file flags."""

from unittest.mock import patch

import pysecrets.audit as audit_module
import pytest
from pyprocess import CommandResult, ProcessTimeout


@pytest.mark.parametrize("outcome", [0, 1, ProcessTimeout("fixture deadline")])
def test_hardening_uses_canonical_deadline_and_warns_on_failure(outcome: int | Exception) -> None:
    with (
        patch.object(audit_module, "_hardened", False),
        patch.object(audit_module.glob, "glob", return_value=["fixture.log"]),
        patch.object(audit_module, "run_command") as run,
        patch.object(audit_module, "log") as log,
    ):
        if isinstance(outcome, Exception):
            run.side_effect = outcome
        else:
            run.return_value = CommandResult(outcome, "", "")
        audit_module._harden_log_files()
        assert run.call_args.args == (["chattr", "+a", "fixture.log"],)
        assert run.call_args.kwargs["timeout_seconds"] == 2
        assert isinstance(run.call_args.kwargs["env"], dict)
        assert log.call_args_list[0].args[1] == "info"
        assert log.call_args_list[-1].args[1] == ("success" if outcome == 0 else "warning")
        audit_module._harden_log_files()
        run.assert_called_once()
