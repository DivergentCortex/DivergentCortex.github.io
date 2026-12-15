from __future__ import annotations

import os
import tempfile
import time
import zipfile
from pathlib import Path

from pypaths import add_module_path

add_module_path()
from pylogger import close_log, init_log
from pylogger.cleanup import cleanup_logs

_SECONDS_PER_DAY = 86400


def _age_file(path: Path, days_old: int) -> None:
    """Backdate a file's mtime by days_old days."""
    old_time = time.time() - days_old * _SECONDS_PER_DAY
    os.utime(path, (old_time, old_time))


def _archive_names(log_dir: Path) -> set[str]:
    archives = list((log_dir / ".archive").glob(".log_archive_????-??-??.zip"))
    assert archives
    names = set()
    for archive_path in archives:
        with zipfile.ZipFile(archive_path) as archive:
            assert archive.testzip() is None
            names.update(archive.namelist())
    return names


def test_cleanup_archives_files_older_than_max_age() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        old_file = Path(tmp_dir) / "old.log"
        old_file.write_text("stale\n", encoding="utf-8")
        _age_file(old_file, 10)
        try:
            archived = cleanup_logs(tmp_dir, max_age_days=7)
            assert archived == 1
            assert not old_file.exists()
            assert _archive_names(Path(tmp_dir)) == {"old.log"}
        finally:
            close_log()


def test_cleanup_keeps_files_within_max_age() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        fresh_file = Path(tmp_dir) / "fresh.log"
        fresh_file.write_text("fresh\n", encoding="utf-8")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=7) == 0
            assert fresh_file.exists()
            assert not (Path(tmp_dir) / ".archive").exists()
        finally:
            close_log()


def test_cleanup_handles_missing_directory() -> None:
    with tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        try:
            assert cleanup_logs("/nonexistent/log/dir/does-not-exist", max_age_days=7) == 0
        finally:
            close_log()


def test_cleanup_respects_name_prefix_filter() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        run_file = Path(tmp_dir) / "run.log"
        other_file = Path(tmp_dir) / "other.log"
        run_file.write_text("run\n", encoding="utf-8")
        other_file.write_text("other\n", encoding="utf-8")
        _age_file(run_file, 10)
        _age_file(other_file, 10)
        try:
            assert cleanup_logs(tmp_dir, max_age_days=7, name_prefix="run") == 1
            assert not run_file.exists()
            assert other_file.exists()
            assert _archive_names(Path(tmp_dir)) == {"run.log"}
        finally:
            close_log()


def test_cleanup_returns_correct_count_for_multiple_archives() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        stale_files = [Path(tmp_dir) / f"old{i}.log" for i in range(3)]
        for file_path in stale_files:
            file_path.write_text("stale\n", encoding="utf-8")
            _age_file(file_path, 10)
        kept_file = Path(tmp_dir) / "kept.log"
        kept_file.write_text("kept\n", encoding="utf-8")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=7) == 3
            assert kept_file.exists()
            assert _archive_names(Path(tmp_dir)) == {"old0.log", "old1.log", "old2.log"}
        finally:
            close_log()


def _day(days_ago: int) -> str:
    """The local YYYYMMDD stamp days_ago days before today."""
    from datetime import timedelta

    from pydates import coerce_date, format_local_date

    return format_local_date(coerce_date(time.time()) - timedelta(days=days_ago)).replace("-", "")


def _archived(log_dir: Path, days_ago: int, name: str) -> Path:
    """Write one archived log at .archives/<day>/<name>_<day>.log and return its path."""
    day = _day(days_ago)
    path = log_dir / ".archives" / day / f"{name}_{day}.log"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("archived\n", encoding="utf-8")
    return path


def test_cleanup_prunes_archive_days_older_than_max_age() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        root = Path(tmp_dir)
        aged = [_archived(root, 2, "engine"), _archived(root, 2, "engine_001"), _archived(root, 9, "api")]
        kept = [_archived(root, 0, "engine"), _archived(root, 1, "engine")]
        live = root / f"engine_{_day(0)}.log"
        live.write_text("live\n", encoding="utf-8")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=1) == 3
            assert not any(path.exists() for path in aged)
            assert not (root / ".archives" / _day(2)).exists()
            assert not (root / ".archives" / _day(9)).exists()
            assert all(path.exists() for path in kept)
            assert live.exists()
        finally:
            close_log()


def test_cleanup_prunes_archive_days_by_prefix_and_keeps_the_rest() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        root = Path(tmp_dir)
        engine = _archived(root, 5, "engine")
        api = _archived(root, 5, "palimpsest.api")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=1, name_prefix="engine") == 1
            assert not engine.exists()
            assert api.exists()
            assert api.parent.exists()
        finally:
            close_log()


