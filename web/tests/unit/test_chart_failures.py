"""Failure-path proof for chart verification resource owners."""

from builtins import ExceptionGroup
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from e2e import test_chart_e2e as chart_e2e
from fixtures import chart_fixture
from pyconfig import get_raw_environment
from pylogger import log
from pypaths import join_path
from pyprocess import run_command


def log_text(root: Path) -> str:
    path = root
    log(f"Chart failure evidence read requested: evidence={root}", "verbose")
    try:
        records = []
        for path in root.rglob("*.log"):
            records.append(path.read_text())
        assert records, f"No persistent chart evidence at {root}"
    except (OSError, UnicodeError, AssertionError) as error:
        log(f"Chart failure evidence read failed: evidence={root}, path={path}, "
            f"error_type={type(error).__name__}, error={error!r}", "error")
        raise
    log(f"Chart failure evidence read verified: evidence={root}, files={len(records)}", "verbose")
    return "\n".join(records)


def test_consumer_setup_failure_keeps_original_and_scope(tmp_path, monkeypatch):
    cause = OSError("assembly sentinel")
    monkeypatch.setattr(chart_e2e, "make_site", Mock(side_effect=cause))
    with pytest.raises(ExceptionGroup) as caught:
        chart_e2e.verify_chart_case(None, tmp_path / "case", "http://fixture", "fixture")
    assert caught.value.exceptions == (cause,)
    records = log_text(tmp_path)
    assert "operation=assemble consumer" in records
    assert "assembly sentinel" in records and "mode=fixture" in records


def test_process_cleanup_continues_and_retains_both_failures(tmp_path, monkeypatch, real_settings):
    web = tmp_path / "stub"
    (web / "palimpsest" / "api").mkdir(parents=True)
    (web / "tests" / "fixtures").mkdir(parents=True)
    (web / "tests" / "fixtures" / "chart_usage_fixture.py").write_text("")
    (web / "config").mkdir()
    launch_error = RuntimeError("launch sentinel")
    cleanup_error = OSError("cleanup sentinel")
    good = Mock()
    good.cancel.return_value = SimpleNamespace(stdout="", stderr="", cleanup_state="absent")
    bad = Mock()
    bad.cancel.side_effect = cleanup_error
    monkeypatch.setattr(chart_e2e, "make_site", Mock(return_value=web))
    monkeypatch.setattr(chart_e2e, "load_config", Mock(return_value={
        "frontend": {}, "api": {}, "areas": [{}],
    }))
    monkeypatch.setattr(chart_e2e, "load_settings", Mock(return_value=SimpleNamespace(modules_python="fixture")))
    monkeypatch.setattr(chart_e2e, "checked", Mock())
    monkeypatch.setattr(chart_e2e, "spawn_managed", Mock(side_effect=[good, bad, launch_error]))
    with pytest.raises(ExceptionGroup) as caught:
        chart_e2e.verify_chart_case(real_settings, tmp_path / "case", "http://fixture", "fixture")
    assert caught.value.exceptions == (launch_error, cleanup_error)
    good.cancel.assert_called_once()
    bad.cancel.assert_called_once()
    records = log_text(tmp_path)
    assert "operation=run consumer" in records and "Chart process cleanup failed" in records
    assert "Chart browser case and cleanup passed" not in records


def test_public_input_failure_is_logged(tmp_path, monkeypatch):
    monkeypatch.setattr(chart_e2e, "require_env", Mock(side_effect=KeyError("input sentinel")))
    with pytest.raises(KeyError):
        chart_e2e.test_chart_browser()
    assert "operation=load test inputs" in log_text(tmp_path)


def test_fixture_bind_failure_is_logged(tmp_path, monkeypatch):
    cause = OSError("bind sentinel")
    monkeypatch.setattr(chart_fixture, "ThreadingHTTPServer", Mock(side_effect=cause))
    with pytest.raises(OSError) as caught, chart_fixture.chart_backend():
        pytest.fail("Failed listener must not yield")
    assert caught.value is cause
    assert "Chart fixture startup failed" in log_text(tmp_path)


