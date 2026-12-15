"""pylogger and tslogger must redact identically for the shared cases."""

import json

import pytest

from pyconfig import get_env
from pylogger import redact
from pypaths import resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tslogger", "tests", "redaction_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)


@pytest.mark.parametrize("case", _CASES, ids=[c["name"] for c in _CASES])
def test_shared_redaction_cases(case: dict) -> None:
    assert redact(case["input"]) == case["expected"]
