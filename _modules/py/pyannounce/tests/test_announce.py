"""pyannounce: the notice comes from the run's records, and delivery never raises."""
from __future__ import annotations

import importlib
from pathlib import Path

import pytest
from pyprocess import CommandResult, ProcessTimeout

from pyannounce import RunRecord, announce, compose_announcement, read_run_records

# The package exports the announce function under the submodule's own name, so the module
# object is taken from the import system rather than by attribute.
subject = importlib.import_module("pyannounce.announce")


def _line(message: str, level: int, pid: int, time: str = "12:04:36.260") -> str:
    return (f'<![LOG[{message}]LOG]!><time="{time}" date="12-17-2026" component="main" '
            f'context="operator" type="{level}" thread="{pid}" file="reboot.sh:113">\n')


def test_read_run_records_keeps_only_the_named_run(tmp_path: Path) -> None:
    log_file = tmp_path / "ops.reboot_20261217.log"
    log_file.write_text(
        _line("earlier run", 1, 100) + _line("Axon reboot requested", 1, 200, "12:03:30.059")
        + _line("troubleshooting detail", 5, 200) + _line("Axon did not come back ready", 3, 200),
        encoding="utf-8",
    )
    assert read_run_records(log_file, 200) == [
        RunRecord("12:03:30.059", "info", "Axon reboot requested"),
        RunRecord("12:04:36.260", "error", "Axon did not come back ready"),
    ]


def test_read_run_records_missing_file_is_empty(tmp_path: Path) -> None:
    assert read_run_records(tmp_path / "absent.log", 200) == []


def test_compose_states_only_what_was_recorded() -> None:
    topic, body = compose_announcement(
        "Axon", "reboot", "failed", [RunRecord("12:04:36.260", "error", "Axon did not come back ready")],
        initiator="Operator", log_file="/logs/ops.reboot_20261217.log",
    )
    assert topic == "Axon reboot"
    assert body.splitlines() == [
        "[Axon reboot FAILED]", "", "- Initiator: Operator",
        "- 12:04:36.260 error: Axon did not come back ready",
        "- Log: /logs/ops.reboot_20261217.log",
    ]


def test_compose_writes_reconnect_only_when_the_adapter_changed() -> None:
    _topic, plain = compose_announcement("Axon", "reboot", "succeeded")
    _topic, changed = compose_announcement("Axon", "reboot", "succeeded", reconnect_server="axon")
    assert "reconnect" not in plain and "reload" not in plain
    assert "mcp_server_reconnect target=axon" in changed


def test_compose_keeps_the_newest_records_when_bounded() -> None:
    records = [RunRecord("12:00:00.000", "info", f"step {number}") for number in range(subject.MAX_RECORDS + 5)]
    _topic, body = compose_announcement("Synapse", "deploy", "succeeded", records)
    assert f"- Run log: last {subject.MAX_RECORDS} of {subject.MAX_RECORDS + 5} records" in body
    lines = body.splitlines()
    assert "- 12:00:00.000 info: step 0" not in lines
    assert f"- 12:00:00.000 info: step {subject.MAX_RECORDS + 4}" in lines


@pytest.mark.parametrize(("service", "outcome"), [("Axon", "rebooted"), (" ", "failed")])
def test_compose_refuses_caller_mistakes(service: str, outcome: str) -> None:
    with pytest.raises(ValueError):
        compose_announcement(service, "reboot", outcome)


def _announcer(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    python = tmp_path / "synapse" / ".venv" / "bin" / "python3"
    entry = tmp_path / "synapse" / "scripts" / "announce_launch.py"
    python.parent.mkdir(parents=True)
    entry.parent.mkdir(parents=True)
    python.write_text("#!/bin/sh\n", encoding="utf-8")
    python.chmod(0o755)
    entry.write_text("", encoding="utf-8")
    monkeypatch.setenv("MYELINDRITE_ROOT", str(tmp_path))


def test_announce_reports_a_missing_announcer_without_raising(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MYELINDRITE_ROOT", str(tmp_path))
    result = announce(tmp_path, "Axon", "reboot", "succeeded")
    assert not result.delivered and "not found" in result.detail


def test_announce_hands_the_composed_text_to_the_synapse_announcer(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _announcer(tmp_path, monkeypatch)
    seen: dict[str, object] = {}

    def fake_run(argv: list[object], *, timeout_seconds: float, env: dict[str, str]) -> CommandResult:
        seen.update(argv=[str(part) for part in argv], env=env)
        return CommandResult(0, "Announcement delivered: posted=20 failed=0 failures=none\n", "")

    monkeypatch.setattr(subject, "run_command", fake_run)
    result = announce(tmp_path, "Axon", "reboot", "succeeded", records=[RunRecord("12:04:36.260", "info", "restarted")])
    argv = seen["argv"]
    assert result.delivered and result.detail == "Announcement delivered: posted=20 failed=0 failures=none"
    assert argv[argv.index("--event") + 1] == result.body and "--event-all-projects" in argv
    assert argv[argv.index("--event-topic") + 1] == "Axon reboot"


def test_announce_reports_a_refused_or_hung_post_without_raising(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _announcer(tmp_path, monkeypatch)
    monkeypatch.setattr(subject, "run_command", lambda *a, **k: CommandResult(1, "", "Announcement NOT delivered completely: posted=0\n"))
    assert not announce(tmp_path, "Axon", "reboot", "failed").delivered

    def hang(*_a: object, **_k: object) -> CommandResult:
        raise ProcessTimeout("deadline")

    monkeypatch.setattr(subject, "run_command", hang)
    result = announce(tmp_path, "Axon", "reboot", "failed")
    assert not result.delivered and "ProcessTimeout" in result.detail
