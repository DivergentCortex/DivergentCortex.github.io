"""Capture and compare finalized Python source trees."""

from __future__ import annotations

import hashlib
import json
import os
import tempfile
from pathlib import Path

from pylogger import log

_EXCLUDED = {"tests", "__pycache__", "venv", "env", "node_modules"}
_TARGET = "pyversion"


def source_fingerprints(roots: tuple[Path, ...]) -> dict[str, str]:
    """Return source hashes indexed by root position and relative path."""
    result: dict[str, str] = {}
    for index, root in enumerate(roots):
        if not root.is_dir():
            raise FileNotFoundError(f"source root unavailable: {root}")
        for directory, names, files in os.walk(root, followlinks=False):
            names[:] = sorted(
                name for name in names
                if not name.startswith(".") and name not in _EXCLUDED
                and not Path(directory, name).is_symlink()
            )
            for name in sorted(files):
                path = Path(directory, name)
                if name.endswith(".py"):
                    if path.is_symlink():
                        raise ValueError(f"source symlink refused: {path}")
                    with path.open("rb") as stream:
                        result[f"{index}:{path.relative_to(root).as_posix()}"] = (
                            hashlib.file_digest(stream, "sha256").hexdigest()
                        )
    if not result:
        raise ValueError("source roots contain no Python files")
    return result


def write_release_record(
    slot: str, roots: tuple[Path, ...], record_path: Path
) -> None:
    """Write the source snapshot when called by a finalizing seat."""
    from pyversion.release_slot import _heading_slot, _manifest_slot, _slot

    if _slot(slot) is None:
        raise ValueError("invalid release slot")
    log(f"Capturing release source (slot={slot}, record={record_path})", "info", target=_TARGET)
    fingerprints = source_fingerprints(roots)
    record = {"slot": slot, "sources": fingerprints}
    if record_path.exists():
        previous = json.loads(record_path.read_text(encoding="utf-8"))
        if previous.get("slot") == slot and previous != record:
            raise ValueError("same release slot has different source")
    with tempfile.NamedTemporaryFile(
        mode="w", encoding="utf-8", dir=record_path.parent, delete=False
    ) as stream:
        temporary = Path(stream.name)
        try:
            json.dump(record, stream, sort_keys=True)
            stream.flush()
            os.fsync(stream.fileno())
        except BaseException:
            temporary.unlink(missing_ok=True)
            raise
    os.replace(temporary, record_path)
    log(f"Captured release source (slot={slot}, record={record_path})", "info", target=_TARGET)