def test_fixture_partial_start_closes_listener(tmp_path, monkeypatch):
    server = Mock()
    thread = Mock()
    thread.start.side_effect = RuntimeError("thread sentinel")
    monkeypatch.setattr(chart_fixture, "ThreadingHTTPServer", Mock(return_value=server))
    monkeypatch.setattr(chart_fixture, "Thread", Mock(return_value=thread))
    with pytest.raises(RuntimeError), chart_fixture.chart_backend():
        pytest.fail("Failed thread must not yield")
    server.server_close.assert_called_once()
    server.shutdown.assert_not_called()
    assert "thread sentinel" in log_text(tmp_path)


def test_fixture_shutdown_failure_still_closes_and_joins(tmp_path, monkeypatch):
    server = Mock(server_port=1234)
    server.shutdown.side_effect = OSError("shutdown sentinel")
    thread = Mock()
    thread.is_alive.side_effect = [True, False]
    monkeypatch.setattr(chart_fixture, "ThreadingHTTPServer", Mock(return_value=server))
    monkeypatch.setattr(chart_fixture, "Thread", Mock(return_value=thread))
    with pytest.raises(ExceptionGroup), chart_fixture.chart_backend():
        pass
    server.server_close.assert_called_once()
    thread.join.assert_called_once_with(timeout=3)
    records = log_text(tmp_path)
    assert "operation=shutdown" in records and "shutdown sentinel" in records
    assert "Chart fixture stopped" not in records


def test_fixture_response_failure_keeps_request_context(tmp_path, monkeypatch):
    server = Mock(server_port=1234)
    factory = Mock(return_value=server)
    thread = Mock()
    thread.is_alive.side_effect = [True, False]
    monkeypatch.setattr(chart_fixture, "ThreadingHTTPServer", factory)
    monkeypatch.setattr(chart_fixture, "Thread", Mock(return_value=thread))
    with chart_fixture.chart_backend():
        handler_type = factory.call_args.args[1]
        handler = object.__new__(handler_type)
        handler.path = "/api/usage/daily-providers"
        handler.send_response = Mock()
        handler.send_header = Mock()
        handler.end_headers = Mock()
        handler.wfile = Mock()
        handler.wfile.write.side_effect = BrokenPipeError("delivery sentinel")
        with pytest.raises(BrokenPipeError):
            handler.do_GET()
    records = log_text(tmp_path)
    assert "Chart fixture response failed: path=/api/usage/daily-providers" in records
    assert "delivery sentinel" in records


@pytest.mark.parametrize("mode,invalid_foundation,status", [("invalid", False, 2), ("chart", True, 127)])
def test_shell_failures_keep_exit_status_and_record(tmp_path, real_settings, mode, invalid_foundation, status):
    evidence = tmp_path / "shell"
    foundation = str(tmp_path / "absent") if invalid_foundation else real_settings.foundation_dir
    result = run_command([
        "bash", join_path(real_settings.web_dir, "tests", "run_chart_e2e.sh"),
        real_settings.web_dir, foundation, join_path(real_settings.site_root, "_modules"), str(evidence), mode,
    ], env=get_raw_environment(), timeout_seconds=10)
    assert result.returncode == status
    records = log_text(tmp_path)
    assert "Chart suite requested" in records and f"exit={status}" in records
    assert 'type="3"' in records


def test_javascript_runner_failure_boundaries(tmp_path, real_settings):
    frontend = join_path(real_settings.foundation_dir, "frontend")
    source = join_path(frontend, "tests", "unit", "chartLifecycle.driver.mjs")
    evidence = tmp_path / "javascript"
    operation = "run lifecycle tests"
    log(f"Chart lifecycle verification requested: source={source}, evidence={evidence}", "info")
    try:
        result = run_command([
            "node", "--experimental-vm-modules", source, frontend, str(evidence),
        ], env=get_raw_environment(), cwd=frontend, timeout_seconds=20)
        operation = "write lifecycle output"
        (tmp_path / "javascript.txt").write_text(result.stdout + result.stderr)
        operation = "verify lifecycle result"
        assert result.succeeded, result.stdout + result.stderr
        assert "# pass 6" in result.stdout
        records = log_text(evidence)
        assert "Chart lifecycle fault scenarios completed: cases=6" in records
    except (OSError, UnicodeError, RuntimeError, AssertionError) as error:
        log(f"Chart lifecycle verification failed: operation={operation}, source={source}, "
            f"evidence={evidence}, error_type={type(error).__name__}, error={error!r}", "error")
        raise
    log(f"Chart lifecycle verification passed: source={source}, evidence={evidence}, cases=6", "success")
