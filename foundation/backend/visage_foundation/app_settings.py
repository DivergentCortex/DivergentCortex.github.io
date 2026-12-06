"""The values a website hands Foundation to assemble its application.

Foundation computes no location. The website reads its own configuration,
resolves every path against its own location, and passes the results here.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass

VERSION_UNAVAILABLE = "unavailable"


@dataclass(frozen=True)
class AppSettings:
    """Everything create_app needs from the website, as resolved absolute values."""

    service_name: str
    log_file: str
    version_path: str
    cors_origins: Sequence[str]
