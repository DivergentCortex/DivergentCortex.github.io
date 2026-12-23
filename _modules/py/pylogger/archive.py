"""The log archive: size-rotation numbering, the closed-log sweep and daily ZIP publication.

Every closed log goes into <logs>/.archive/.log_archive_YYYY-MM-DD.zip, one ZIP per log day,
shared by every target in the folder. A source is removed only after the published ZIP reads
back with the same bytes.
"""

from __future__ import annotations

import hashlib
import os
import re
import shutil
import tempfile
import time
import zipfile
from collections import defaultdict
from datetime import date

from pydates import format_local_date
from pypaths import ensure_directory, join_path

_DAY_SUFFIX = re.compile(r"_([0-9]{8})(?:_r?[0-9]+)*\.log$")
# A size-rotated file: <name>_YYYYMMDD_NNN.log. It is closed the moment it carries its number.
_NUMBERED = re.compile(r"_[0-9]{8}_[0-9]{3,}(?:_[0-9]+)?\.log$")
_ARCHIVE_DIR = ".archive"
# Loose day folders written before the ZIP archive; the sweep moves their logs into it.
_LOOSE_DIR = ".archives"
_MANIFEST_NAME = ".cleanup_manifest.jsonl"
_LOCK_WAIT_SECONDS = 5.0
# A publication takes seconds, so a lock this old was left by a process that died holding it.
_LOCK_STALE_SECONDS = 600.0


def _zip_path(log_dir: str, day: str) -> str:
    """The archive of one log day, day written YYYY-MM-DD."""
    return join_path(log_dir, _ARCHIVE_DIR, f".log_archive_{day}.zip")


def next_rotation_path(template: str, stamp: date) -> str:
    """The path the active file of template takes when it is size-rotated on stamp.

    The number follows the highest one already used by a loose file in the logs folder or by a
    member of that day's ZIP.
    """
    log_dir = os.path.dirname(os.path.abspath(template))
    base, ext = os.path.splitext(os.path.basename(template))
    ext = ext or ".log"
    day = stamp.strftime("%Y%m%d")
    pattern = re.compile(rf"^{re.escape(base)}_{day}_([0-9]{{3,}})(?:_[0-9a-f]+)?{re.escape(ext)}$")
    try:
        names = os.listdir(log_dir)
    except OSError:
        names = []
    try:
        with zipfile.ZipFile(_zip_path(log_dir, stamp.strftime("%Y-%m-%d"))) as archive:
            names.extend(archive.namelist())
    except (OSError, zipfile.BadZipFile):
        pass  # no archive yet, or a broken one that the next publication reports
    highest = max((int(found[1]) for found in map(pattern.fullmatch, names) if found), default=0)
    return os.path.join(log_dir, f"{base}_{day}_{highest + 1:03d}{ext}")


def sweep_logs(log_dir: str, today: date) -> int:
    """Archive every closed log in log_dir, whoever wrote it, and return how many moved.

    Closed means dated before today, or size-rotated. Today's active files stay. Logs still in
    loose day folders under .archives/ move into the same ZIPs. Errors propagate.
    """
    today_stamp = today.strftime("%Y%m%d")
    try:
        names = os.listdir(log_dir)
    except FileNotFoundError:
        return 0
    closed: list[str] = []
    for name in names:
        match = _DAY_SUFFIX.search(name)
        if match and (match[1] < today_stamp or _NUMBERED.search(name)):
            closed.append(os.path.join(log_dir, name))

    loose_root = os.path.join(log_dir, _LOOSE_DIR)
    loose_folders: list[str] = []
    for folder, _, files in os.walk(loose_root):
        loose_folders.append(folder)
        closed.extend(os.path.join(folder, name) for name in files if name.endswith(".log"))

    archived = archive_logs(closed, log_dir) if closed else 0
    if loose_folders:
        _retire_loose_folders(log_dir, loose_folders)
    return archived


def _retire_loose_folders(log_dir: str, folders: list[str]) -> None:
    """Remove the emptied .archives/ folders, carrying the cleanup manifest into .archive/."""
    manifest = os.path.join(log_dir, _LOOSE_DIR, _MANIFEST_NAME)
    kept = join_path(log_dir, _ARCHIVE_DIR, _MANIFEST_NAME)
    if os.path.isfile(manifest):
        ensure_directory(os.path.dirname(kept))
        lock_dir = kept + ".lock"
        _acquire(lock_dir)
        try:
            if os.path.isfile(manifest):
                if not os.path.exists(kept):
                    os.replace(manifest, kept)
                elif os.path.isfile(kept):
                    with open(kept, "r", encoding="utf-8") as existing_file:
                        seen = {line for line in existing_file.read().splitlines() if line}
                    with open(manifest, "r", encoding="utf-8") as pending_file:
                        additions = [line for line in pending_file.read().splitlines() if line and line not in seen]
                    if additions:
                        size = os.path.getsize(kept)
                        prefix = ""
                        if size > 0:
                            with open(kept, "rb") as tail_file:
                                tail_file.seek(size - 1)
                                if tail_file.read(1) != b"\n":
                                    prefix = "\n"
                        with open(kept, "a", encoding="utf-8") as out_file:
                            out_file.write(prefix + "\n".join(additions) + "\n")
                    os.unlink(manifest)
        except FileNotFoundError:
            pass  # another writer finished migrating the manifest under lock
        finally:
            try:
                os.rmdir(lock_dir)
            except FileNotFoundError:
                pass
    for folder in sorted(folders, key=len, reverse=True):
        try:
            os.rmdir(folder)
        except OSError:
            pass  # holds something that is not a log; kept


