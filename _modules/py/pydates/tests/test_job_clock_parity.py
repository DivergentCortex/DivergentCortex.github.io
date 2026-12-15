"""pydates and tsdates must return identical text for the shared fixed-clock cases."""

import json
from datetime import datetime, timezone
from unittest.mock import patch

import pytest

from pyconfig import get_env
from pydates import utc_backup_timestamp, utc_job_timestamp
from pypaths import resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tsdates", "tests", "job_clock_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)


@pytest.mark.parametrize("case", _CASES, ids=[c["instant"] for c in _CASES])
def test_shared_fixed_clock_cases(case: dict) -> None:
    instant = datetime.fromisoformat(case["instant"].replace("Z", "+00:00")).astimezone(timezone.utc)
    with patch("pydates.job_clock.datetime") as clock:
        clock.now.return_value = instant
        assert utc_job_timestamp() == case["expected"]


@pytest.mark.parametrize("case", _CASES, ids=[c["instant"] for c in _CASES])
def test_shared_backup_timestamp_cases(case: dict) -> None:
    instant = datetime.fromisoformat(case["instant"].replace("Z", "+00:00")).astimezone(timezone.utc)
    with patch("pydates.job_clock.datetime") as clock:
        clock.now.return_value = instant
        result = utc_backup_timestamp()
        clock.now.assert_called_once_with(timezone.utc)
    assert result == case["backup"]
