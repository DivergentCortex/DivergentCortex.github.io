"""Log-argument sanitizing: scrub(), sanitize() and fields().

They prepare values a caller is about to put in a log message; the logger itself already
redacts every record (see redaction.py), so these add whole-value replacement, key-name
redaction, bounded length and structure summaries on top of it.
"""

from collections.abc import Mapping
from typing import Any

from .redaction import _SECRET_VALUE_PATTERNS, REDACTED, redact

__all__ = ["REDACTED_VALUE", "fields", "sanitize", "scrub"]

# Argument names whose values never reach a log line, matched case-insensitively as
# substrings so token, access_token, and GITHUB_TOKEN all redact.
_SECRET_NAME_PARTS = (
    "token",
    "secret",
    "password",
    "passwd",
    "authorization",
    "api_key",
    "apikey",
    "credential",
)

_MAX_VALUE_CHARS = 200

# Nested structures are walked to this depth. Beyond it the value is summarized rather
# than expanded, so a deeply nested payload cannot produce an enormous log line or
# recurse without bound.
_MAX_SANITIZE_DEPTH = 3

REDACTED_VALUE = "[REDACTED: value matched a credential pattern]"


def scrub(text: str) -> str:
    """Redact credential-shaped text as a whole value, then bound the length.

    Used on exception text and short fields before they are logged. When any
    credential-shaped substring is found the WHOLE value is replaced by REDACTED_VALUE,
    which is right for a short log field where a partial value is useless anyway (use
    redact() to keep the rest of a long body). The text is first made safe to log: a lone
    surrogate becomes `?`, and CR, LF and the CMTrace record terminator are escaped so a
    value cannot split or forge a record.
    """
    # A lone surrogate cannot be written to a UTF-8 log.
    text = text.encode("utf-8", "replace").decode("utf-8")
    # A logged value must stay INSIDE its record. The value is escaped, never dropped.
    text = text.replace("\r", "\\r").replace("\n", "\\n").replace("]LOG]!>", "]LOG]!\\>")
    if _SECRET_VALUE_PATTERNS.search(text) or redact(text) != text:
        return REDACTED_VALUE
    if len(text) > _MAX_VALUE_CHARS:
        return f"{text[:_MAX_VALUE_CHARS]}...[truncated, {len(text)} chars total]"
    return text


def _sanitize_value(value: Any, depth: int) -> Any:
    if isinstance(value, str):
        return scrub(value)
    if isinstance(value, Mapping):
        if depth >= _MAX_SANITIZE_DEPTH:
            return f"[dict with {len(value)} keys]"
        return {key: _sanitize_entry(key, item, depth + 1) for key, item in value.items()}
    if isinstance(value, (list, tuple, set)):
        return f"[{len(value)} items]"
    if isinstance(value, (int, float, bool, type(None))):
        return value
    # Anything else is logged as its type rather than its repr, which would put a memory
    # address in the log and nothing useful.
    return f"<{type(value).__name__}>"


def _sanitize_entry(key: str, value: Any, depth: int) -> Any:
    if any(part in str(key).lower() for part in _SECRET_NAME_PARTS):
        return REDACTED
    return _sanitize_value(value, depth)


def sanitize(values: Mapping[str, Any]) -> dict[str, Any]:
    """Return a copy of values safe to write to a log line.

    Redacts on key name, on value shape, and recursively through nested mappings. Long
    values are truncated with a marker naming the original length, so a truncated log line
    is never mistaken for a whole value.
    """
    return {key: _sanitize_entry(key, value, 0) for key, value in values.items()}


def fields(values: Mapping[str, Any]) -> str:
    """Render sanitized values as key=value pairs for inclusion in a log message.

    Formatting only. The caller passes the result into its own log() call, so the calling
    frame stays the one pylogger attributes the line to.
    """
    return " ".join(f"{key}={value}" for key, value in sanitize(values).items())
