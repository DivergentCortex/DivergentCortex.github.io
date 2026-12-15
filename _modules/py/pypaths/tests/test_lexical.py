"""Strict-descendant mapping is lexical, not a disk containment check."""

from __future__ import annotations

import ntpath
import os
from pathlib import Path
from unittest.mock import patch

import pytest

import pypaths
from pypaths import project_relative_path


@pytest.mark.skipif(os.name == "nt", reason="POSIX absolute path cases.")
@pytest.mark.parametrize(
    ("target", "root", "expected"),
    [
        ("/repo/src/missing.py", "/repo", "src/missing.py"),
        ("/repo/src/../missing.py", "/repo/.", "missing.py"),
        ("/repo//src/./missing.py", "/repo/", "src/missing.py"),
        ("/repo/src", "/repo", "src"),
        ("/repo", "/repo", None),
        ("/repo/.", "/repo/", None),
        ("/repo/src/..", "/repo", None),
        ("/repo-sibling/file.py", "/repo", None),
        ("/repo/../other/file.py", "/repo", None),
        ("/other/file.py", "/repo", None),
        ("/", "/repo", None),
        ("src/file.py", "/repo", None),
        ("/repo/file.py", "repo", None),
        ("", "/repo", None),
        ("/repo/file.py", "", None),
        ("/repo/ file.py ", "/repo", " file.py "),
        ("/repo/file.py:17", "/repo", "file.py:17"),
        ("/repo/file.py", "/", "repo/file.py"),
    ],
)
def test_project_relative_path_boundaries(
    target: str, root: str, expected: str | None
) -> None:
    assert project_relative_path(target, root) == expected


def test_project_relative_path_accepts_path_objects(tmp_path: Path) -> None:
    assert project_relative_path(tmp_path / "missing.py", tmp_path) == "missing.py"
    assert "project_relative_path" in pypaths.__all__


def test_project_relative_path_does_not_resolve_symlinks(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    root.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    link = root / "link"
    link.symlink_to(outside, target_is_directory=True)
    assert project_relative_path(link / "missing.py", root) == str(Path("link") / "missing.py")
    alias = tmp_path / "alias"
    alias.symlink_to(root, target_is_directory=True)
    assert project_relative_path(alias / "missing.py", root) is None


def test_project_relative_path_does_not_access_disk(tmp_path: Path) -> None:
    target = tmp_path / "missing.py"
    with (
        patch("os.stat", side_effect=AssertionError("Unexpected stat.")),
        patch("os.lstat", side_effect=AssertionError("Unexpected lstat.")),
        patch("os.path.realpath", side_effect=AssertionError("Unexpected realpath.")),
    ):
        relative = project_relative_path(target, tmp_path)
    assert relative == "missing.py"


def test_project_relative_path_preserves_posix_filename_text() -> None:
    if os.name == "nt":
        pytest.skip("Backslashes are separators on Windows.")
    assert project_relative_path("/repo/a\\b ", "/repo") == "a\\b "


@pytest.mark.parametrize(
    ("target", "root", "expected"),
    [
        ("C:/Repo/src/file.py", "c:/repo", "src\\file.py"),
        ("C:/repo", "C:/repo", None),
        ("C:/repo-sibling/file.py", "C:/repo", None),
        ("D:/repo/file.py", "C:/repo", None),
        ("C:repo/file.py", "C:/repo", None),
        ("//host/share/repo/file.py", "//host/share/repo", "file.py"),
        ("//host/other/repo/file.py", "//host/share/repo", None),
    ],
)
def test_project_relative_path_windows_semantics(
    target: str, root: str, expected: str | None
) -> None:
    with patch("pypaths.lexical.os.path", ntpath):
        assert project_relative_path(target, root) == expected
