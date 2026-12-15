"""pylogger, tslogger and jslogger must take and write client log records identically.

Every case in ts/tslogger/tests/client_log_cases.json is run here and in the tslogger and jslogger
suites: the same input gives the same refusal code and the same CMTrace message, type and component.
"""

import json
import re
from collections.abc import Iterator
from pathlib import Path

import pytest

from pyconfig import get_env
from pylogger import check_client_log_request, close_log, ingest_client_log, init_log
from pypaths import resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tslogger", "tests", "client_log_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)

TARGET = "browser.parity"
DEFAULT_COMPONENT = "client-fallback"
CMTRACE_LINE = re.compile(
    r'<!\[LOG\[(?P<message>.*)\]LOG\]!><time="[^"]+" date="[^"]+" '
    r'component="(?P<component>[^"]*)" context="[^"]*" type="(?P<type>\d)" thread="\d+" file="[^"]+">'
)


def _expand(value: object) -> object:
    """A {"$repeat", "count", "then"} object becomes the repeated text; everything else is kept."""
    if isinstance(value, dict):
        if set(value) == {"$repeat", "count", "then"}:
            return value["$repeat"] * value["count"] + value["then"]
        return {key: _expand(item) for key, item in value.items()}
    if isinstance(value, list):
        return [_expand(item) for item in value]
    return value


@pytest.fixture
def log_dir(tmp_path: Path) -> Iterator[Path]:
    init_log(str(tmp_path / "parity.log"), target_name=TARGET)
    yield tmp_path
    close_log(TARGET)


@pytest.mark.parametrize("case", _CASES, ids=[c["name"] for c in _CASES])
def test_shared_client_log_cases(log_dir: Path, case: dict) -> None:
    if case["call"] == "ingest":
        refusal = ingest_client_log(
            _expand(case["record"]), origin=case["origin"], host=case["host"], body_length=case["body_length"],
            target=TARGET, default_component=DEFAULT_COMPONENT,
        )
    else:
        refusal = check_client_log_request(
            origin=case["origin"], host=case["host"], content_length=case["content_length"], target=TARGET,
        )
    expect = case["expect"]
    assert (None if refusal is None else refusal.code) == expect["code"]
    lines = "".join(path.read_text(encoding="utf-8") for path in sorted(log_dir.glob("parity_*.log"))).splitlines()
    if expect["line"] is None:
        assert lines == []
        return
    assert len(lines) == 1
    parsed = CMTRACE_LINE.fullmatch(lines[0])
    assert parsed is not None
    assert parsed["message"] == expect["line"]["message"]
    assert int(parsed["type"]) == expect["line"]["type"]
    if "component" in expect["line"]:
        assert parsed["component"] == expect["line"]["component"]
