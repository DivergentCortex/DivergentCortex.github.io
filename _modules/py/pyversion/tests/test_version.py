from __future__ import annotations

import pathlib
import tempfile

from pypaths import add_module_path

ROOT = pathlib.Path(add_module_path())
from pyversion.version import (
    ProjectVersion,
    get_project_version,
    get_version_string,
)

BRACKETED = "# Changelog\n\n## [2026.01.02.042] - 2026-01-02\n### feat: a thing\n"
BARE = "## 2026.04.23.129 - Fix: detection timeline\n\n**Date:** 2026-04-23\n"
FOUR_DIGIT = "# Changelog\n\n## [2026.08.31.1335] - 2026-08-31\n"
PREAMBLE = (
    "# Axon Changelog\n\nFormat: YYYY.MM.DD.XXX\n\n---\n\n"
    "## [2026.08.29.696] - 2026-08-29\n"
)
SEMVER = "# Changelog\n\n## 1.2.3\n\n- third party release\n"
NO_VERSION = "# CHANGELOG\n\n2026-04-01 10:41 PST - prose entry with no stamp\n"


def _project(root: pathlib.Path, text: str, in_docs: bool = True) -> pathlib.Path:
    target = root / "docs" / "CHANGELOG.md" if in_docs else root / "CHANGELOG.md"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(text, encoding="utf-8")
    return target


def test_format_tiers_and_line_offsets() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)

        cases = (
            ("bracketed", BRACKETED, "2026.01.02.042", "Bracketed", 3),
            ("four_digit", FOUR_DIGIT, "2026.08.31.1335", "Bracketed", 3),
            ("preamble", PREAMBLE, "2026.08.29.696", "Bracketed", 7),
            ("bare", BARE, "2026.04.23.129", "Bare", 1),
        )
        for name, text, expected, tier, line in cases:
            project = root / name
            _project(project, text)
            result = get_project_version(path=str(project))
            assert result.found, name
            assert result.version == expected, f"{name}: {result.version}"
            assert result.format == tier, f"{name}: {result.format}"
            assert result.line_number == line, f"{name}: {result.line_number}"
            assert result.project_root == str(project), name


def test_never_invents_a_version() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)

        # A changelog with no stamp at all must not produce one.
        empty = root / "nostamp"
        _project(empty, NO_VERSION)
        result = get_project_version(path=str(empty), search_depth=0)
        assert not result.found
        assert result.version is None
        assert result.reason

        # Truthiness follows found, so `if result:` is safe.
        assert not result
        assert bool(get_project_version(path=str(root / "nostamp" / "docs" / "CHANGELOG.md"))) is False

        # A third-party semver changelog is not our format and must not match.
        semver = root / "vendor"
        _project(semver, SEMVER)
        assert not get_project_version(path=str(semver), search_depth=0).found

        # get_version_string returns None, not a placeholder, unless asked.
        assert get_version_string(path=str(empty), search_depth=0) is None
        assert get_version_string(path=str(empty), search_depth=0, default="UNKNOWN") == "UNKNOWN"


def test_explicit_missing_path_is_refused_not_searched() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp) / "proj"
        _project(root, BRACKETED)

        # A typo'd filename sits next to a real changelog. Searching up from it
        # would find the neighbour and answer confidently from the wrong file.
        typo = root / "docs" / "CHANGELOGG.md"
        result = get_project_version(path=str(typo))
        assert not result.found
        assert result.version is None
        assert result.reason.startswith("PathNotFound")

        # The real one still resolves, proving the neighbour was reachable.
        assert get_project_version(path=str(root)).version == "2026.01.02.042"


def test_nearest_project_root_wins() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        outer = pathlib.Path(tmp) / "outer"
        inner = outer / "vendor" / "inner"
        _project(outer, BRACKETED)
        _project(inner, FOUR_DIGIT)

        deep = inner / "src" / "lib"
        deep.mkdir(parents=True, exist_ok=True)

        result = get_project_version(path=str(deep))
        assert result.version == "2026.08.31.1335"
        assert result.project_root == str(inner)


def test_docs_is_preferred_and_symlinks_resolve() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        root = pathlib.Path(tmp)

        # House convention: real file in docs/, symlink at the project root.
        linked = root / "linked"
        real = _project(linked, BRACKETED)
        link = linked / "CHANGELOG.md"
        link.symlink_to(real)

        result = get_project_version(path=str(linked))
        assert result.source == str(real), "docs/ must be probed before the root"
        assert result.real_source == str(real.resolve())

        # A project with no docs/ folder reads the link and resolves through it.
        store = root / "store"
        store.mkdir(parents=True, exist_ok=True)
        actual = store / "ACTUAL.md"
        actual.write_text(FOUR_DIGIT, encoding="utf-8")

        linkonly = root / "linkonly"
        linkonly.mkdir(parents=True, exist_ok=True)
        (linkonly / "CHANGELOG.md").symlink_to(actual)

        via_link = get_project_version(path=str(linkonly))
        assert via_link.version == "2026.08.31.1335"
        assert via_link.real_source == str(actual.resolve())


def test_anchor_is_the_caller_not_this_module() -> None:
    # No path argument: the anchor is this test file's directory, so the answer
    # is the modules repo's own version. The label must say so.
    result = get_project_version()
    assert result.anchor == "Caller"

    explicit = get_project_version(path=str(ROOT))
    assert explicit.anchor == "Parameter"

    assert isinstance(result, ProjectVersion)


if __name__ == "__main__":
    test_format_tiers_and_line_offsets()
    test_never_invents_a_version()
    test_explicit_missing_path_is_refused_not_searched()
    test_nearest_project_root_wins()
    test_docs_is_preferred_and_symlinks_resolve()
    test_anchor_is_the_caller_not_this_module()
    print("py/pyversion smoke test passed")
