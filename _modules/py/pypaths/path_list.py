"""Native path-list composition, without filesystem access."""

from __future__ import annotations

import os
from collections.abc import Iterable

__all__ = ["join_path_list"]


def join_path_list(entries: Iterable[str | os.PathLike[str]]) -> str:
    """Join path entries with the native delimiter into one path-list string.

    Entries are kept exactly as given: nothing is trimmed, normalized, made
    absolute or checked on disk, and duplicates and relative entries stay. An
    empty iterable returns ``""``. Ambiguous entries are rejected rather than
    repaired. ``entries`` that is a bare string or bytes, or an entry that is
    not a string or path-like, raises ``TypeError``; so does an empty or
    whitespace-only entry, which a path list would read as the current
    directory. An entry containing the delimiter or a NUL character raises
    ``ValueError``, because it would split into several entries or truncate.
    """
    if isinstance(entries, (str, bytes, os.PathLike)):
        raise TypeError("entries must be an iterable of paths, not a single path or string.")
    delimiter = os.pathsep
    parts: list[str] = []
    for entry in entries:
        if isinstance(entry, bytes) or not isinstance(entry, (str, os.PathLike)):
            raise TypeError(f"Path list entry must be a string or path-like, got {type(entry).__name__}.")
        text = os.fspath(entry)
        if not isinstance(text, str):
            raise TypeError(f"Path list entry must be text, got {type(text).__name__}.")
        if not text.strip():
            raise TypeError("Path list entry cannot be empty.")
        if delimiter in text:
            raise ValueError(f"Path list entry contains the delimiter {delimiter!r}: {text!r}")
        if "\x00" in text:
            raise ValueError(f"Path list entry contains a NUL character: {text!r}")
        parts.append(text)
    return delimiter.join(parts)
