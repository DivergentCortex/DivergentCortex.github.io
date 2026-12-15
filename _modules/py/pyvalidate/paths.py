"""Required filesystem inputs, resolved only by the canonical paths family."""
from __future__ import annotations

from os import PathLike

from pypaths import directory_exists, file_exists, resolve_path


def require_file(path: str | PathLike[str]) -> str:
    """Return the canonical absolute path of an existing regular file."""
    if not isinstance(path, (str, PathLike)):
        raise TypeError("Required file path must be text or a path-like object.")
    resolved = resolve_path(path)
    if not file_exists(resolved):
        raise FileNotFoundError("Required file does not exist or is not a regular file.")
    return resolved


def require_directory(path: str | PathLike[str]) -> str:
    """Return the canonical absolute path of an existing directory."""
    if not isinstance(path, (str, PathLike)):
        raise TypeError("Required directory path must be text or a path-like object.")
    resolved = resolve_path(path)
    if not directory_exists(resolved):
        raise FileNotFoundError("Required directory does not exist or is not a directory.")
    return resolved
