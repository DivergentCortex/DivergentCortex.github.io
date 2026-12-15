"""reset_clock behavior against the fixtures shared with tsdates."""

import json
import time
from datetime import datetime, timezone
from unittest.mock import patch

import pytest

from pyconfig import get_env
from pydates import elapsed_ms, next_local_clock_epoch_ms, now_epoch_ms
from pypaths import resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tsdates", "tests", "reset_clock_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)


def _epoch_ms(text: str) -> int:
    return round(datetime.fromisoformat(text.replace("Z", "+00:00")).astimezone(timezone.utc).timestamp() * 1000)


@pytest.fixture
def local_tz(monkeypatch: pytest.MonkeyPatch):
    def _set(name: str) -> None:
        monkeypatch.setenv("TZ", name)
        time.tzset()

    yield _set
    monkeypatch.undo()
    time.tzset()


@pytest.mark.parametrize("case", _CASES["next_local"], ids=[c["name"] for c in _CASES["next_local"]])
def test_next_local_clock_shared_cases(case: dict, local_tz) -> None:
    local_tz(case["tz"])
    result = next_local_clock_epoch_ms(case["hour"], case["minute"], case["meridiem"], _epoch_ms(case["now"]))
    assert result == _epoch_ms(case["expected"])
    assert result > _epoch_ms(case["now"])


@pytest.mark.parametrize("case", _CASES["elapsed"], ids=[str(c["start"]) + "-" + str(c["now"]) for c in _CASES["elapsed"]])
def test_elapsed_shared_cases(case: dict) -> None:
    assert elapsed_ms(case["start"], case["now"]) == case["expected"]


@pytest.mark.parametrize("case", _CASES["invalid"], ids=[repr(c) for c in _CASES["invalid"]])
def test_invalid_input_shared_cases(case: dict) -> None:
    expected = ValueError if case["error"] == "range" else TypeError
    with pytest.raises(expected):
        next_local_clock_epoch_ms(case["hour"], case["minute"], case["meridiem"], 0)


def test_bool_hour_is_rejected() -> None:
    with pytest.raises(TypeError):
        next_local_clock_epoch_ms(True, 0, None, 0)


def test_now_epoch_ms_reads_the_clock_each_call() -> None:
    with patch("pydates.reset_clock.time") as clock:
        clock.time_ns.side_effect = [1_785_000_000_123_999_999, 1_785_000_001_000_000_000]
        assert now_epoch_ms() == 1_785_000_000_123
        assert now_epoch_ms() == 1_785_000_001_000


def test_defaults_use_the_current_clock() -> None:
    with patch("pydates.reset_clock.time") as clock:
        clock.time_ns.return_value = 5_000_000_000
        assert elapsed_ms(1000) == 4000
        # 5000 ms after the epoch is 00:00:05 UTC; a UTC-zone target of 00:01 is 55 s later.
        with patch.dict("os.environ", {"TZ": "UTC"}):
            time.tzset()
            try:
                assert next_local_clock_epoch_ms(0, 1) == 60_000
            finally:
                time.tzset()
