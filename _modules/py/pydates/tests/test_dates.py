"""Date parsing and formatting against the cases every language runs."""
from __future__ import annotations

import json
import os
import time
from collections.abc import Iterator
from datetime import date, datetime
from unittest.mock import patch

import pytest

from pyconfig import get_env
from pydates import (
    coerce_date,
    format_local_date,
    format_local_datetime,
    shift_local_date,
)
from pypaths import resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tsdates", "tests", "date_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)


@pytest.fixture(autouse=True)
def case_timezone() -> Iterator[None]:
    if not hasattr(time, "tzset"):
        pytest.skip("Requires POSIX timezone switching.")
    try:
        with patch.dict(os.environ, {"TZ": _CASES["tz"]}):
            time.tzset()
            yield
    finally:
        time.tzset()


@pytest.mark.parametrize("case", _CASES["strings"] + _CASES["numbers"], ids=lambda case: repr(case["value"]))
def test_accepted_value(case: dict) -> None:
    assert format_local_datetime(case["value"]) == case["expected"]
    assert format_local_date(case["value"]) == case["expected"][:10]


@pytest.mark.parametrize("value", _CASES["refused"], ids=repr)
def test_refused_text(value: str) -> None:
    with pytest.raises(TypeError):
        coerce_date(value)


@pytest.mark.parametrize(
    "value", [None, True, float("nan"), float("inf"), object(), [], *_CASES["numbers_refused"]], ids=repr
)
def test_refused_type_or_number(value: object) -> None:
    with pytest.raises(TypeError):
        coerce_date(value)


@pytest.mark.parametrize("case", _CASES["shift"], ids=lambda case: f"{case['value']}{case['days']:+d}")
def test_shift_local_date(case: dict) -> None:
    assert shift_local_date(case["value"], case["days"]) == case["expected"]


@pytest.mark.parametrize("case", _CASES["shift_refused"], ids=lambda case: case["value"])
def test_shift_refuses_bad_date(case: dict) -> None:
    with pytest.raises(TypeError):
        shift_local_date(case["value"], case["days"])


def test_shift_refuses_bad_days_and_range() -> None:
    with pytest.raises(TypeError):
        shift_local_date("2026-01-01", 1.5)  # type: ignore[arg-type]
    with pytest.raises(ValueError):
        shift_local_date("9999-12-31", 1)


@pytest.mark.parametrize("value", [date(2026, 1, 1), datetime(2026, 1, 1, 12, 0)], ids=repr)  # noqa: DTZ001 - naive input is the case
def test_naive_objects_are_local_time(value: date) -> None:
    result = coerce_date(value)
    assert result.strftime("%z") == "-0800"
    assert result.date() == date(2026, 1, 1)
