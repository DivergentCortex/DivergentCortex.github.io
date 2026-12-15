"""Native leaf name of a path, without filesystem access."""

from __future__ import annotations

import os
from pathlib import PurePath

__all__ = ["leaf_name"]


def leaf_name(path: str | os.PathLike[str]) -> str:
    """Return the final component of path under native path rules.

    Equivalent to ``Path(path).name``: a trailing separator is ignored, so
    ``"/repo/app/"`` gives ``"app"``. The empty string, ``"."``, a bare root such
    as ``"/"`` or ``"C:\\"``, and any path with no final component give ``""``.
    Nothing is trimmed, translated or checked on disk, and POSIX backslashes stay
    filename text. Input that is not a string or path-like raises ``TypeError``.
    """
    return PurePath(path).name
