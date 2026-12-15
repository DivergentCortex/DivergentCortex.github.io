"""Path cases every language runs from one fixture, so the families cannot drift apart."""
from __future__ import annotations

import json
import os
from pathlib import Path

import pytest

from pyconfig import get_env
from pypaths import (
    contained_real_path,
    directory_exists,
    file_exists,
    get_script_root,
    join_path,
    normalize_path,
    normalize_relative_name,
    project_relative_path,
    real_path,
    real_path_if_present,
    resolve_path,
    resolve_project_root,
)

# The modules root is MODULES_ROOT when set, else the directory the suite is run from.
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tspaths", "tests", "path_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)

pytestmark = pytest.mark.skipif(os.name == "nt", reason="POSIX path cases.")


@pytest.mark.parametrize("case", _CASES["normalize"], ids=repr)
def test_normalize(case: dict) -> None:
    assert normalize_path(case["value"]) == case["expected"]


@pytest.mark.parametrize("value", _CASES["blank_invalid"], ids=repr)
def test_blank_is_refused(value: object) -> None:
    calls = [normalize_path, join_path, resolve_path]
    if value is not None:
        calls.append(get_script_root)
    for call in calls:
        with pytest.raises(TypeError):
            call(value)


@pytest.mark.parametrize("case", _CASES["join"] + _CASES["join_absolute"], ids=repr)
def test_join(case: dict) -> None:
    assert join_path(*case["parts"]) == case["expected"]


@pytest.mark.parametrize("case", _CASES["resolve"], ids=repr)
def test_resolve(case: dict) -> None:
    assert resolve_path(*case["parts"]) == case["expected"]


@pytest.mark.parametrize("case", _CASES["relative_name"], ids=repr)
def test_relative_name(case: dict) -> None:
    assert normalize_relative_name(case["value"]) == case["expected"]


@pytest.mark.parametrize("value", _CASES["relative_name_type_invalid"], ids=repr)
def test_relative_name_type(value: object) -> None:
    with pytest.raises(TypeError):
        normalize_relative_name(value)  # type: ignore[arg-type]


@pytest.mark.parametrize("value", _CASES["relative_name_range_invalid"], ids=repr)
def test_relative_name_range(value: str) -> None:
    with pytest.raises(ValueError):
        normalize_relative_name(value)


@pytest.mark.parametrize("case", _CASES["project_relative"], ids=repr)
def test_project_relative(case: dict) -> None:
    assert project_relative_path(case["target"], case["root"]) == case["expected"]


@pytest.fixture()
def tree(tmp_path: Path) -> Path:
    base = tmp_path.resolve()
    layout = _CASES["tree"]
    for name in layout["dirs"]:
        (base / name).mkdir(parents=True, exist_ok=True)
    for name in layout["files"]:
        (base / name).parent.mkdir(parents=True, exist_ok=True)
        (base / name).write_text("x", encoding="utf-8")
    for name, target in layout["links"].items():
        (base / name).symlink_to(target)
    return base


def _under(base: Path, name: str | None) -> str | None:
    return None if name is None else str(base / name)


@pytest.mark.parametrize("case", _CASES["project_root"], ids=repr)
def test_project_root(tree: Path, case: dict) -> None:
    resolved = resolve_project_root(tree / case["start"], registry=tree / "no-registry.json")
    assert resolved.path == str(tree / case["expected"])
    assert resolved.source == "indicators"
    assert list(resolved.indicators) == case["indicators"]


@pytest.mark.parametrize("case", _CASES["real_path"], ids=repr)
def test_real_path(tree: Path, case: dict) -> None:
    first, *rest = case["parts"]
    assert real_path(str(tree) + "/" + first, *rest) == str(tree / case["expected"])


@pytest.mark.parametrize("case", _CASES["contained_real_path"], ids=repr)
def test_contained_real_path(tree: Path, case: dict) -> None:
    found = contained_real_path(tree / case["root"], case["relative"])
    assert found == _under(tree, case["expected"])


def test_existence_checks_answer_false_for_empty_and_non_paths() -> None:
    for value in ("", None, 5):
        assert not file_exists(value)
        assert not directory_exists(value)


def test_real_path_if_present(tmp_path: Path) -> None:
    target = tmp_path / "target"
    target.mkdir()
    link = tmp_path / "link"
    link.symlink_to(target)
    assert real_path_if_present(str(link)) == str(target.resolve())
    # A missing child of a link keeps its lexical spelling.
    assert real_path_if_present(str(link / "absent")) == str(link / "absent")
    (tmp_path / "file").write_text("x", encoding="utf-8")
    assert real_path_if_present(str(tmp_path / "file" / "below")) == str(tmp_path / "file" / "below")
    with pytest.raises(TypeError):
        real_path_if_present("")
