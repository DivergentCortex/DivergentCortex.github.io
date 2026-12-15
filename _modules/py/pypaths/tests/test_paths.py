from __future__ import annotations

import pathlib
import sys
import tempfile

from pypaths.paths import (
    add_module_path,
    contained_real_path,
    directory_exists,
    ensure_directory,
    file_exists,
    get_module_root,
    get_script_root,
    join_path,
    normalize_path,
    real_path,
    resolve_path,
)


def test_paths_cover_module_and_script_roots() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        nested = join_path(tmp_dir, "nested", "leaf")
        resolved = ensure_directory(nested)

        assert resolved == resolve_path(tmp_dir, "nested", "leaf")
        assert directory_exists(resolved)
        assert not file_exists(resolved)

        file_path = pathlib.Path(resolved) / "sample.txt"
        file_path.write_text("paths smoke test", encoding="utf-8")
        assert file_exists(file_path)
        assert not directory_exists(file_path)

        assert normalize_path("alpha//beta\\gamma") == normalize_path("alpha/beta/gamma")
        module_root = add_module_path()
        assert get_module_root() == join_path(module_root, "pypaths")
        assert get_script_root(__file__) == join_path(module_root, "pypaths", "tests")


def test_add_module_path_exposes_the_canonical_root() -> None:
    module_root_string = add_module_path()
    original_sys_path = list(sys.path)
    sys.path[:] = [entry for entry in sys.path if entry != module_root_string]
    try:
        assert add_module_path("pyconfig") == module_root_string
        assert sys.path[0] == module_root_string
        assert add_module_path("pyconfig") == module_root_string
        assert sys.path.count(module_root_string) == 1
    finally:
        sys.path[:] = original_sys_path


def test_real_path_resolves_symlinks_where_resolve_path_does_not() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        target = pathlib.Path(tmp_dir) / "target"
        target.mkdir()
        link = pathlib.Path(tmp_dir) / "link"
        link.symlink_to(target)

        assert resolve_path(link) == str(link)
        assert real_path(link) == str(target.resolve())
        assert real_path(link, "child") == str(target.resolve() / "child")
        assert real_path(tmp_dir, "a", "..", "target") == str(target.resolve())


def test_real_path_is_absolute_normalized_and_keeps_the_root() -> None:
    assert real_path("/") == "/"
    assert real_path("/tmp/") == real_path("/tmp")
    assert not real_path("relative").endswith("/")
    assert pathlib.Path(real_path("relative")).is_absolute()


def test_real_path_refuses_no_parts_and_empty_parts() -> None:
    for call in (lambda: real_path(), lambda: real_path(""), lambda: real_path(None)):
        try:
            call()
        except TypeError:
            continue
        raise AssertionError("real_path accepted an empty path")


def test_contained_real_path_accepts_only_links_free_descendants_of_the_root() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        root = pathlib.Path(tmp_dir) / "repo"
        outside = pathlib.Path(tmp_dir) / "outside"
        (root / "docs").mkdir(parents=True)
        outside.mkdir()
        (root / "docs" / "a.md").write_text("a", encoding="utf-8")
        (outside / "secret.md").write_text("s", encoding="utf-8")
        (root / "docs" / "file-link.md").symlink_to(outside / "secret.md")
        (root / "dir-link").symlink_to(outside, target_is_directory=True)
        root_link = pathlib.Path(tmp_dir) / "root-link"
        root_link.symlink_to(root, target_is_directory=True)

        expected = str((root / "docs" / "a.md").resolve())
        assert contained_real_path(root, "docs/a.md") == expected
        assert contained_real_path(root_link, "docs/a.md") == expected
        assert contained_real_path(root, "docs/file-link.md") is None
        assert contained_real_path(root, "dir-link/secret.md") is None
        assert contained_real_path(root, "../outside/secret.md") is None
        assert contained_real_path(root, str(outside / "secret.md")) is None
        assert contained_real_path(root, "docs/missing.md") == str((root / "docs" / "missing.md").resolve())


if __name__ == "__main__":
    test_paths_cover_module_and_script_roots()
    print("py/pypaths smoke test passed")
