"""Project root resolution from filesystem indicators, or a registry the caller supplies.

A project asks where its root is from one place. The answer comes from what a project
root looks like on disk and needs no other project. A caller that keeps a registry (a
projects.json listing each project's path) may pass it: the registered project whose path
contains the caller is then the root, and where registered projects nest the deepest one
wins. A start the registry does not list falls back to the indicators.

Indicators, strongest first:
    _modules        the one link to Fleet Commons every project root carries
    README.md       a symbolic link at the root, into docs/
    CHANGELOG.md    a symbolic link at the root, into docs/
    docs/           the documentation folder

A component inside a project can carry its own README, CHANGELOG and docs/ (an MCP
server with its own changelog does). The _modules link is what it does not have, so the
link outweighs the other three together. Between folders with equal evidence the nearest
one wins, which is what makes a project nested inside another resolve to itself.

Each project keeps one path script at its root, project_paths.py, that names where its
own things live. load_project_paths() finds the root and loads that script from its file,
so a component reads its project's paths without the root being on sys.path and without
working out any location itself.
"""
from __future__ import annotations

import importlib.util
import json
import os
import sys
import threading
from dataclasses import dataclass
from pathlib import Path
from types import ModuleType
from typing import Any

__all__ = [
    "PROJECT_PATHS_FILE",
    "ProjectPathsNotFound",
    "ProjectRoot",
    "ProjectRootNotFound",
    "get_project_root",
    "load_project_paths",
    "resolve_project_root",
]

PROJECT_PATHS_FILE = "project_paths.py"
_PROJECT_PATHS_MODULE = "project_paths"
_loaded_paths: dict[str, ModuleType] = {}
# Reentrant: a path script may itself ask for its project's paths.
_load_lock = threading.RLock()

_MODULES_LINK = "_modules"
_LINKED_DOCUMENTS = ("README.md", "CHANGELOG.md")
_DOCS_FOLDER = "docs"
# The link must outweigh the other three indicators combined.
_MODULES_WEIGHT = len(_LINKED_DOCUMENTS) + 2
_MINIMUM_EVIDENCE = 2


class ProjectRootNotFound(LookupError):
    """No registered project contains the start path and no folder above it looks like a root."""


class ProjectPathsNotFound(LookupError):
    """The resolved project root has no project_paths.py."""


@dataclass(frozen=True)
class ProjectRoot:
    """A resolved root and how it was found.

    source is "registry" or "indicators". slug is the registry key, or None for a
    discovered root. indicators names what was present at the root, so a caller can
    report a registered root that is not laid out to standard.
    """

    path: str
    source: str
    slug: str | None
    indicators: tuple[str, ...]


def _start_directory(start: Any | None) -> Path:
    if start is None:
        candidate = Path(sys.argv[0]) if sys.argv and sys.argv[0] else Path.cwd()
        if not candidate.exists():
            candidate = Path.cwd()
    else:
        text = str(start)
        if not text.strip():
            raise TypeError("Path cannot be empty.")
        candidate = Path(os.path.expanduser(text))
    absolute = Path(os.path.abspath(candidate))
    return absolute if absolute.is_dir() else absolute.parent


def _indicators(folder: Path) -> tuple[str, ...]:
    found: list[str] = []
    modules = folder / _MODULES_LINK
    # A link whose target is absent on this machine still marks the root.
    if modules.is_symlink() or modules.exists():
        found.append(_MODULES_LINK)
    found.extend(name for name in _LINKED_DOCUMENTS if (folder / name).is_symlink())
    if (folder / _DOCS_FOLDER).is_dir():
        found.append(_DOCS_FOLDER)
    return tuple(found)


def _evidence(indicators: tuple[str, ...]) -> int:
    return sum(_MODULES_WEIGHT if name == _MODULES_LINK else 1 for name in indicators)


