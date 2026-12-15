"""Safe exception recording through the existing CMTrace logging path."""
from __future__ import annotations

import json
from collections.abc import Mapping
from dataclasses import asdict

from .logger import DEFAULT_TARGET, _log_for_helper


def log_error(
    error: Exception, *, target: str = DEFAULT_TARGET,
    context: Mapping[str, object] | None = None,
) -> None:
    """Record frames and context field names, never exception or context values.

    Context keys and source metadata must be non-secret identifiers. Values are
    omitted, including objects with potentially unsafe string representations.
    Initialize the selected logger target before calling this function.
    """
    from pyerrors import to_report

    report = to_report(error)
    diagnostic = {
        "code": report.definition.code.value,
        "exception_type": report.exception_type,
        "frames": [asdict(frame) for frame in report.frames],
        "context": {key: "[omitted]" for key in (context or {}) if type(key) is str},
    }
    payload = json.dumps(diagnostic, ensure_ascii=True).replace("<", "\\u003c").replace(">", "\\u003e")
    _log_for_helper(f"Operation failed; report={payload}", "error", target=target)
