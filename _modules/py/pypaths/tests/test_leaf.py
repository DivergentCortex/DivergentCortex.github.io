"""leaf_name matches Path(path).name under native rules and never touches disk."""

from __future__ import annotations

import os
from pathlib import Path, PureWindowsPath
from unittest.mock import patch

import pytest

import pypaths
from pypaths import leaf_name


@pytest.mark.skipif(os.name == "nt", reason="POSIX path cases.")
@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("/repo/app", "app"),
        ("/repo/app/", "app"),
        ("/repo//app//", "app"),
        ("app", "app"),
        ("app/", "app"),
        ("/repo/app.tar.gz", "app.tar.gz"),
        ("/repo/.hidden", ".hidden"),
        ("/repo/ spaced name ", " spaced name "),
        ("/repo/file.py:17", "file.py:17"),
        ("/repo/a\\b", "a\\b"),
        ("/repo/app/.", "app"),
        ("/repo/app/..", ".."),
        ("", ""),
        (".", ""),
        ("/", ""),
        ("//", ""),
    ],
)
def test_leaf_name_posix_boundaries(value: str, expected: str) -> None:
    assert leaf_name(value) == expected
    assert leaf_name(value) == Path(value).name


def test_leaf_name_accepts_path_objects(tmp_path: Path) -> None:
    assert leaf_name(tmp_path / "project") == "project"
    assert leaf_name(tmp_path) == tmp_path.name
    assert "leaf_name" in pypaths.__all__


@pytest.mark.parametrize("value", [None, 5, b"/repo/app", ["/repo"]])
def test_leaf_name_rejects_non_path_input(value: object) -> None:
    with pytest.raises(TypeError):
        leaf_name(value)  # type: ignore[arg-type]


def test_leaf_name_does_not_access_disk(tmp_path: Path) -> None:
    with (
        patch("os.stat", side_effect=AssertionError("Unexpected stat.")),
        patch("os.lstat", side_effect=AssertionError("Unexpected lstat.")),
        patch("os.path.realpath", side_effect=AssertionError("Unexpected realpath.")),
    ):
        assert leaf_name(tmp_path / "missing") == "missing"


@pytest.mark.skipif(os.name == "nt", reason="Symlink creation needs privileges on Windows.")
def test_leaf_name_does_not_follow_symlinks(tmp_path: Path) -> None:
    target = tmp_path / "target"
    target.mkdir()
    link = tmp_path / "link"
    link.symlink_to(target, target_is_directory=True)
    assert leaf_name(link) == "link"


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("C:\\repo\\app", "app"),
        ("C:/repo/app/", "app"),
        ("C:\\", ""),
        ("C:", ""),
        ("\\\\host\\share\\", ""),
        ("\\\\host\\share\\repo", "repo"),
        ("", ""),
    ],
)
def test_leaf_name_windows_semantics(value: str, expected: str) -> None:
    assert PureWindowsPath(value).name == expected
    with patch("pypaths.leaf.PurePath", PureWindowsPath):
        assert leaf_name(value) == expected
