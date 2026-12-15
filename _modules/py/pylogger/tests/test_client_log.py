from __future__ import annotations

import re
import time
from collections.abc import Iterator
from datetime import UTC, datetime
from pathlib import Path

import pytest

from pypaths import add_module_path

add_module_path()
from pylogger import (
    CLIENT_LOG_CROSS_ORIGIN,
    CLIENT_LOG_INVALID_LENGTH,
    CLIENT_LOG_INVALID_LEVEL,
    CLIENT_LOG_INVALID_RECORD,
    CLIENT_LOG_MAX_BODY_BYTES,
    CLIENT_LOG_TOO_LARGE,
    ClientLogRefusal,
    check_client_log_request,
    close_log,
    ingest_client_log,
    init_log,
)

TARGET = "browser"
SECRET = "ghp_" + "A" * 36
CMTRACE_LINE = re.compile(
    r'<!\[LOG\[(?P<message>.*)\]LOG\]!><time="(?P<time>[^"]+)" date="(?P<date>[^"]+)" '
    r'component="(?P<component>[^"]*)" context="(?P<context>[^"]*)" type="(?P<type>\d)" '
    r'thread="\d+" file="[^"]+">'
)


@pytest.fixture
def log_dir(tmp_path: Path) -> Iterator[Path]:
    init_log(str(tmp_path / "client.log"), target_name=TARGET)
    yield tmp_path
    close_log(TARGET)


def _lines(log_dir: Path) -> list[str]:
    text = "".join(path.read_text(encoding="utf-8") for path in sorted(log_dir.glob("client_*.log")))
    return text.splitlines()


def _record(marker: str, **overrides: object) -> dict[str, object]:
    record: dict[str, object] = {
        "level": "error", "context": "flight-deck", "component": "tasks-api", "source": "requestJson",
        "line": 162, "target": "default", "message": f"Task request failed {marker}",
    }
    record.update(overrides)
    return record


def _ingest(record: object, *, origin: str | None = None, host: str | None = "app.test",
            body_length: int = 300) -> ClientLogRefusal | None:
    return ingest_client_log(
        record, origin=origin, host=host, body_length=body_length,
        target=TARGET, default_component="client-fallback",
    )


def test_accepted_record_is_written_with_client_component_level_and_fields(log_dir: Path) -> None:
    assert _ingest(_record("MARK-ACCEPTED", data={"endpoint": "/api/tasks"})) is None
    (line,) = _lines(log_dir)
    parsed = CMTRACE_LINE.fullmatch(line)
    assert parsed is not None
    assert parsed["component"] == "tasks-api"
    assert parsed["type"] == "3"
    assert "MARK-ACCEPTED" in parsed["message"]
    assert 'context="flight-deck"' in parsed["message"]
    assert 'source="requestJson":162' in parsed["message"]
    assert 'client_target="default"' in parsed["message"]
    assert 'data={"endpoint":"/api/tasks"}' in parsed["message"]


def test_missing_component_falls_back_to_the_callers_default(log_dir: Path) -> None:
    record = _record("MARK-FALLBACK")
    del record["component"]
    assert _ingest(record) is None
    parsed = CMTRACE_LINE.fullmatch(_lines(log_dir)[0])
    assert parsed is not None and parsed["component"] == "client-fallback"


@pytest.mark.parametrize("body", [[1], "text", 7, None])
def test_non_object_body_is_refused_and_logged_as_a_warning(log_dir: Path, body: object) -> None:
    refusal = _ingest(body)
    assert refusal is not None and refusal.code == CLIENT_LOG_INVALID_RECORD
    (line,) = _lines(log_dir)
    parsed = CMTRACE_LINE.fullmatch(line)
    assert parsed is not None and parsed["type"] == "2"
    assert f"code={CLIENT_LOG_INVALID_RECORD}" in parsed["message"]


@pytest.mark.parametrize("level", ["emergency", "INFO", "", None, 3, ["error"], {"a": 1}])
def test_unknown_level_is_refused_not_written_and_never_raises(log_dir: Path, level: object) -> None:
    refusal = _ingest(_record("MARK-LEVEL", level=level))
    assert refusal is not None and refusal.code == CLIENT_LOG_INVALID_LEVEL
    assert not any("MARK-LEVEL" in line for line in _lines(log_dir))


def test_oversize_body_is_refused_and_the_limit_itself_is_accepted(log_dir: Path) -> None:
    refusal = _ingest(_record("MARK-BIG"), body_length=CLIENT_LOG_MAX_BODY_BYTES + 1)
    assert refusal is not None and refusal.code == CLIENT_LOG_TOO_LARGE
    assert not any("MARK-BIG" in line for line in _lines(log_dir))
    assert _ingest(_record("MARK-LIMIT"), body_length=CLIENT_LOG_MAX_BODY_BYTES) is None
    assert any("MARK-LIMIT" in line for line in _lines(log_dir))


