"""Exercise release-slot proof against files written to disk."""

from __future__ import annotations

import hashlib
from pathlib import Path

import pytest

from pyversion import get_finalized_release_slot


@pytest.mark.parametrize(
    ("manifest_name", "manifest_text"),
    [
        ("pyproject.toml", '[project]\nversion = "2026.09.04.042"\n'),
        ("package.json", '{"version":"2026.9.4-42"}\n'),
        ("plugin.json", '{"version":"2026.09.04.042"}\n'),
    ],
)
def test_matching_release_requires_attested_source(
    tmp_path: Path, manifest_name: str, manifest_text: str
) -> None:
    files = {
        manifest_name: manifest_text,
        "CHANGELOG.md": "# Change history\n\n## [2026.09.04.042] - Release\n",
        "server.py": "READY = True\n",
    }
    for name, text in files.items():
        (tmp_path / name).write_text(text, encoding="utf-8")
    digests = {
        name: hashlib.sha256(text.encode("utf-8")).hexdigest()
        for name, text in files.items()
    }
    args = (tmp_path, manifest_name, "CHANGELOG.md")
    assert get_finalized_release_slot(*args, digests) == ("2026.09.04.042", None)
    assert get_finalized_release_slot(*args) == (None, "source_attestation_missing")
    assert get_finalized_release_slot(*args, {}) == (
        None,
        "source_attestation_incomplete",
    )
    (tmp_path / "server.py").write_text("READY = False\n", encoding="utf-8")
    assert get_finalized_release_slot(*args, digests) == (
        None,
        "source_digest_mismatch",
    )


@pytest.mark.parametrize(
    ("manifest_text", "heading", "reason"),
    [
        (None, "2026.09.05.043", "manifest_missing"),
        ("[project\n", "2026.09.05.043", "manifest_invalid"),
        (
            '[project]\nversion = "2026.09.04.042"\n',
            "2026.09.05.043",
            "manifest_changelog_mismatch",
        ),
        (
            '[project]\nversion = "2026.09.04.042"\n',
            "2026.09.04.0420oops",
            "changelog_invalid",
        ),
    ],
)
def test_metadata_refusal_precedes_checkout_proof(
    tmp_path: Path, manifest_text: str | None, heading: str, reason: str
) -> None:
    manifest = tmp_path / "pyproject.toml"
    if manifest_text is not None:
        manifest.write_text(manifest_text, encoding="utf-8")
    changelog = tmp_path / "CHANGELOG.md"
    changelog.write_text(
        f"## [{heading}] - Newest\n\n## [2026.09.04.042] - Older\n",
        encoding="utf-8",
    )

    assert get_finalized_release_slot(tmp_path, manifest, changelog) == (None, reason)
