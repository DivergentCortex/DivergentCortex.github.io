"""test_cli.py - cli.py command coverage: set, list, status, rm against a fake
backend, plus a real exec round trip against the live secretservice backend.

The exec test is the one test in this suite that touches the real Secret
Service (docs/CHANGELOG.md 2026.08.17.005 endorses pysecrets exec as the
non-Python-consumer path, so a fake-backend test of it would not prove the
thing that actually matters: that a value crosses into a child process's
real environment and never touches this process's own stdout or the audit
log). It stores and then removes a throwaway credential in the real keyring.
"""
from __future__ import annotations

import builtins
import contextlib
import io
import os
import pathlib
import sys
import tempfile

import pytest
from pypaths import add_module_path

add_module_path()
import pysecrets.audit as audit_module
from fakes import FakeBackend
from pyconfig import get_env_bool
from pysecrets import cli, credentials
from pysecrets.errors import BackendUnavailable, CredentialNotFound

VALUE_A = "cli-test-value-A"
VALUE_B = "cli-test-value-B"
EXEC_SENTINEL = "sentinel-cli-exec-no-leak-Qw7bXk2Rt"
EXEC_NAME = "test/cli-exec-throwaway"
EXEC_LAUNCH_FAIL_CMD = "pysecrets-test-command-that-does-not-exist-Qw7bXk2Rt"


def _install_fake() -> FakeBackend:
    backend = FakeBackend()
    credentials._backend_instance = backend
    return backend


def _restore() -> None:
    credentials._backend_instance = None


def _run_capturing_stdout(argv: list[str]) -> tuple[int, str]:
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exit_code = cli.main(argv)
    return exit_code, buf.getvalue()


def _run_capturing_child_stdout(argv: list[str]) -> tuple[int, str]:
    """Capture a real subprocess's stdout, not just this process's sys.stdout.

    cli.py's exec command lets the child inherit file descriptor 1 directly
    (subprocess.run without capture_output), so a Python-level
    redirect_stdout does not see it. Redirecting the actual OS file
    descriptor before the child is spawned does.
    """
    saved_fd = os.dup(1)
    with tempfile.TemporaryFile(mode="w+b") as tmp:
        os.dup2(tmp.fileno(), 1)
        try:
            exit_code = cli.main(argv)
        finally:
            os.dup2(saved_fd, 1)
            os.close(saved_fd)
        tmp.seek(0)
        output = tmp.read().decode("utf-8")
    return exit_code, output


def _grep_logs_for(needle_text: str) -> list[str]:
    log_dir = pathlib.Path(audit_module._LOG_DIR)
    if not log_dir.is_dir():
        return []
    needle = needle_text.encode("utf-8")
    return [str(p) for p in log_dir.rglob("*") if p.is_file() and needle in p.read_bytes()]


def test_set_stores_value_via_getpass_never_argv() -> None:
    _install_fake()
    original_getpass = cli.getpass.getpass
    cli.getpass.getpass = lambda prompt="": VALUE_A
    try:
        exit_code, out = _run_capturing_stdout(["set", "test/cli-set"])
        assert exit_code == 0
        assert "Stored test/cli-set." in out
        assert credentials.get_secret("test/cli-set").reveal() == VALUE_A
    finally:
        cli.getpass.getpass = original_getpass
        _restore()


def test_list_shows_names_and_metadata_never_value() -> None:
    _install_fake()
    try:
        credentials.set_secret("test/cli-list-a", VALUE_A, {"rotated": "2026-08-17"})
        credentials.set_secret("test/cli-list-b", VALUE_B)
        exit_code, out = _run_capturing_stdout(["list"])
        assert exit_code == 0
        assert "test/cli-list-a" in out
        assert "test/cli-list-b" in out
        assert VALUE_A not in out
        assert VALUE_B not in out
    finally:
        _restore()


def test_status_existing_prints_metadata() -> None:
    _install_fake()
    try:
        credentials.set_secret("test/cli-status", VALUE_A, {"rotated": "2026-08-17"})
        exit_code, out = _run_capturing_stdout(["status", "test/cli-status"])
        assert exit_code == 0
        assert "test/cli-status" in out
        assert "2026-08-17" in out
        assert VALUE_A not in out
    finally:
        _restore()


def test_status_missing_prints_clean_message_no_traceback() -> None:
    _install_fake()
    try:
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            exit_code = cli.main(["status", "test/cli-status-missing"])
        out = buf.getvalue()
        assert exit_code == 1
        assert "Traceback" not in out
    finally:
        _restore()


