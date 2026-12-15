"""The file gate: info and above by default, verbose and debug only when switched on."""
from __future__ import annotations

from pathlib import Path

import pytest

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log, log

_LEVELS = ("debug", "verbose", "info", "success", "warning", "error")
_DEFAULT = ("info", "success", "warning", "error")


def _written(directory: Path) -> str:
    return next(directory.glob("*.log")).read_text(encoding="utf-8")


def _emit() -> None:
    for level in _LEVELS:
        log(f"record-{level}", level)


@pytest.fixture(autouse=True)
def _no_switch(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("CMLOG_LEVEL", raising=False)


def test_default_drops_verbose_and_debug(tmp_path: Path) -> None:
    init_log(join_path(tmp_path, "gate.log"))
    try:
        _emit()
        content = _written(tmp_path)
        for level in _LEVELS:
            assert (f"record-{level}" in content) == (level in _DEFAULT)
    finally:
        close_log()


@pytest.mark.parametrize(("switch", "visible"), [
    ("verbose", ("verbose", *_DEFAULT)),
    ("debug", _LEVELS),
    ("DEBUG", _LEVELS),
    ("info", _DEFAULT),
])
def test_environment_switch_restores_records(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, switch: str, visible: tuple[str, ...],
) -> None:
    monkeypatch.setenv("CMLOG_LEVEL", switch)
    init_log(join_path(tmp_path, "gate.log"))
    try:
        _emit()
        content = _written(tmp_path)
        for level in _LEVELS:
            assert (f"record-{level}" in content) == (level in visible)
    finally:
        close_log()


def test_level_argument_beats_environment(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CMLOG_LEVEL", "debug")
    init_log(join_path(tmp_path, "gate.log"), level="info")
    try:
        _emit()
        assert "record-debug" not in _written(tmp_path)
    finally:
        close_log()


def test_unknown_environment_value_keeps_the_default(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("CMLOG_LEVEL", "error")
    init_log(join_path(tmp_path, "gate.log"))
    try:
        _emit()
        content = _written(tmp_path)
        assert "record-warning" in content
        assert "record-error" in content
        assert "record-info" in content
        assert "record-verbose" not in content
    finally:
        close_log()


@pytest.mark.parametrize("level", ["warning", "error", "nonsense", 5])
def test_unknown_file_level_is_refused_before_any_file_opens(tmp_path: Path, level: object) -> None:
    with pytest.raises(ValueError, match=r"^Unknown file log level\.$"):
        init_log(join_path(tmp_path, "gate.log"), level=level)  # type: ignore[arg-type]
    assert list(tmp_path.glob("*")) == []


def test_console_threshold_is_independent_of_the_file_gate(
    tmp_path: Path, capsys: pytest.CaptureFixture[str],
) -> None:
    init_log(join_path(tmp_path, "gate.log"), console=True, console_level="debug")
    try:
        log("record-debug", "debug")
        assert "record-debug" in capsys.readouterr().err
        assert "record-debug" not in _written(tmp_path)
    finally:
        close_log()
