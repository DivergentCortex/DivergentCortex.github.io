from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

__all__ = [
    "add_module_path",
    "contained_real_path",
    "directory_exists",
    "ensure_directory",
    "file_exists",
    "get_module_root",
    "get_script_root",
    "join_path",
    "normalize_path",
    "normalize_relative_name",
    "real_path",
    "real_path_if_present",
    "resolve_path",
]


def _clean_text(value: Any, label: str = "Path") -> str:
    if value is None:
        raise TypeError(f"{label} cannot be empty.")

    # Blank is refused, but surrounding whitespace is part of a filename and is kept.
    text = str(value)
    if not text.strip():
        raise TypeError(f"{label} cannot be empty.")

    return text


def _normalize_input(value: Any) -> str:
    return _clean_text(value).replace("\\", os.sep).replace("/", os.sep)


def normalize_path(value: Any) -> str:
    return os.path.normpath(_normalize_input(value))


def join_path(*parts: Any) -> str:
    if not parts:
        raise TypeError("join_path requires at least one path part.")

    joined = os.path.join(*(_normalize_input(part) for part in parts))
    return os.path.normpath(joined)


def resolve_path(*parts: Any) -> str:
    if not parts:
        raise TypeError("resolve_path requires at least one path part.")

    resolved = os.path.abspath(os.path.join(*(_normalize_input(part) for part in parts)))
    return os.path.normpath(resolved)


def real_path(*parts: Any) -> str:
    """Join the parts and resolve every symlink, returning the absolute normalized path.

    resolve_path only makes a path absolute. Callers that must know where a path really leads,
    such as a containment or trust check, cannot let a symlink stand in for its target, so they
    use this. A path that does not exist resolves as far as it exists, as os.path.realpath does.
    """
    if not parts:
        raise TypeError("real_path requires at least one path part.")

    joined = os.path.join(*(_normalize_input(part) for part in parts))
    return os.path.normpath(os.path.realpath(joined))


def contained_real_path(root: Any, relative: Any) -> str | None:
    """Resolve relative under root and return its real path, or None unless it stays inside root.

    A caller that reads or trusts a file named by data, such as a document found in a repository,
    needs to know the file is really inside the tree. This returns None for an absolute relative
    path, a '..' segment, any symbolic link among the segments below root, and a result that
    resolves outside the real root. root itself may be reached through links. The check is
    advisory against races: open the returned path with O_NOFOLLOW to close the final-segment gap.
    """
    real_root = real_path(root)
    text = _normalize_input(relative)
    if os.path.isabs(text):
        return None
    current = real_root
    for part in Path(text).parts:
        if part == os.pardir:
            return None
        current = os.path.join(current, part)
        if os.path.islink(current):
            return None
    resolved = os.path.normpath(os.path.realpath(current))
    if os.path.commonpath([real_root, resolved]) != real_root:
        return None
    return resolved


def normalize_relative_name(value: str) -> str:
    """Return the canonical form of a relative name that must stay under some root.

    Either separator splits segments, empty and "." segments are dropped and the rest join
    with "/", so one name gives one key on every platform. Spaces inside a segment are kept.
    A rooted name, a drive-lettered name, any ".." segment or a name with no segment left
    raises ValueError; a non-string, a blank value or a NUL character raises TypeError. No
    disk access and no symlink resolution.
    """
    if not isinstance(value, str):
        raise TypeError(f"Relative name must be a string, got {type(value).__name__}.")
    if not value.strip():
        raise TypeError("Relative name cannot be empty.")
    if "\x00" in value:
        raise TypeError("Relative name cannot contain a NUL character.")
    unified = value.replace("\\", "/")
    segments = [part for part in unified.split("/") if part not in ("", ".")]
    drive = len(unified) > 1 and unified[0].isascii() and unified[0].isalpha() and unified[1] == ":"
    if unified.startswith("/") or drive or ".." in segments or not segments:
        raise ValueError(f"Relative name must stay under its root: {value!r}")
    return "/".join(segments)


def real_path_if_present(value: str) -> str:
    """Resolve the symlinks of an existing target; an absent one keeps its lexical absolute path.

    Unlike real_path, a missing target below a linked folder is not resolved through the link.
    Errors other than a missing path propagate. Not a containment or authorization check.
    """
    if not isinstance(value, str) or not value:
        raise TypeError("Path must be a non-empty string.")
    absolute = os.path.abspath(value)
    try:
        return os.path.realpath(absolute, strict=True)
    except (FileNotFoundError, NotADirectoryError):
        return absolute


def file_exists(target: Any) -> bool:
    # An empty string is not the working directory: Path("") would be ".".
    try:
        return target != "" and Path(target).is_file()
    except (OSError, TypeError, ValueError):
        return False


def directory_exists(target: Any) -> bool:
    try:
        return target != "" and Path(target).is_dir()
    except (OSError, TypeError, ValueError):
        return False


def ensure_directory(target: Any) -> str:
    resolved = resolve_path(target)
    Path(resolved).mkdir(parents=True, exist_ok=True)
    return resolved


def get_module_root() -> str:
    return normalize_path(Path(__file__).resolve().parent)


def add_module_path(module_name: Any | None = None) -> str:
    """Add the shared Python-module root to sys.path and return it."""
    module_root = Path(get_module_root()).parent
    if module_name is not None:
        name = _clean_text(module_name, "Module name").strip()
        if not (module_root / name / "__init__.py").is_file():
            raise ValueError(f"Unknown canonical Python module: {name}")
    resolved_root = normalize_path(module_root)
    while resolved_root in sys.path:
        sys.path.remove(resolved_root)
    sys.path.insert(0, resolved_root)
    return resolved_root


def get_script_root(script_path: Any | None = None) -> str:
    # A blank path is refused: Path("") would name the working directory and give its parent.
    candidate = (sys.argv[0] or __file__) if script_path is None else _clean_text(script_path)
    return normalize_path(Path(candidate).resolve().parent)