def test_rm_confirms_and_deletes() -> None:
    _install_fake()
    original_input = builtins.input
    builtins.input = lambda prompt="": "y"
    try:
        credentials.set_secret("test/cli-rm", VALUE_A)
        exit_code, out = _run_capturing_stdout(["rm", "test/cli-rm"])
        assert exit_code == 0
        assert "Removed test/cli-rm." in out
        try:
            credentials.get_secret("test/cli-rm")
            raised = False
        except CredentialNotFound:
            raised = True
        assert raised
    finally:
        builtins.input = original_input
        _restore()


def test_rm_declines_when_not_confirmed() -> None:
    _install_fake()
    original_input = builtins.input
    builtins.input = lambda prompt="": "n"
    try:
        credentials.set_secret("test/cli-rm-decline", VALUE_A)
        exit_code, out = _run_capturing_stdout(["rm", "test/cli-rm-decline"])
        assert exit_code == 0
        assert "Cancelled." in out
        assert credentials.get_secret("test/cli-rm-decline").reveal() == VALUE_A
    finally:
        builtins.input = original_input
        _restore()


def test_exec_launch_failure_still_produces_audit_row() -> None:
    """reveal() logs a success row before
    subprocess.run() ever runs, so a launch failure (command not found,
    not executable, etc.) that raises instead of returning must still be
    audited. Otherwise the reveal row sits in the forensic log with no
    matching exec row to explain it. Uses FakeBackend so this stays a pure
    launch-failure test with no dependency on the real keyring."""
    _install_fake()
    try:
        credentials.set_secret("test/cli-exec-fail", VALUE_A)
        argv = [
            "exec",
            "--env",
            "PYSECRETS_TEST_VAR=test/cli-exec-fail",
            "--",
            EXEC_LAUNCH_FAIL_CMD,
        ]
        try:
            cli.main(argv)
            raised = False
        except FileNotFoundError:
            raised = True
        assert raised

        assert _grep_logs_for("launch_error=FileNotFoundError") != []
        assert _grep_logs_for(EXEC_LAUNCH_FAIL_CMD) != []
    finally:
        _restore()


def test_live_round_trip_is_skipped_before_keyring_access(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("PYSECRETS_LIVE_TESTS", raising=False)

    def refuse_access(*args: object, **kwargs: object) -> None:
        raise AssertionError("Default tests must not access the live keyring.")

    monkeypatch.setattr(credentials, "set_secret", refuse_access)
    with pytest.raises(pytest.skip.Exception):
        test_exec_real_round_trip_against_secretservice_no_leak()


def test_exec_real_round_trip_against_secretservice_no_leak() -> None:
    """No FakeBackend here: credentials._backend_instance is left at its
    default (None), so credentials.py lazily opens the real
    SecretServiceBackend, exactly as any real consumer would.
    Only the operator opts in with PYSECRETS_LIVE_TESTS=1.
    """
    if not get_env_bool("PYSECRETS_LIVE_TESTS", default=False):
        pytest.skip("Live keyring mutation requires operator-owned PYSECRETS_LIVE_TESTS=1.")
    try:
        credentials.set_secret(EXEC_NAME, EXEC_SENTINEL, {"rotated": "2026-09-03"})
    except BackendUnavailable as exc:
        pytest.skip(f"requires an active Secret Service: {exc}")
    try:
        argv = [
            "exec",
            "--env",
            f"PYSECRETS_TEST_VAR={EXEC_NAME}",
            "--",
            sys.executable,
            "-c",
            "import os, sys; sys.stdout.write(os.environ['PYSECRETS_TEST_VAR'])",
        ]
        exit_code, child_out = _run_capturing_child_stdout(argv)
        assert exit_code == 0
        assert child_out == EXEC_SENTINEL

        hits = _grep_logs_for(EXEC_SENTINEL)
        assert hits == [], f"sentinel leaked into log file(s): {hits}"
    finally:
        credentials.remove_secret(EXEC_NAME)


if __name__ == "__main__":
    test_set_stores_value_via_getpass_never_argv()
    test_list_shows_names_and_metadata_never_value()
    test_status_existing_prints_metadata()
    test_status_missing_prints_clean_message_no_traceback()
    test_rm_confirms_and_deletes()
    test_rm_declines_when_not_confirmed()
    test_exec_launch_failure_still_produces_audit_row()
    test_exec_real_round_trip_against_secretservice_no_leak()
    print("test_cli.py passed (8/8)")