def test_cross_origin_is_refused_without_writing_the_record(log_dir: Path) -> None:
    refusal = _ingest(_record("MARK-CROSS"), origin="https://evil.example")
    assert refusal is not None and refusal.code == CLIENT_LOG_CROSS_ORIGIN
    lines = _lines(log_dir)
    assert not any("MARK-CROSS" in line for line in lines)
    assert 'origin="https://evil.example"' in lines[0]


@pytest.mark.parametrize("origin,host", [
    ("null", "app.test"), ("null", None), ("https://app.test", None), ("https://app.test", ""),
    ("http://[::1", "app.test"), ("https://app.test.evil.example", "app.test"),
])
def test_origins_that_do_not_name_the_host_are_refused(log_dir: Path, origin: str, host: str | None) -> None:
    refusal = _ingest(_record("MARK-ORIGIN"), origin=origin, host=host)
    assert refusal is not None and refusal.code == CLIENT_LOG_CROSS_ORIGIN


@pytest.mark.parametrize("origin", [None, "", "https://app.test", "http://APP.test"])
def test_same_origin_or_no_origin_is_accepted(log_dir: Path, origin: str | None) -> None:
    assert _ingest(_record("MARK-SAME"), origin=origin) is None
    assert any("MARK-SAME" in line for line in _lines(log_dir))


def test_terminator_and_newlines_cannot_forge_or_split_a_record(log_dir: Path) -> None:
    forged = '<![LOG[forged]LOG]!><time="00:00:00.000" date="01-01-2000" component="x" context="x" type="1">'
    record = _record(
        "MARK-INJECT", message=f"first\n{forged}\r\nsecond ]LOG]!>", source=f"s]LOG]!>{forged}",
        data={"k": f"v]LOG]!>\n{forged}"},
    )
    assert _ingest(record) is None
    lines = _lines(log_dir)
    assert len(lines) == 1
    parsed = CMTRACE_LINE.fullmatch(lines[0])
    assert parsed is not None
    assert parsed["message"].count("]LOG]!>") == 0
    assert parsed["date"] != "01-01-2000"


def test_component_cannot_inject_attributes_into_the_cmtrace_record(log_dir: Path) -> None:
    assert _ingest(_record("MARK-COMPONENT", component='x" type="1" file="forged.py:1')) is None
    (line,) = _lines(log_dir)
    parsed = CMTRACE_LINE.fullmatch(line)
    assert parsed is not None
    assert re.fullmatch(r"[A-Za-z0-9._-]+", parsed["component"])
    assert parsed["type"] == "3"
    assert re.search(r'type="3" thread="\d+" file="client_log\.py:\d+">$', line)


def test_component_that_is_all_unsafe_text_or_overlong_stays_bounded(log_dir: Path) -> None:
    assert _ingest(_record("MARK-LONG", component="c" * 500)) is None
    assert _ingest(_record("MARK-EMPTY", component="")) is None
    parsed = [CMTRACE_LINE.fullmatch(line) for line in _lines(log_dir)]
    assert parsed[0] is not None and parsed[0]["component"] == "c" * 64
    assert parsed[1] is not None and parsed[1]["component"] == "client-fallback"


def test_credential_shaped_values_are_redacted_wherever_they_appear(log_dir: Path) -> None:
    record = _record(
        "MARK-SECRET", message=f"token {SECRET} MARK-SECRET", component=SECRET, context=SECRET,
        source=SECRET, target=SECRET, data={"header": f"Bearer {'b' * 30}", "nested": {"key": SECRET}},
    )
    assert _ingest(record) is None
    text = "\n".join(_lines(log_dir))
    assert SECRET not in text
    assert "b" * 30 not in text
    assert "[REDACTED]" in text


def test_secret_straddling_the_message_limit_is_redacted_before_it_is_cut(log_dir: Path) -> None:
    message = "x" * 995 + SECRET
    assert _ingest(_record("MARK-CUT", message=message)) is None
    text = "\n".join(_lines(log_dir))
    assert "ghp_" not in text
    assert "...[truncated, " in text


def test_message_and_data_are_bounded_with_a_marker_naming_the_full_length(log_dir: Path) -> None:
    assert _ingest(_record("MARK-BOUND", message="m" * 5000, data={"d": "z" * 9000})) is None
    (line,) = _lines(log_dir)
    assert "...[truncated, 5000 chars total]" in line
    assert re.search(r"\.\.\.\[truncated, \d+ chars total\]$", CMTRACE_LINE.fullmatch(line)["message"])  # type: ignore[index]
    assert len(line) < 6000


def test_lone_surrogate_and_non_ascii_text_do_not_break_the_file_write(log_dir: Path) -> None:
    assert _ingest(_record("MARK-UNICODE", message="MARK-UNICODE bad \ud800 end é中", data={"k": "\ud800"})) is None
    (line,) = _lines(log_dir)
    assert "MARK-UNICODE" in line


