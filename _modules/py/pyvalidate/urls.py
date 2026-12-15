"""Network URL contracts."""
from __future__ import annotations

from urllib.parse import urlsplit

from .checks import normalize_string

_HTTP_SCHEMES = frozenset({"http", "https"})


def http_url(value: object) -> str:
    """Return the trimmed URL when it is an absolute http or https URL with a host, else refuse it.

    Any other scheme (javascript:, data:, file:, ftp:), a scheme-relative or relative reference, a missing
    host, a malformed authority and a control character are refused. The refusal never echoes the value.
    This is a scheme and shape check for values that will be stored or rendered as a link; it does not
    fetch, resolve or authorize the address.
    """
    text = normalize_string(value)
    try:
        parts = urlsplit(text)
        host = parts.hostname
    except ValueError:
        raise ValueError("URL is malformed.") from None
    if parts.scheme.lower() not in _HTTP_SCHEMES or not parts.netloc or not host:
        raise ValueError("URL must be an absolute http or https URL with a host.")
    return text