def archive_logs(paths: list[str], log_dir: str) -> int:
    """Archive by filename day, or local modification day for undated logs.

    Errors propagate to the owning logger/cleanup boundary.
    """
    days: dict[str, list[str]] = defaultdict(list)
    for path in paths:
        try:
            match = _DAY_SUFFIX.search(os.path.basename(path))
            day = format_local_date(match[1] if match else os.stat(path).st_mtime)
        except FileNotFoundError:
            continue
        days[day].append(path)
    if not days:
        return 0
    ensure_directory(join_path(log_dir, _ARCHIVE_DIR))
    archived = 0
    for day, sources in sorted(days.items()):
        destination = _zip_path(log_dir, day)
        lock_dir = destination + ".lock"
        _acquire(lock_dir)
        try:
            archived += _archive_day(sources, destination)
        finally:
            os.rmdir(lock_dir)
    return archived


def _acquire(lock_dir: str) -> None:
    """Take the ZIP's lock directory, the one lock every language's writer of that ZIP takes."""
    deadline = time.monotonic() + _LOCK_WAIT_SECONDS
    while True:
        try:
            os.mkdir(lock_dir)
            return
        except FileExistsError:
            try:
                if time.time() - os.stat(lock_dir).st_mtime > _LOCK_STALE_SECONDS:
                    os.rmdir(lock_dir)
                    continue
            except FileNotFoundError:
                continue
            if time.monotonic() >= deadline:
                raise
            time.sleep(0.05)


def _archive_day(paths: list[str], destination: str) -> int:
    """Publish and verify a complete ZIP before removing unchanged sources."""
    descriptor, pending = tempfile.mkstemp(prefix=".log_archive_", suffix=".tmp",
                                           dir=os.path.dirname(destination))
    os.close(descriptor)
    snapshots: list[tuple[str, str, bytes, os.stat_result]] = []
    try:
        if os.path.exists(destination):
            with zipfile.ZipFile(destination) as previous:
                if previous.testzip() is not None:
                    raise OSError(f"Archive verification failed: {destination}")
            shutil.copyfile(destination, pending)
            mode = "a"
        else:
            mode = "w"
        with zipfile.ZipFile(pending, mode, compression=zipfile.ZIP_DEFLATED) as archive:
            for path in paths:
                try:
                    with open(path, "rb") as source:
                        state = os.fstat(source.fileno())
                        data = source.read()
                        after = os.fstat(source.fileno())
                        if (after.st_ino, after.st_size, after.st_mtime_ns, after.st_ctime_ns) != (
                            state.st_ino, state.st_size, state.st_mtime_ns, state.st_ctime_ns
                        ) or len(data) != state.st_size:
                            raise OSError(f"Log changed during archive read: {path}")
                except FileNotFoundError:
                    continue
                name = os.path.basename(path)
                if name in archive.namelist() and archive.read(name) != data:
                    stem, extension = os.path.splitext(name)
                    name = f"{stem}_{hashlib.sha256(data).hexdigest()}{extension}"
                if name not in archive.namelist():
                    archive.writestr(name, data)
                elif archive.read(name) != data:
                    raise OSError(f"Archive member collision: {name}")
                snapshots.append((path, name, data, state))
        if not snapshots:
            return 0  # every source was already archived by another writer
        with zipfile.ZipFile(pending) as archive:
            if archive.testzip() is not None:
                raise OSError(f"Archive verification failed: {destination}")
            for _, name, data, _ in snapshots:
                if archive.read(name) != data:
                    raise OSError(f"Archive verification failed: {destination}, member={name}")
        os.replace(pending, destination)
        removed = 0
        with zipfile.ZipFile(destination) as archive:
            for path, name, data, state in snapshots:
                if archive.read(name) != data:
                    raise OSError(f"Published archive verification failed: {destination}, member={name}")
                try:
                    current = os.stat(path)
                    if (current.st_ino, current.st_size, current.st_mtime_ns) != (
                        state.st_ino, state.st_size, state.st_mtime_ns
                    ):
                        raise OSError(f"Log changed during archival: {path}")
                    os.remove(path)
                    removed += 1
                except FileNotFoundError:
                    continue
        return removed
    finally:
        if os.path.exists(pending):
            os.remove(pending)
