"""Archive aged log files and prune aged archive days for the canonical pylogger module."""
from __future__ import annotations

import glob
import json
import os
import re
import time
import zipfile
from datetime import timedelta

from pydates import coerce_date, format_local_date, format_local_datetime

from .archive import archive_logs
from .logger import DEFAULT_TARGET, log

__all__ = ["cleanup_logs", "startup_cleanup"]

_SECONDS_PER_DAY = 86400
_ARCHIVE_DAY_FOLDER = re.compile(r"^[0-9]{8}$")
# A loose archived log names its day: <name>_YYYYMMDD.log, with an optional _NNN size slot and collision suffix.
_ARCHIVED_LOG_DAY = re.compile(r"_([0-9]{8})(?:_[0-9]+)*\.log$")
# Startup cleanup: retention in days (CMLOG_RETENTION_DAYS overrides), and the per-folder record of each run.
_RETENTION_ENV = "CMLOG_RETENTION_DAYS"
_DEFAULT_RETENTION_DAYS = 1
_MANIFEST_NAME = ".cleanup_manifest.jsonl"
_started_folders: set[str] = set()


def _keep_from(max_age_days: int) -> str:
    """The oldest archive day kept, as YYYYMMDD: today minus max_age_days, local time."""
    return format_local_date(coerce_date(time.time()) - timedelta(days=max_age_days)).replace("-", "")


def _prune_archive_days(log_dir: str, max_age_days: int, name_prefix: str | None,
                        target: str = DEFAULT_TARGET) -> int:
    """Delete archived logs whose day is older than max_age_days under <log_dir>/.archives/.

    Day folders (.archives/YYYYMMDD/) and loose dated files directly in .archives/ are both covered. Only
    *.log files matching name_prefix are deleted; an emptied day folder is removed, and a folder that still
    holds anything else is kept. A file that cannot be deleted is recorded and the rest continue.
    """
    archive_root = os.path.join(log_dir, ".archives")
    if not os.path.isdir(archive_root):
        return 0
    keep_from = _keep_from(max_age_days)
    aged: list[str] = []
    day_folders: list[str] = []
    for entry in sorted(os.listdir(archive_root)):
        entry_path = os.path.join(archive_root, entry)
        if os.path.isdir(entry_path) and _ARCHIVE_DAY_FOLDER.match(entry):
            if entry < keep_from:
                day_folders.append(entry_path)
                aged.extend(os.path.join(entry_path, name) for name in sorted(os.listdir(entry_path))
                            if name.endswith(".log") and (not name_prefix or name.startswith(name_prefix)))
            continue
        day = _ARCHIVED_LOG_DAY.search(entry)
        if day and day[1] < keep_from and (not name_prefix or entry.startswith(name_prefix)) and os.path.isfile(entry_path):
            aged.append(entry_path)
    if not aged:
        log(f"No aged archive days (directory={archive_root}, keep_days={max_age_days}, prefix={name_prefix})", "verbose",
            target=target)
        return 0

    deleted = 0
    for path in aged:
        try:
            os.remove(path)
            deleted += 1
        except FileNotFoundError:
            continue
        except OSError as error:
            log(f"Archived log deletion failed (file={path}, error_type={type(error).__name__}, error={error})", "warning",
                target=target)
    removed_folders = 0
    for folder in day_folders:
        try:
            os.rmdir(folder)
            removed_folders += 1
        except OSError:
            pass  # still holds files outside this prefix or that are not logs; kept by design
    log(f"Archived logs pruned (directory={archive_root}, deleted={deleted}, candidates={len(aged)}, "
        f"day_folders_removed={removed_folders}, kept_from={keep_from}, keep_days={max_age_days}, prefix={name_prefix})",
        "success", target=target)
    return deleted


def _retention_days() -> int:
    """CMLOG_RETENTION_DAYS when it is a whole number of days, 0 or more; otherwise the default."""
    raw = os.environ.get(_RETENTION_ENV, "").strip()
    return int(raw) if raw.isdigit() else _DEFAULT_RETENTION_DAYS