def test_line_is_stamped_with_the_servers_local_time_at_ingestion_not_the_clients(
    log_dir: Path, monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("TZ", "Pacific/Auckland")
    time.tzset()
    try:
        record = _record("MARK-TIME", timestamp="1999-01-01T00:00:00Z", time="23:59:59.999", date="12-31-1999")
        before = datetime.now().replace(microsecond=0)  # noqa: DTZ005 - the server's local clock is the subject
        assert _ingest(record) is None
        after = datetime.now()  # noqa: DTZ005
        parsed = CMTRACE_LINE.fullmatch(_lines(log_dir)[0])
        assert parsed is not None
        stamp = datetime.strptime(  # noqa: DTZ007 - the logged stamp is local time with no offset
            f"{parsed['date']} {parsed['time']}", "%m-%d-%Y %H:%M:%S.%f",
        )
        assert before <= stamp <= after
        assert not parsed["time"].endswith("Z") and "+" not in parsed["time"]
        assert stamp.hour != datetime.now(UTC).hour  # Auckland is never within an hour of UTC
    finally:
        monkeypatch.undo()
        time.tzset()


def test_refusal_names_its_code_and_the_origin_but_not_the_record_content(log_dir: Path) -> None:
    _ingest(_record("MARK-PRIVATE", message=f"secret body {SECRET}"), origin="https://evil.example")
    (line,) = _lines(log_dir)
    assert "MARK-PRIVATE" not in line and SECRET not in line
    assert f"code={CLIENT_LOG_CROSS_ORIGIN}" in line


def test_accepted_verbose_record_is_dropped_by_the_file_level_gate(log_dir: Path) -> None:
    assert _ingest(_record("MARK-VERBOSE", level="verbose")) is None
    assert _lines(log_dir) == []


def test_unregistered_target_raises_instead_of_writing_elsewhere(log_dir: Path) -> None:
    with pytest.raises(RuntimeError):
        ingest_client_log(
            _record("MARK-TARGET"), origin=None, host="app.test", body_length=10,
            target="never-initialized", default_component="client-fallback",
        )


def _check(content_length: str | None, *, origin: str | None = None, host: str | None = "app.test",
           ) -> ClientLogRefusal | None:
    return check_client_log_request(origin=origin, host=host, content_length=content_length, target=TARGET)


@pytest.mark.parametrize("content_length", [None, "0", "300", str(CLIENT_LOG_MAX_BODY_BYTES), " 42 "])
def test_pre_read_check_passes_an_absent_or_in_limit_length_and_writes_nothing(
    log_dir: Path, content_length: str | None,
) -> None:
    assert _check(content_length, origin="https://app.test") is None
    assert _lines(log_dir) == []


def test_pre_read_check_refuses_a_length_past_the_limit_and_logs_it(log_dir: Path) -> None:
    refusal = _check(str(CLIENT_LOG_MAX_BODY_BYTES + 1))
    assert refusal is not None and refusal.code == CLIENT_LOG_TOO_LARGE
    (line,) = _lines(log_dir)
    parsed = CMTRACE_LINE.fullmatch(line)
    assert parsed is not None and parsed["type"] == "2"
    assert f"code={CLIENT_LOG_TOO_LARGE}" in parsed["message"]
    assert f'body_length="{CLIENT_LOG_MAX_BODY_BYTES + 1}"' in parsed["message"]


@pytest.mark.parametrize("content_length", ["", "-1", "1e3", "0x10", "12abc", "١٢", "1 2", "+5"])
def test_pre_read_check_refuses_a_length_that_is_not_a_byte_count(log_dir: Path, content_length: str) -> None:
    refusal = _check(content_length)
    assert refusal is not None and refusal.code == CLIENT_LOG_INVALID_LENGTH
    (line,) = _lines(log_dir)
    assert f"code={CLIENT_LOG_INVALID_LENGTH}" in line


def test_pre_read_check_refuses_cross_origin_before_reading_the_length(log_dir: Path) -> None:
    refusal = _check("not-a-number", origin="https://evil.example")
    assert refusal is not None and refusal.code == CLIENT_LOG_CROSS_ORIGIN
    (line,) = _lines(log_dir)
    assert 'origin="https://evil.example"' in line


def test_pre_read_refusal_cannot_forge_a_record_through_the_length_header(log_dir: Path) -> None:
    forged = '\r\n<![LOG[forged]LOG]!><time="00:00:00.000" date="01-01-2000" component="x" context="x" type="1">'
    assert _check(f"5{forged}") is not None
    lines = _lines(log_dir)
    assert len(lines) == 1
    parsed = CMTRACE_LINE.fullmatch(lines[0])
    assert parsed is not None and parsed["message"].count("]LOG]!>") == 0


def test_stopped_stream_past_the_limit_is_refused_on_size_not_record(log_dir: Path) -> None:
    refusal = _ingest(None, body_length=CLIENT_LOG_MAX_BODY_BYTES + 1)
    assert refusal is not None and refusal.code == CLIENT_LOG_TOO_LARGE
