"""Console thresholds never filter the file target."""
from __future__ import annotations

from pathlib import Path

import pytest

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log, log

_LEVELS = ("debug", "verbose", "info", "success", "warning", "error")


@pytest.mark.parametrize(("threshold", "visible"), [
    (None, _LEVELS),
    ("DEBUG", _LEVELS),
    ("VERBOSE", ("verbose", "info", "success", "warning", "error")),
    ("INFO", ("info", "success", "warning", "error")),
    ("SUCCESS", ("success", "warning", "error")),
    ("WARNING", ("warning", "error")),
    ("ERROR", ("error",)),
    ("wArNiNg", ("warning", "error")),
])
def test_console_threshold_leaves_file_unfiltered(
    tmp_path: Path, capsys: pytest.CaptureFixture[str],
    threshold: str | None, visible: tuple[str, ...],
) -> None:
    path = join_path(tmp_path, "console.log")
    if threshold is None:
        init_log(path, console=True, level="debug")
    else:
        init_log(path, console=True, console_level=threshold, level="debug")
    try:
        for level in _LEVELS:
            log(f"record-{level}", level)
        captured = capsys.readouterr()
        assert captured.out == ""
        content = next(tmp_path.glob("*.log")).read_text(encoding="utf-8")
        for level in _LEVELS:
            assert (f"record-{level}" in captured.err) == (level in visible)
            assert f"record-{level}" in content
    finally:
        close_log()


def test_console_disabled_stays_disabled(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    init_log(join_path(tmp_path, "quiet.log"), console_level="error", level="debug")
    try:
        log("debug-file-record", "debug")
        captured = capsys.readouterr()
        assert captured.out == captured.err == ""
        assert "debug-file-record" in next(tmp_path.glob("*.log")).read_text(encoding="utf-8")
    finally:
        close_log()


@pytest.mark.parametrize("console", [False, True])
def test_invalid_level_preserves_existing_target(tmp_path: Path, console: bool) -> None:
    init_log(join_path(tmp_path, "existing.log"), level="debug")
    try:
        with pytest.raises(ValueError, match=r"^Unknown console log level\.$"):
            init_log(join_path(tmp_path, "rejected.log"), console=console, console_level="private-invalid-level")
        log("existing-target-survived", "debug")
        assert list(tmp_path.glob("rejected*")) == []
        assert "existing-target-survived" in next(tmp_path.glob("*.log")).read_text(encoding="utf-8")
    finally:
        close_log()