def test_cleanup_keeps_non_log_files_and_their_day_folder() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        root = Path(tmp_dir)
        aged = _archived(root, 5, "engine")
        note = aged.parent / "operator-notes.txt"
        note.write_text("keep me\n", encoding="utf-8")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=1) == 1
            assert not aged.exists()
            assert note.exists()
        finally:
            close_log()


def test_cleanup_prunes_loose_dated_logs_directly_in_archives() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        archives = Path(tmp_dir) / ".archives"
        archives.mkdir()
        aged = archives / f"prov.codex_{_day(4)}_001.log"
        recent = archives / f"prov.codex_{_day(0)}.log"
        undated = archives / "handwritten.log"
        for path in (aged, recent, undated):
            path.write_text("archived\n", encoding="utf-8")
        try:
            assert cleanup_logs(tmp_dir, max_age_days=1) == 1
            assert not aged.exists()
            assert recent.exists()
            assert undated.exists()
        finally:
            close_log()


def test_cleanup_without_archives_folder_prunes_nothing() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir, tempfile.TemporaryDirectory() as log_tmp:
        init_log(str(Path(log_tmp) / "test.log"))
        try:
            assert cleanup_logs(tmp_dir, max_age_days=1) == 0
            assert not (Path(tmp_dir) / ".archives").exists()
        finally:
            close_log()


def _manifest_entries(log_dir: Path) -> list[dict]:
    import json

    manifest = log_dir / ".archives" / ".cleanup_manifest.jsonl"
    return [json.loads(line) for line in manifest.read_text(encoding="utf-8").splitlines() if line.strip()]


def test_init_log_prunes_aged_archives_and_records_the_run(monkeypatch) -> None:
    monkeypatch.delenv("CMLOG_RETENTION_DAYS", raising=False)
    with tempfile.TemporaryDirectory() as log_tmp:
        root = Path(log_tmp)
        aged = _archived(root, 3, "engine")
        kept = [_archived(root, 0, "engine"), _archived(root, 1, "engine")]
        try:
            init_log(str(root / "engine.log"))
            assert not aged.exists()
            assert all(path.exists() for path in kept)
            [entry] = _manifest_entries(root)
            assert entry["deleted"] == 1
            assert entry["retention_days"] == 1
            assert entry["kept_from"] == _day(1)
            assert entry["day"] == f"{_day(0)[:4]}-{_day(0)[4:6]}-{_day(0)[6:]}"
            assert entry["pid"] == os.getpid()
        finally:
            close_log()


def test_init_log_skips_cleanup_already_recorded_today(monkeypatch) -> None:
    from pylogger import cleanup

    monkeypatch.delenv("CMLOG_RETENTION_DAYS", raising=False)
    with tempfile.TemporaryDirectory() as log_tmp:
        root = Path(log_tmp)
        _archived(root, 3, "engine")
        try:
            init_log(str(root / "engine.log"))
            later = _archived(root, 4, "api")
            # a new process: this one's once-per-folder memory is cleared, the manifest is not
            cleanup._started_folders.discard(os.path.realpath(log_tmp))
            init_log(str(root / "api.log"), target_name="api")
            assert later.exists()
            assert len(_manifest_entries(root)) == 1
        finally:
            close_log()


def test_init_log_honors_retention_days_from_the_environment(monkeypatch) -> None:
    monkeypatch.setenv("CMLOG_RETENTION_DAYS", "3")
    with tempfile.TemporaryDirectory() as log_tmp:
        root = Path(log_tmp)
        aged = _archived(root, 5, "engine")
        kept = _archived(root, 2, "engine")
        try:
            init_log(str(root / "engine.log"))
            assert not aged.exists()
            assert kept.exists()
            assert _manifest_entries(root)[-1]["retention_days"] == 3
        finally:
            close_log()


def test_init_log_with_unreadable_manifest_still_starts_and_records_a_fresh_run(monkeypatch) -> None:
    monkeypatch.delenv("CMLOG_RETENTION_DAYS", raising=False)
    with tempfile.TemporaryDirectory() as log_tmp:
        root = Path(log_tmp)
        aged = _archived(root, 3, "engine")
        manifest = root / ".archives" / ".cleanup_manifest.jsonl"
        manifest.write_bytes(b"\xff\xfe not json\n")
        try:
            init_log(str(root / "engine.log"))
            assert not aged.exists()
            assert manifest.read_bytes().startswith(b"\xff\xfe not json\n")
            assert manifest.read_bytes().count(b"\n") == 2
        finally:
            close_log()


def test_init_log_without_archives_writes_no_manifest() -> None:
    with tempfile.TemporaryDirectory() as log_tmp:
        try:
            init_log(str(Path(log_tmp) / "engine.log"))
            assert not (Path(log_tmp) / ".archives").exists()
        finally:
            close_log()
