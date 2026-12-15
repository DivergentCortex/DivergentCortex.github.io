"""Verify a startup release against file digests from the finalized artifact."""

from __future__ import annotations

import hashlib
import json
import re
import tomllib
from collections.abc import Mapping
from datetime import date
from pathlib import Path

from pylogger import log

_LOG_TARGET = "pyversion"
_SLOT = re.compile(r"([0-9]{4})\.([0-9]{2})\.([0-9]{2})\.([0-9]{1,6})")
_NPM_SLOT = re.compile(r"([0-9]{4})\.([1-9][0-9]?)\.([1-9][0-9]?)-(0|[1-9][0-9]{0,5})")
_HEADING = re.compile(r"^##\s+\[([^\]]+)\](?:\s|$)")
_SHA256 = re.compile(r"[0-9a-f]{64}")


def _slot(value: object, *, npm: bool = False) -> str | None:
    if not isinstance(value, str):
        return None
    match = (_NPM_SLOT if npm else _SLOT).fullmatch(value)
    if match is None:
        return None
    year, month, day, sequence = match.groups()
    try:
        stamp = date(int(year), int(month), int(day))
    except ValueError:
        return None
    return f"{stamp.year:04d}.{stamp.month:02d}.{stamp.day:02d}.{sequence}"


def _manifest_slot(name: str, data: bytes) -> str | None:
    if name == "pyproject.toml":
        project: object = tomllib.loads(data.decode("utf-8")).get("project")
        version: object = project.get("version") if isinstance(project, dict) else None
        return _slot(version)
    if name not in {"package.json", "plugin.json"}:
        return None
    manifest: object = json.loads(data.decode("utf-8"))
    version = manifest.get("version") if isinstance(manifest, dict) else None
    return _slot(version, npm=name == "package.json")


def _heading_slot(data: bytes) -> str | None:
    for line in data.decode("utf-8").splitlines():
        if line.startswith(("## ", "##\t")):
            match = _HEADING.match(line)
            return _slot(match[1]) if match else None
    return None


def _source_reason(
    root: Path,
    metadata: Mapping[str, bytes],
    source_digests: Mapping[str, str] | None,
) -> str | None:
    if source_digests is None:
        return "source_attestation_missing"
    if not source_digests.keys() > metadata.keys():
        return "source_attestation_incomplete"

    for name, expected in source_digests.items():
        if not isinstance(expected, str) or not _SHA256.fullmatch(expected):
            return "source_attestation_invalid"
        try:
            path = (root / name).resolve(strict=True)
            if path.relative_to(root).as_posix() != name or not path.is_file():
                return "source_attestation_invalid"
            if name in metadata:
                actual = hashlib.sha256(metadata[name]).hexdigest()
            else:
                with path.open("rb") as stream:
                    actual = hashlib.file_digest(stream, "sha256").hexdigest()
        except (RuntimeError, ValueError) as exc:
            log(
                f"Invalid attested source (path={name}, error={exc})",
                "info",
                target=_LOG_TARGET,
            )
            return "source_attestation_invalid"
        except OSError as exc:
            log(
                f"Cannot read attested source (path={name}, error={exc})",
                "info",
                target=_LOG_TARGET,
            )
            return "source_unreadable"
        if actual != expected:
            log(f"Attested source differs (path={name})", "info", target=_LOG_TARGET)
            return "source_digest_mismatch"
    return None


def _check_release(
    root: Path, paths: tuple[Path, Path], source_digests: Mapping[str, str] | None
) -> tuple[str | None, str | None]:
    manifest_kind = paths[0].name
    try:
        root = root.resolve(strict=True)
        manifest, changelog = ((root / path).resolve() for path in paths)
        manifest_key = manifest.relative_to(root).as_posix()
        changelog_key = changelog.relative_to(root).as_posix()
    except (OSError, RuntimeError, ValueError):
        return None, "checkout_paths_invalid"
    if manifest == changelog:
        return None, "checkout_paths_invalid"
    try:
        manifest_data = manifest.read_bytes()
        declared = _manifest_slot(manifest_kind, manifest_data)
    except FileNotFoundError as exc:
        log(
            f"Manifest missing (path={manifest}, error={exc})",
            "info",
            target=_LOG_TARGET,
        )
        return None, "manifest_missing"
    except (OSError, ValueError) as exc:
        log(
            f"Manifest invalid (path={manifest}, error={exc})",
            "info",
            target=_LOG_TARGET,
        )
        return None, "manifest_invalid"
    if declared is None:
        return None, "manifest_invalid"
    try:
        changelog_data = changelog.read_bytes()
        heading = _heading_slot(changelog_data)
    except FileNotFoundError as exc:
        log(
            f"Changelog missing (path={changelog}, error={exc})",
            "info",
            target=_LOG_TARGET,
        )
        return None, "changelog_missing"
    except (OSError, ValueError) as exc:
        log(
            f"Changelog invalid (path={changelog}, error={exc})",
            "info",
            target=_LOG_TARGET,
        )
        return None, "changelog_invalid"
    if heading is None:
        return None, "changelog_invalid"

    # npm strips the sequence's padding; the changelog owns its canonical form.
    comparable = heading
    if manifest_kind == "package.json":
        stamp, sequence = heading.rsplit(".", 1)
        comparable = f"{stamp}.{int(sequence)}"
    if declared != comparable:
        log(
            f"Release versions differ (manifest={declared}, heading={heading})",
            "info",
            target=_LOG_TARGET,
        )
        return None, "manifest_changelog_mismatch"

    metadata = {manifest_key: manifest_data, changelog_key: changelog_data}
    reason = _source_reason(root, metadata, source_digests)
    return (None, reason) if reason else (heading, None)


def get_finalized_release_slot(
    repo_root: str | Path,
    manifest_path: str | Path,
    changelog_path: str | Path,
    source_digests: Mapping[str, str] | None = None,
) -> tuple[str | None, str | None]:
    """Return (slot, None) or (None, reason_code) for a startup checkout."""
    target = (
        f"checkout={repo_root}, manifest={manifest_path}, changelog={changelog_path}"
    )
    log(f"Checking finalized release ({target})", "info", target=_LOG_TARGET)
    version, reason = _check_release(
        Path(repo_root), (Path(manifest_path), Path(changelog_path)), source_digests
    )
    log(
        f"Checked finalized release ({target}, slot={version}, reason={reason})",
        "info",
        target=_LOG_TARGET,
    )
    return version, reason
