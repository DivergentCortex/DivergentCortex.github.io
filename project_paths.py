"""Project locations for the Divergent Cortex showcase repository."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from pypaths import get_project_root

ROOT = Path(get_project_root(__file__))
CONFIG = ROOT / "config"
DOCS = ROOT / "docs"
LOGS = ROOT / "logs"
REPORTS = ROOT / "reports"
SCREENSHOTS = REPORTS / "screenshots"
WEB = ROOT / "web"
PAGES = WEB / "pages"
FOUNDATION = ROOT / "foundation"


def declared_paths() -> dict[str, Any]:
    """The project's path file, as written."""
    return json.loads((CONFIG / "paths.json").read_text(encoding="utf-8"))


def page_directory(slug: str) -> Path:
    """The page directory of a site area named in config/paths.json."""
    page = declared_paths()["pages"][slug]["page"]
    return (ROOT / page).parent.parent
