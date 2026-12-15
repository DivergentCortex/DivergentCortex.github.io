"""Lexical project mapping without filesystem access."""

from __future__ import annotations

import os

__all__ = ["project_relative_path"]


def project_relative_path(
    target: str | os.PathLike[str], project_root: str | os.PathLike[str]
) -> str | None:
    """Map an absolute strict descendant to a native project-relative path.

    Dot segments are normalized without resolving symlinks or checking existence.
    Relative inputs, the root itself and paths outside it have no mapping.
    Filename whitespace and locator suffixes are preserved. This is not a
    filesystem containment or authorization check.
    """
    normalized_target = os.path.normpath(os.fspath(target))
    normalized_root = os.path.normpath(os.fspath(project_root))
    if not os.path.isabs(normalized_target) or not os.path.isabs(normalized_root):
        return None
    try:
        relative = os.path.relpath(normalized_target, normalized_root)
    except ValueError:
        return None
    if relative in (os.curdir, os.pardir) or relative.startswith(os.pardir + os.path.sep):
        return None
    return relative
