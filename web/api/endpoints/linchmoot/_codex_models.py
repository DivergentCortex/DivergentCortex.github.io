"""Read the operator's Codex CLI model catalog without accessing account credentials."""

import json
import os
import re
from pathlib import Path

_SLUG = re.compile(r"[a-z0-9][a-z0-9._-]{0,127}")
_EFFORT = re.compile(r"[a-z][a-z0-9_-]{0,31}")


def read_codex_models() -> dict:
    """Return visible model names and supported effort from Codex's current local catalog."""
    codex_home = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex").expanduser()
    catalog = json.loads((codex_home / "models_cache.json").read_text(encoding="utf-8"))
    models = []
    for item in catalog["models"]:
        if item.get("visibility") != "list":
            continue
        slug = item.get("slug")
        if not isinstance(slug, str) or not _SLUG.fullmatch(slug):
            continue
        efforts = [
            effort for entry in item.get("supported_reasoning_levels", [])
            if isinstance(effort := entry.get("effort"), str) and _EFFORT.fullmatch(effort)
        ]
        if efforts:
            models.append({
                "slug": slug,
                "display_name": str(item.get("display_name") or slug),
                "efforts": efforts,
                "default_effort": item.get("default_reasoning_level"),
            })
    return {"ok": True, "models": models, "fetched_at": catalog.get("fetched_at")}