def _registered_paths(registry_file: Path) -> dict[str, str]:
    """Slug to registered path. An unreadable or malformed registry lists nothing."""
    try:
        document = json.loads(registry_file.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    if not isinstance(document, dict):
        return {}
    paths: dict[str, str] = {}
    for slug, entry in document.items():
        path = entry.get("path") if isinstance(entry, dict) else None
        if isinstance(path, str) and path.strip():
            paths[str(slug)] = os.path.normpath(os.path.expanduser(path.strip()))
    return paths


def _from_registry(start: Path, registry_file: Path) -> ProjectRoot | None:
    # Real paths on both sides, so a project reached through a link still matches its entry.
    real_start = Path(os.path.realpath(start))
    best: tuple[int, str, str] | None = None
    for slug, registered in _registered_paths(registry_file).items():
        real_registered = Path(os.path.realpath(registered))
        if real_start != real_registered and real_registered not in real_start.parents:
            continue
        depth = len(real_registered.parts)
        if best is None or depth > best[0]:
            best = (depth, slug, registered)
    if best is None:
        return None
    _, slug, registered = best
    return ProjectRoot(registered, "registry", slug, _indicators(Path(registered)))


def _from_indicators(start: Path) -> ProjectRoot | None:
    best: tuple[int, Path, tuple[str, ...]] | None = None
    for folder in (start, *start.parents):
        found = _indicators(folder)
        score = _evidence(found)
        # Strictly greater keeps the nearest folder on a tie.
        if score >= _MINIMUM_EVIDENCE and (best is None or score > best[0]):
            best = (score, folder, found)
    if best is None:
        return None
    _, folder, found = best
    return ProjectRoot(os.path.normpath(str(folder)), "indicators", None, found)


def resolve_project_root(start: Any | None = None, *, registry: Any | None = None) -> ProjectRoot:
    """Resolve the root of the project that contains start, and report how it was found.

    start is a file or folder inside the project; a caller passes its own __file__.
    Without it the running script is used, then the working directory.

    registry is the path of a projects.json the caller chooses to honor; none is read
    otherwise. Without one, with an unreadable one, or with no entry containing start, the
    root is discovered from the indicators.

    Raises ProjectRootNotFound when neither names a root.
    """
    start_directory = _start_directory(start)
    resolved = None
    if registry is not None:
        resolved = _from_registry(start_directory, Path(os.path.expanduser(str(registry))))
    if resolved is None:
        resolved = _from_indicators(start_directory)
    if resolved is None:
        raise ProjectRootNotFound(
            f"No project root found from '{start_directory}': no registered project contains it "
            f"and no folder above it has a {_MODULES_LINK} link or at least {_MINIMUM_EVIDENCE} of "
            f"README.md link, CHANGELOG.md link and {_DOCS_FOLDER}/."
        )
    return resolved


def get_project_root(start: Any | None = None, *, registry: Any | None = None) -> str:
    """Return the root of the project that contains start. See resolve_project_root."""
    return resolve_project_root(start, registry=registry).path


def load_project_paths(start: Any | None = None, *, registry: Any | None = None) -> ModuleType:
    """Return the path script of the project that contains start, loaded once per project.

    The script is <root>/project_paths.py. It is loaded from its file, so the project root
    need not be importable. It is registered under a name private to its root and never as
    the bare module project_paths, so an ordinary `import project_paths` elsewhere in the
    process is unaffected.

    Raises ProjectRootNotFound when no root is found and ProjectPathsNotFound when the root
    has no path script.
    """
    root = get_project_root(start, registry=registry)
    script = Path(root) / PROJECT_PATHS_FILE
    key = os.path.realpath(script)
    with _load_lock:
        loaded = _loaded_paths.get(key)
        if loaded is not None:
            return loaded
        if not script.is_file():
            raise ProjectPathsNotFound(
                f"Project root '{root}' has no {PROJECT_PATHS_FILE}. Each project defines its "
                f"paths in that one file at its root."
            )
        # Never the bare name project_paths: another project's path script can be importable
        # under that name in the same process, and claiming it would shadow that module.
        name = f"{_PROJECT_PATHS_MODULE}@{key}"
        spec = importlib.util.spec_from_file_location(name, script)
        if spec is None or spec.loader is None:
            raise ProjectPathsNotFound(f"Project path script '{script}' cannot be loaded.")
        module = importlib.util.module_from_spec(spec)
        sys.modules[name] = module
        try:
            spec.loader.exec_module(module)
        except BaseException:
            sys.modules.pop(name, None)
            raise
        _loaded_paths[key] = module
        return module
