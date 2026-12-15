"""pyprocess and tsprocess must return identical session-bus text for the shared cases."""

import json
from unittest.mock import patch

import pytest

from pyconfig import get_env
from pypaths import resolve_path
from pyprocess import session_bus_environment

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tsprocess", "tests", "session_bus_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)


@pytest.mark.parametrize("case", _CASES, ids=[c["name"] for c in _CASES])
def test_shared_session_bus_cases(case: dict, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.delenv("XDG_RUNTIME_DIR", raising=False)
    for name, value in case["env"].items():
        monkeypatch.setenv(name, value)
    with patch("pyprocess.session_bus.os.getuid", return_value=case["uid"]):
        assert session_bus_environment() == {"DBUS_SESSION_BUS_ADDRESS": case["expected"]}


def test_does_not_write_this_process_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.delenv("XDG_RUNTIME_DIR", raising=False)
    with patch("pyprocess.session_bus.os.getuid", return_value=1000):
        session_bus_environment()
    import os

    assert "DBUS_SESSION_BUS_ADDRESS" not in os.environ