def _last_run_day(manifest: str) -> str | None:
    """The local day (YYYY-MM-DD) of the manifest's last recorded run, or None when there is none."""
    try:
        with open(manifest, encoding="utf-8") as stream:
            lines = [line for line in stream.read().splitlines() if line.strip()]
    except (OSError, ValueError):
        return None  # missing or unreadable: run, and the run appends a fresh entry (creating the file if needed)
    if not lines:
        return None
    try:
        return json.loads(lines[-1]).get("day")
    except (ValueError, AttributeError):
        return None  # an unreadable last entry means the next run records a fresh one


def startup_cleanup(log_dir: str, target: str = DEFAULT_TARGET) -> None:
    """Prune aged archive days in log_dir once per local day, recording each run in its manifest.

    Called by init_log. Each log folder is handled once per process; the manifest at
    <log_dir>/.archives/.cleanup_manifest.jsonl records every run, and a run is skipped when its last
    entry is today, so processes that start every few seconds pay one small file read. Failures are
    recorded as warnings and never stop the caller's startup.
    """
    folder = os.path.realpath(log_dir)
    if folder in _started_folders:
        return
    _started_folders.add(folder)
    archive_root = os.path.join(folder, ".archives")
    if not os.path.isdir(archive_root):
        return
    manifest = os.path.join(archive_root, _MANIFEST_NAME)
    now = time.time()
    today = format_local_date(now)
    try:
        if _last_run_day(manifest) == today:
            return
        days = _retention_days()
        deleted = _prune_archive_days(folder, days, None, target)
        entry = {"day": today, "ran_at": format_local_datetime(now), "retention_days": days,
                 "kept_from": _keep_from(days), "deleted": deleted, "pid": os.getpid()}
        with open(manifest, "a", encoding="utf-8") as stream:
            stream.write(json.dumps(entry) + "\n")
    except Exception as error:  # noqa: BLE001 -- a cleanup failure must never stop the caller's logger from starting
        log(f"Startup log cleanup failed (directory={archive_root}, error_type={type(error).__name__}, error={error})",
            "warning", target=target)


def cleanup_logs(log_dir: str, max_age_days: int = 7, name_prefix: str | None = None) -> int:
    """Archive aged top-level logs, prune aged archive days, and return the number of files removed.

    Top-level *.log files older than max_age_days go to the daily ZIP archive. Archived logs under
    <log_dir>/.archives/ whose day is older than max_age_days are deleted (today and the max_age_days
    before it are kept).
    """
    log(f"Starting log cleanup (directory={log_dir}, keep_days={max_age_days})", "debug")
    if not os.path.isdir(log_dir):
        log(f"No log files found (directory={log_dir})", "verbose")
        return 0
    pruned = _prune_archive_days(log_dir, max_age_days, name_prefix)

    pattern = f"{glob.escape(name_prefix)}*.log" if name_prefix else "*.log"
    candidates = glob.glob(os.path.join(glob.escape(log_dir), pattern))
    cutoff = time.time() - max_age_days * _SECONDS_PER_DAY
    expired: list[str] = []
    for path in candidates:
        try:
            if os.stat(path).st_mtime < cutoff:
                expired.append(path)
        except OSError as error:
            log(f"Log inspection failed (file={path}, error_type={type(error).__name__}, error={error})", "warning")

    if not expired:
        log(f"No expired logs (directory={log_dir}, keep_days={max_age_days})", "verbose")
        return pruned

    log(f"Archiving expired logs (directory={log_dir}, files={len(expired)}, keep_days={max_age_days})", "info")
    archived = 0
    for path in expired:
        try:
            archived += archive_logs([path], log_dir)
        except (OSError, ValueError, zipfile.BadZipFile) as error:
            log(f"Log archival failed (file={path}, error_type={type(error).__name__}, error={error})", "warning")
    log(f"Log cleanup completed (directory={log_dir}, archived={archived}, candidates={len(expired)}, archive_days_pruned={pruned})", "success")
    return archived + pruned
