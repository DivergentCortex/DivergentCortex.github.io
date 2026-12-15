"""path_list composes native path lists and shares its cases with tspaths."""

from __future__ import annotations

import json
import os
from pathlib import Path
from unittest.mock import patch

import pytest

from pyconfig import get_env
from pypaths import join_path_list, leaf_name, resolve_path

# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
_FIXTURE = resolve_path(get_env("MODULES_ROOT", "."), "ts", "tspaths", "tests", "leaf_path_list_cases.json")
with open(_FIXTURE, encoding="utf-8") as _handle:
    _CASES = json.load(_handle)

_posix_only = pytest.mark.skipif(os.name == "nt", reason="POSIX path cases.")


@_posix_only
@pytest.mark.parametrize("case", _CASES["path_list"], ids=[repr(c["entries"]) for c in _CASES["path_list"]])
def test_join_shared_cases(case: dict) -> None:
    assert join_path_list(case["entries"]) == case["expected"]


@_posix_only
@pytest.mark.parametrize("case", _CASES["leaf"], ids=[repr(c["value"]) for c in _CASES["leaf"]])
def test_leaf_shared_cases(case: dict) -> None:
    assert leaf_name(case["value"]) == case["expected"]
    assert leaf_name(case["value"]) == Path(case["value"]).name


@pytest.mark.parametrize("value", _CASES["leaf_invalid"], ids=[repr(v) for v in _CASES["leaf_invalid"]])
def test_leaf_invalid_shared_cases(value: object) -> None:
    with pytest.raises(TypeError):
        leaf_name(value)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    "case", _CASES["path_list_invalid"], ids=[repr(c["entries"]) for c in _CASES["path_list_invalid"]]
)
def test_join_invalid_shared_cases(case: dict) -> None:
    expected = ValueError if case["error"] == "range" else TypeError
    with pytest.raises(expected):
        join_path_list(case["entries"])


def test_join_uses_the_native_delimiter_for_windows_style() -> None:
    with patch.object(os, "pathsep", ";"):
        assert join_path_list(["C:\\a", "D:\\b"]) == "C:\\a;D:\\b"
        with pytest.raises(ValueError):
            join_path_list(["C:\\a;b"])
        assert join_path_list(["/a:b"]) == "/a:b"


def test_join_accepts_path_like_and_generators() -> None:
    assert join_path_list(Path(p) for p in ("/a", "/b")) == os.pathsep.join(("/a", "/b"))


def test_join_rejects_bytes_and_single_path() -> None:
    with pytest.raises(TypeError):
        join_path_list([b"/a"])  # type: ignore[list-item]
    with pytest.raises(TypeError):
        join_path_list(Path("/a"))  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        join_path_list(b"/a:/b")  # type: ignore[arg-type]


def test_join_does_not_touch_the_disk(tmp_path: Path) -> None:
    missing = str(tmp_path / "does-not-exist")
    assert join_path_list([missing]) == missing
    assert not Path(missing).exists()
