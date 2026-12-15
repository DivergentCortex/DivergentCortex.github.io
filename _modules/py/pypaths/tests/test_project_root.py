"""Project root resolution: a caller's registry when passed, filesystem indicators otherwise."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

from pypaths import (
    ProjectPathsNotFound,
    ProjectRootNotFound,
    get_project_root,
    load_project_paths,
    resolve_project_root,
)
from pypaths import project_root as project_root_module


def _standard_root(folder: Path, *, modules: bool = True) -> Path:
    """Lay out a folder as a project root: docs/, the two document links, and the modules link."""
    docs = folder / "docs"
    docs.mkdir(parents=True)
    for name in ("README.md", "CHANGELOG.md"):
        (docs / name).write_text("x", encoding="utf-8")
        (folder / name).symlink_to(Path("docs") / name)
    if modules:
        (folder / "_modules").symlink_to(folder.parent / "absent-commons")
    return folder


def _registry(tmp_path: Path, entries: dict[str, str]) -> Path:
    registry = tmp_path / "projects.json"
    registry.write_text(json.dumps({slug: {"path": path} for slug, path in entries.items()}),
                        encoding="utf-8")
    return registry


def test_registered_project_is_the_root_without_any_indicator(tmp_path: Path) -> None:
    project = tmp_path / "plain"
    source = project / "src" / "module.py"
    source.parent.mkdir(parents=True)
    source.write_text("", encoding="utf-8")
    registry = _registry(tmp_path, {"plain": str(project)})

    resolved = resolve_project_root(source, registry=registry)

    assert (resolved.path, resolved.source, resolved.slug) == (str(project), "registry", "plain")
    assert resolved.indicators == ()


def test_nested_registered_project_wins_over_its_parent(tmp_path: Path) -> None:
    parent = tmp_path / "plugins"
    child = parent / "career" / "dossier"
    (child / "pkg").mkdir(parents=True)
    registry = _registry(tmp_path, {"plugins": str(parent), "dossier": str(child)})

    assert resolve_project_root(child / "pkg", registry=registry).slug == "dossier"
    assert resolve_project_root(parent / "career", registry=registry).slug == "plugins"


def test_sibling_with_a_shared_name_prefix_is_not_a_match(tmp_path: Path) -> None:
    (tmp_path / "app").mkdir()
    other = tmp_path / "app-two" / "src"
    other.mkdir(parents=True)
    registry = _registry(tmp_path, {"app": str(tmp_path / "app")})

    with pytest.raises(ProjectRootNotFound):
        resolve_project_root(other, registry=registry)


def test_project_reached_through_a_link_matches_its_registered_path(tmp_path: Path) -> None:
    project = tmp_path / "real"
    (project / "src").mkdir(parents=True)
    (tmp_path / "linked").symlink_to(project)
    registry = _registry(tmp_path, {"real": str(project)})

    resolved = resolve_project_root(tmp_path / "linked" / "src", registry=registry)

    assert (resolved.path, resolved.slug) == (str(project), "real")


def test_no_registry_is_read_unless_the_caller_passes_one(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch,
) -> None:
    home = tmp_path / "myelindrite"
    (home / "config").mkdir(parents=True)
    project = tmp_path / "elsewhere"
    (project / "src").mkdir(parents=True)
    (home / "config" / "projects.json").write_text(
        json.dumps({"elsewhere": {"path": str(project)}}), encoding="utf-8")
    monkeypatch.setenv("MYELINDRITE_ROOT", str(home))

    with pytest.raises(ProjectRootNotFound):
        get_project_root(project / "src")


@pytest.mark.parametrize("content", ["{not json", "[]", json.dumps({"a": "text", "b": {"path": 3}})])
def test_unusable_registry_falls_back_to_the_indicators(tmp_path: Path, content: str) -> None:
    project = _standard_root(tmp_path / "project")
    (project / "src").mkdir()
    registry = tmp_path / "projects.json"
    registry.write_text(content, encoding="utf-8")

    resolved = resolve_project_root(project / "src", registry=registry)

    assert (resolved.path, resolved.source, resolved.slug) == (str(project), "indicators", None)


def test_unregistered_project_is_found_by_its_indicators(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")
    deep = project / "a" / "b"
    deep.mkdir(parents=True)

    resolved = resolve_project_root(deep / "file.py", registry=tmp_path / "missing.json")

    assert resolved.path == str(project)
    assert resolved.indicators == ("_modules", "README.md", "CHANGELOG.md", "docs")


def test_component_with_its_own_documents_does_not_pass_for_the_root(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")
    component = _standard_root(project / "mcp" / "server", modules=False)
    (component / "pkg").mkdir()

    assert get_project_root(component / "pkg") == str(project)


def test_nested_project_with_its_own_modules_link_resolves_to_itself(tmp_path: Path) -> None:
    parent = _standard_root(tmp_path / "parent")
    child = _standard_root(parent / "inner")
    (child / "src").mkdir()

    assert get_project_root(child / "src") == str(child)
    assert get_project_root(parent) == str(parent)


def test_documents_alone_identify_a_root_that_has_no_modules_link(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project", modules=False)
    (project / "src").mkdir()

    resolved = resolve_project_root(project / "src")

    assert resolved.path == str(project)
    assert "_modules" not in resolved.indicators


def test_plain_document_files_are_not_indicators(tmp_path: Path) -> None:
    project = tmp_path / "project"
    (project / "docs").mkdir(parents=True)
    (project / "README.md").write_text("x", encoding="utf-8")
    (project / "CHANGELOG.md").write_text("x", encoding="utf-8")

    with pytest.raises(ProjectRootNotFound):
        resolve_project_root(project)


def test_start_may_be_the_root_itself_or_a_file_that_does_not_exist_yet(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")

    assert get_project_root(project) == str(project)
    assert get_project_root(project / "not-written-yet.log") == str(project)


def test_empty_start_is_refused() -> None:
    with pytest.raises(TypeError):
        get_project_root("   ")


@pytest.fixture
def _fresh_loader(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(project_root_module, "_loaded_paths", {})
    for name in [name for name in sys.modules if name.split("@")[0] == "project_paths"]:
        monkeypatch.delitem(sys.modules, name)


def _path_script(project: Path, body: str) -> None:
    (project / "project_paths.py").write_text(body, encoding="utf-8")


@pytest.mark.usefixtures("_fresh_loader")
def test_path_script_is_loaded_from_the_root_without_the_root_on_sys_path(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")
    _path_script(project, "from pypaths import get_project_root, join_path\n"
                          "ROOT = get_project_root(__file__)\nLOGS = join_path(ROOT, 'logs')\n")
    component = project / "mcp" / "server" / "pkg"
    component.mkdir(parents=True)
    assert str(project) not in sys.path

    paths = load_project_paths(component / "module.py")

    assert (paths.ROOT, paths.LOGS) == (str(project), str(project / "logs"))


@pytest.mark.usefixtures("_fresh_loader")
def test_path_script_is_executed_once_per_project(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")
    counter = tmp_path / "runs.txt"
    _path_script(project, f"with open({str(counter)!r}, 'a') as f:\n    f.write('x')\n")
    (project / "a").mkdir()
    (project / "b").mkdir()

    assert load_project_paths(project / "a") is load_project_paths(project / "b")
    assert counter.read_text() == "x"


@pytest.mark.usefixtures("_fresh_loader")
def test_two_projects_in_one_process_keep_their_own_path_scripts(tmp_path: Path) -> None:
    first = _standard_root(tmp_path / "first")
    second = _standard_root(tmp_path / "second")
    _path_script(first, "NAME = 'first'\n")
    _path_script(second, "NAME = 'second'\n")

    assert load_project_paths(first).NAME == "first"
    assert load_project_paths(second).NAME == "second"


@pytest.mark.usefixtures("_fresh_loader")
def test_loading_never_claims_the_bare_module_name(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Another project's path script, importable as project_paths, must stay the one imported by name."""
    other = tmp_path / "other-project"
    other.mkdir()
    (other / "project_paths.py").write_text("ONLY_IN_OTHER = 'kept'\n", encoding="utf-8")
    monkeypatch.syspath_prepend(str(other))
    project = _standard_root(tmp_path / "project")
    _path_script(project, "NAME = 'this project'\n")

    assert load_project_paths(project).NAME == "this project"
    assert "project_paths" not in sys.modules
    from project_paths import ONLY_IN_OTHER

    assert ONLY_IN_OTHER == "kept"


@pytest.mark.usefixtures("_fresh_loader")
def test_root_without_a_path_script_is_reported(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")

    with pytest.raises(ProjectPathsNotFound):
        load_project_paths(project)


@pytest.mark.usefixtures("_fresh_loader")
def test_failing_path_script_is_not_left_registered(tmp_path: Path) -> None:
    project = _standard_root(tmp_path / "project")
    _path_script(project, "raise RuntimeError('broken')\n")

    with pytest.raises(RuntimeError):
        load_project_paths(project)
    assert not [name for name in sys.modules if name.startswith("project_paths")]
