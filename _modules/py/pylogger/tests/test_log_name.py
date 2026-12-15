"""init_log takes a name: the LOGS folder comes from the calling file's project path script."""
from __future__ import annotations

import os
from pathlib import Path

import pytest

from pypaths import add_module_path

add_module_path()

from pylogger import close_log, init_log, log
from pylogger.logger import _is_log_name


def _project(tmp_path: Path) -> Path:
    root = tmp_path / "proj"
    (root / "app").mkdir(parents=True)
    (root / "logs").mkdir()
    os.symlink(tmp_path, root / "_modules")
    (root / "project_paths.py").write_text(f"LOGS = {str(root / 'logs')!r}\n", encoding="utf-8")
    (root / "app" / "main.py").write_text("", encoding="utf-8")
    return root


def _init_from(caller: Path, name: str) -> None:
    """Run init_log from a frame whose __file__ is the project's own file."""
    code = compile("init_log(NAME)", str(caller), "exec")
    exec(code, {"__file__": str(caller), "init_log": init_log, "NAME": name})  # noqa: S102


@pytest.mark.parametrize(("value", "expected"), [
    ("connexon.server", True),
    ("connexon.tool.calls", True),
    ("", False),
    ("run.log", False),
    ("logs/run.log", False),
    ("/var/log/run.log", False),
    ("logs/connexon.server", False),
])
def test_name_or_path_classification(value: str, expected: bool) -> None:
    assert _is_log_name(value) is expected


def test_name_writes_into_the_calling_projects_logs_folder(tmp_path: Path) -> None:
    root = _project(tmp_path)
    _init_from(root / "app" / "main.py", "demo.server")
    try:
        log("named-record", "info")
        written = list((root / "logs").glob("demo.server_*.log"))
        assert len(written) == 1
        assert "named-record" in written[0].read_text(encoding="utf-8")
    finally:
        close_log()


def test_two_names_open_two_files_in_one_folder(tmp_path: Path) -> None:
    root = _project(tmp_path)
    caller = root / "app" / "main.py"
    code = compile(
        "init_log('demo.server', target_name='server')\ninit_log('demo.identity', target_name='identity')",
        str(caller), "exec",
    )
    exec(code, {"__file__": str(caller), "init_log": init_log})  # noqa: S102
    try:
        log("one", "info", target="server")
        log("two", "info", target="identity")
        names = sorted(p.name.rsplit("_", 1)[0] for p in (root / "logs").glob("*.log"))
        assert names == ["demo.identity", "demo.server"]
    finally:
        close_log()


def test_name_without_a_calling_file_is_refused(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="needs a calling file"):
        exec(compile("init_log('demo.server')", "<string>", "exec"), {"init_log": init_log})  # noqa: S102
    assert list(tmp_path.glob("*")) == []


def test_path_form_still_works_until_callers_move(tmp_path: Path) -> None:
    init_log(str(tmp_path / "legacy.log"))
    try:
        log("legacy-record", "info")
        assert "legacy-record" in next(tmp_path.glob("legacy_*.log")).read_text(encoding="utf-8")
    finally:
        close_log()
