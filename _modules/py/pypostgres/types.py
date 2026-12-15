"""PostgreSQL result values preserve SQL field names and explicit completeness."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Page:
    rows: list[dict[str, object]]
    returned: int
    available: int
    complete: bool
