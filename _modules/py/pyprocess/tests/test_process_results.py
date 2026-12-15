"""Process result helpers: duration, success, binary lookup and capped text."""

import sys
from unittest.mock import patch

import pytest

from pyprocess import (
    CommandResult,
    ProcessError,
    cap_text,
    require_binary,
    run_command,
    to_capped_dict,
)

ENV = {"PATH": "/usr/bin:/bin"}


def test_run_command_reports_duration_and_succeeded() -> None:
    result = run_command([sys.executable, "-c", "pass"], timeout_seconds=20, env=ENV)
    assert result.returncode == 0
    assert result.succeeded is True
    assert isinstance(result.duration_ms, int) and result.duration_ms >= 0


def test_nonzero_exit_is_data_not_succeeded() -> None:
    result = run_command([sys.executable, "-c", "raise SystemExit(3)"], timeout_seconds=20, env=ENV)
    assert result.returncode == 3
    assert result.succeeded is False


def test_hand_built_result_keeps_positional_shape() -> None:
    result = CommandResult(0, "", "")
    assert result.duration_ms == 0
    assert result.succeeded is True


def test_lone_surrogate_stdin_is_refused_before_launch() -> None:
    with patch("pyprocess.process.subprocess.Popen") as popen:
        with pytest.raises(ProcessError) as caught:
            run_command([sys.executable, "-c", "pass"], timeout_seconds=20, env=ENV, stdin="ok\ud800bad")
        popen.assert_not_called()
    assert "bad" not in str(caught.value)
    assert "ok" not in str(caught.value)


def test_valid_unicode_stdin_still_reaches_the_child() -> None:
    result = run_command(
        [sys.executable, "-c", "import sys; print(sys.stdin.read(), end='')"],
        timeout_seconds=20, env=ENV, stdin="héllo",
    )
    assert result.stdout == "héllo"


def test_require_binary_passes_for_a_present_binary() -> None:
    require_binary("sh")


def test_require_binary_names_the_missing_binary_and_hint() -> None:
    with pytest.raises(ProcessError) as caught:
        require_binary("definitely-not-a-real-binary-3054", "Install it first.")
    assert str(caught.value) == "definitely-not-a-real-binary-3054 was not found on PATH. Install it first."


def test_require_binary_without_hint() -> None:
    with pytest.raises(ProcessError) as caught:
        require_binary("definitely-not-a-real-binary-3054")
    assert str(caught.value) == "definitely-not-a-real-binary-3054 was not found on PATH."


def test_cap_text_leaves_short_text_alone() -> None:
    assert cap_text("abc", 3) == ("abc", False)
    assert cap_text("", 0) == ("", False)


def test_cap_text_truncates_with_the_exact_marker() -> None:
    text, truncated = cap_text("abcdefghij", 4)
    assert truncated is True
    assert text == "abcd\n... [truncated, 6 more characters]"


def test_to_capped_dict_has_the_baseline_keys_and_caps_each_stream() -> None:
    result = CommandResult(1, "x" * 10, "y" * 3, 42)
    payload = to_capped_dict(result, 5, "git status")
    assert list(payload) == [
        "command", "exit_code", "stdout", "stdout_truncated", "stderr",
        "stderr_truncated", "succeeded", "duration_ms",
    ]
    assert payload["command"] == "git status"
    assert payload["exit_code"] == 1
    assert payload["stdout"] == "xxxxx\n... [truncated, 5 more characters]"
    assert payload["stdout_truncated"] is True
    assert payload["stderr"] == "yyy"
    assert payload["stderr_truncated"] is False
    assert payload["succeeded"] is False
    assert payload["duration_ms"] == 42
