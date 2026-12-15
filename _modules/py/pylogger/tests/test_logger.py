from __future__ import annotations

import os
import tempfile
import time
import zipfile
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path

add_module_path()
from pydates import coerce_date
from pylogger import close_log, init_log, log
from pylogger.archive import sweep_logs
from pylogger.logger import (
    _LEVEL_COLOR,
    _RESET,
    _SIZE_LIMIT,
    _cmtrace_time,
    _CMTraceConsoleFormatter,
    _loggers,
)


def _read_active(target_path: str, on: date | None = None) -> str:
    """Read back the dated file a template path resolves to for a given day."""
    base, ext = os.path.splitext(target_path)
    stamp = (on or coerce_date(time.time()).date()).strftime("%Y%m%d")
    with open(f"{base}_{stamp}{ext}", "r", encoding="utf-8") as f:
        return f.read()


def test_cmtrace_time_has_no_utc_offset_suffix() -> None:
    """Regression: a prior bug appended a signed UTC-offset suffix to the
    CMTrace time field (13:09:51.747-420). The synthetic +02:00 tzinfo proves
    the fix does not depend on the machine's own timezone."""
    dt = datetime(2026, 1, 1, 13, 9, 51, 747000, tzinfo=timezone(timedelta(hours=2)))
    time_field, _ = _cmtrace_time(dt)
    assert time_field == "13:09:51.747"


def test_backward_compat_single_target_cmtrace_line() -> None:
    """init_log(path) and log(message, level) with no keyword options must
    behave exactly as the pre-multi-target module did."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        target_path = str(Path(tmp_dir) / "default.log")
        init_log(target_path)
        log("started", "info")

        content = _read_active(target_path)
        assert "<![LOG[started]LOG]!>" in content
        assert 'component="test_backward_compat_single_target_cmtrace_line"' in content
        assert 'type="1"' in content


def test_init_log_console_false_skips_console_handler() -> None:
    """console defaults to False: only the file handler is attached. Passing
    console=True attaches a second, console, handler."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        init_log(str(Path(tmp_dir) / "quiet.log"), target_name="quiet")
        assert len(_loggers["quiet"].handlers) == 1

        init_log(str(Path(tmp_dir) / "loud.log"), console=True, target_name="loud")
        assert len(_loggers["loud"].handlers) == 2

        close_log("quiet")
        close_log("loud")


def test_multi_target_isolation() -> None:
    """Two registered targets write to independent files; a call to one
    target never lands in the other's file."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        default_path = str(Path(tmp_dir) / "default.log")
        edit_path = str(Path(tmp_dir) / "edit.log")

        init_log(default_path)
        init_log(edit_path, target_name="edit")

        log("wrote file", "info", target="edit")
        log("query ran", "info")

        edit_content = _read_active(edit_path)
        default_content = _read_active(default_path)

        assert "wrote file" in edit_content
        assert "wrote file" not in default_content
        assert "query ran" in default_content

        close_log("edit")


def test_unregistered_target_requires_explicit_initialization() -> None:
    """A target typo must not send records to an unrelated default log."""
    close_log()
    try:
        log("typo target", "info", target="does-not-exist")
    except RuntimeError as error:
        assert "does-not-exist" in str(error)
    else:
        raise AssertionError("unregistered targets must fail loudly")


def test_component_and_context_override_flow_into_cmtrace_line() -> None:
    """component/context override the auto-derived CMTrace fields for that
    call only, without affecting the wire-format structure."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        target_path = str(Path(tmp_dir) / "default.log")
        init_log(target_path)

        log("override test", "info", component="custom-comp", context="custom-user")

        content = _read_active(target_path)
        assert 'component="custom-comp"' in content
        assert 'context="custom-user"' in content


def test_depth_reports_wrapper_caller_not_the_wrapper_itself() -> None:
    """depth skips extra stack frames so a project wrapper around log()
    reports the wrapper's caller as the origin, not the wrapper function."""

    def project_wrapper(message: str) -> None:
        log(message, "info", depth=1)

    with tempfile.TemporaryDirectory() as tmp_dir:
        target_path = str(Path(tmp_dir) / "default.log")
        init_log(target_path)

        project_wrapper("depth test")

        content = _read_active(target_path)
        depth_line = next(ln for ln in content.splitlines() if "depth test" in ln)
        assert 'component="test_depth_reports_wrapper_caller_not_the_wrapper_itself"' in depth_line


