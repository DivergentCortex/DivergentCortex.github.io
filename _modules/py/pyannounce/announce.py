"""Fleet announcements: one notice, built from a run's own log, posted to Synapse project threads.

Any script or service calls announce() with what it did and how it ended. The notice body is
taken from the CMTrace records the caller already wrote for that run, so a notice cannot state
what the caller did not record. Posting belongs to Synapse: this module hands the finished
text to Synapse's own announcer and never opens Synapse's database.

Delivery rules, owned here so every caller behaves the same:
  - destinations are the projects that hold agents, chosen by Synapse's announcer;
  - the post never asks for a wake (Synapse setting notify.wake.launcher_announcements_enabled);
  - a reconnect instruction appears only when the caller says its MCP adapter code changed;
  - a failed delivery is reported to the caller and never raised, so an announcement cannot
    fail the operation it describes.
"""
from __future__ import annotations

import os
import re
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from pylogger import log, scrub
from pyprocess import ProcessError, run_command

OUTCOMES = ("started", "succeeded", "failed", "refused")
MAX_RECORDS = 40
MAX_RECORD_CHARS = 400
POST_TIMEOUT_SECONDS = 120.0

_LEVEL_NAMES = {"1": "info", "2": "warning", "3": "error"}
_RECORD = re.compile(
    r'<!\[LOG\[(?P<message>.*?)\]LOG\]!><time="(?P<time>[^"]*)" date="[^"]*" component="[^"]*" '
    r'context="[^"]*" type="(?P<type>\d)" thread="(?P<thread>\d+)" file="[^"]*">',
    re.DOTALL,
)


@dataclass(frozen=True)
class RunRecord:
    """One CMTrace record the caller wrote during the announced run."""

    time: str
    level: str
    message: str


@dataclass(frozen=True)
class AnnounceResult:
    """What happened to one announcement. delivered is true only when Synapse's announcer
    reported a complete delivery; detail carries its one-line account or the reason it did
    not run. topic and body are the text that was sent, or would have been."""

    delivered: bool
    detail: str
    topic: str
    body: str


def read_run_records(log_file: str | os.PathLike[str], pid: int) -> list[RunRecord]:
    """Return the info, warning and error records process pid wrote to log_file, oldest first.

    The CMTrace thread field carries the writing process id, which is how one run is told
    from the others in a shared daily file. Verbose and debug records are left out. A missing
    or unreadable file returns an empty list after a warning; the announcement still goes out.
    """
    try:
        text = Path(log_file).read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        log(f"Announcement run log not readable log_file={log_file} error_type={type(exc).__name__}", "warning")
        return []
    records = [
        RunRecord(match["time"], _LEVEL_NAMES[match["type"]], " ".join(match["message"].split()))
        for match in _RECORD.finditer(text)
        if int(match["thread"]) == pid and match["type"] in _LEVEL_NAMES
    ]
    log(f"Announcement run log read log_file={log_file} pid={pid} records={len(records)}", "info")
    return records


def compose_announcement(
    service: str, action: str, outcome: str, records: Sequence[RunRecord] = (), *,
    initiator: str = "", reconnect_server: str = "", log_file: str = "",
) -> tuple[str, str]:
    """Build (topic, body) for one notice. Every factual line comes from records.

    The title is '[<service> <action> <OUTCOME>]'. reconnect_server names the MCP server whose
    adapter code changed; without it no reconnect instruction is written. Record text is
    scrubbed of credentials and bounded, and the newest records are kept when there are too many.
    """
    if outcome not in OUTCOMES:
        raise ValueError(f"Announcement outcome must be one of {', '.join(OUTCOMES)}.")
    if not service.strip() or not action.strip():
        raise ValueError("Announcement service and action cannot be empty.")
    lines = [f"[{service} {action} {outcome.upper()}]", ""]
    if initiator:
        lines.append(f"- Initiator: {scrub(initiator)}")
    kept = list(records)[-MAX_RECORDS:]
    if len(records) > len(kept):
        lines.append(f"- Run log: last {len(kept)} of {len(records)} records")
    for record in kept:
        lines.append(f"- {record.time} {record.level}: {scrub(record.message)[:MAX_RECORD_CHARS]}")
    if not kept:
        lines.append("- Run log: no records were supplied for this run")
    if reconnect_server:
        lines.append(
            f"- The {reconnect_server} MCP adapter code changed: reload your own {reconnect_server} MCP server "
            f"(synapse_comms mcp_server_reconnect target={reconnect_server})."
        )
    if log_file:
        lines.append(f"- Log: {log_file}")
    return f"{service} {action}", "\n".join(lines) + "\n"


def _synapse_announcer() -> tuple[Path, Path, Path]:
    """Locate Synapse's announcer: (myelindrite root, its python, its entry script).

    MYELINDRITE_ROOT overrides the default checkout, as the reboot scripts did before this
    module. This is the one place to change when Synapse serves announcements over its API.
    """
    root = Path(os.environ.get("MYELINDRITE_ROOT") or Path.home() / "projects" / "cortex-plugins" / "myelindrite")
    synapse = root / "synapse"
    return root, synapse / ".venv" / "bin" / "python3", synapse / "scripts" / "announce_launch.py"


def announce(
    project_root: str | os.PathLike[str], service: str, action: str, outcome: str, *,
    records: Sequence[RunRecord] = (), initiator: str = "", reconnect_server: str = "", log_file: str = "",
) -> AnnounceResult:
    """Post one notice to the thread of every project that holds agents. Never raises on delivery.

    project_root is the announcing project. Composition errors (an unknown outcome, an empty
    service) raise before anything is sent, because they are caller mistakes.
    """
    topic, body = compose_announcement(
        service, action, outcome, records,
        initiator=initiator, reconnect_server=reconnect_server, log_file=log_file,
    )
    root, python, entry = _synapse_announcer()
    if not os.access(python, os.X_OK) or not entry.is_file():
        detail = f"Synapse announcer not found under {root}"
        log(f"Announcement not posted service={service} action={action} outcome={outcome}: {detail}", "warning")
        return AnnounceResult(False, detail, topic, body)
    synapse = root / "synapse"
    env = dict(os.environ)
    env["PYTHONPATH"] = os.pathsep.join(str(part) for part in (synapse, synapse / "src", root / "_modules" / "py"))
    env.pop("MYELINDRITE_RELOAD_VOTE_ID", None)
    argv = [
        python, entry, "--project-path", os.fspath(project_root), "--event", body,
        "--event-topic", topic, "--event-all-projects",
    ]
    log(f"Announcement posting service={service} action={action} outcome={outcome} records={len(records)}", "info")
    try:
        result = run_command(argv, timeout_seconds=POST_TIMEOUT_SECONDS, env=env)
    except ProcessError as exc:
        detail = f"Synapse announcer did not finish ({type(exc).__name__})"
        log(f"Announcement failed service={service} action={action} outcome={outcome}: {detail}", "error")
        return AnnounceResult(False, detail, topic, body)
    report = (result.stdout.strip() or result.stderr.strip()).splitlines()
    detail = scrub(report[-1]) if report else f"announcer exit {result.returncode}"
    if result.succeeded:
        log(f"Announcement delivered service={service} action={action} outcome={outcome}: {detail}", "success")
        return AnnounceResult(True, detail, topic, body)
    log(f"Announcement not delivered service={service} action={action} outcome={outcome} "
        f"exit={result.returncode}: {detail}", "error")
    return AnnounceResult(False, detail, topic, body)