def test_console_scan_format_matches_doctrine_shape() -> None:
    """[timestamp]::[component]::[message]::[source] is the canonical human
    scan format, per cortex-toolbox:doctrine-logging."""
    import logging as _logging

    record = _logging.LogRecord(
        name="test", level=_logging.INFO, pathname="test_logger.py",
        lineno=42, msg="scan format check", args=(), exc_info=None, func="caller_fn",
    )
    line = _CMTraceConsoleFormatter().format(record)
    stripped = line.replace(_RESET, "").replace(_LEVEL_COLOR["info"], "")

    assert stripped.count("]::[") == 3
    assert stripped.startswith("[")
    assert "[caller_fn]" in stripped
    assert "[scan format check]" in stripped
    assert "test_logger.py:42" in stripped


def test_close_log_single_target_leaves_others_registered() -> None:
    """close_log(target_name) releases only that target; close_log() with
    no argument releases every registered target."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        init_log(str(Path(tmp_dir) / "default.log"))
        init_log(str(Path(tmp_dir) / "edit.log"), target_name="edit")

        close_log("edit")
        assert "edit" not in _loggers
        assert "default" in _loggers

        close_log()
        assert len(_loggers) == 0


def test_size_rotation_preserves_the_file_size_ceiling() -> None:
    """A pending record rotates before it would make the active file exceed 500 KB."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        target_path = str(Path(tmp_dir) / "bigfile.log")
        init_log(target_path)

        log("x" * 511_000, "info")
        log("y" * 1_000, "info")

        today = coerce_date(time.time()).date()
        stamp = today.strftime("%Y%m%d")
        with zipfile.ZipFile(Path(tmp_dir) / ".archive" / f".log_archive_{today.isoformat()}.zip") as archive:
            assert archive.getinfo(f"bigfile_{stamp}_001.log").file_size <= _SIZE_LIMIT
        assert not (Path(tmp_dir) / f"bigfile_{stamp}_001.log").exists()
        assert not (Path(tmp_dir) / ".archives").exists()

        active_path = Path(tmp_dir) / f"bigfile_{stamp}.log"
        assert active_path.stat().st_size <= _SIZE_LIMIT
        assert "y" * 1_000 in _read_active(target_path)


def test_oversized_record_is_truncated_to_preserve_the_file_size_ceiling() -> None:
    """One oversized record remains visible without violating the 500 KB ceiling."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        target_path = str(Path(tmp_dir) / "oversized.log")
        init_log(target_path)

        log("x" * 520_000, "info")

        active_content = _read_active(target_path)
        assert "[truncated: entry exceeds 500 KB]" in active_content
        assert len(active_content.encode("utf-8")) <= _SIZE_LIMIT


def test_sweep_survives_concurrent_removal() -> None:
    """A file another process archives between the listing and the read is skipped."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        with patch("pylogger.archive.os.listdir", return_value=["myapp_20200101.log"]):
            assert sweep_logs(tmp_dir, date(2026, 1, 2)) == 0
        assert not (Path(tmp_dir) / ".archive" / ".log_archive_2020-01-01.zip").exists()


if __name__ == "__main__":
    test_cmtrace_time_has_no_utc_offset_suffix()
    test_backward_compat_single_target_cmtrace_line()
    test_init_log_console_false_skips_console_handler()
    test_multi_target_isolation()
    test_unregistered_target_requires_explicit_initialization()
    test_component_and_context_override_flow_into_cmtrace_line()
    test_depth_reports_wrapper_caller_not_the_wrapper_itself()
    test_console_scan_format_matches_doctrine_shape()
    test_close_log_single_target_leaves_others_registered()
    test_size_rotation_preserves_the_file_size_ceiling()
    test_oversized_record_is_truncated_to_preserve_the_file_size_ceiling()
    test_sweep_survives_concurrent_removal()
    print("py/pylogger smoke test passed (12/12)")
