"""Classification without importing a logger, framework or credential backend."""
from __future__ import annotations

import sys

from .codes import ERROR_DEFINITIONS, ErrorCode, ErrorDefinition
from .exceptions import CortexError

_DOMAIN_CODES = (
    ("pyprocess.process", "ProcessTimeout", ErrorCode.TIMEOUT),
    ("pyprocess.process", "ProcessOutputLimit", ErrorCode.RESOURCE_EXHAUSTED),
    ("pyprocess.process", "ProcessError", ErrorCode.DEPENDENCY_UNAVAILABLE),
    ("pysecrets.errors", "VaultError", ErrorCode.DEPENDENCY_UNAVAILABLE),
    ("sqlite3", "Error", ErrorCode.DEPENDENCY_UNAVAILABLE),
)
_STDLIB_CODES = (
    (TimeoutError, ErrorCode.TIMEOUT),
    (PermissionError, ErrorCode.FORBIDDEN),
    (FileNotFoundError, ErrorCode.NOT_FOUND),
    (ConnectionError, ErrorCode.DEPENDENCY_UNAVAILABLE),
)


def classify_error(error: Exception) -> ErrorDefinition:
    """Return fixed public metadata; never format the supplied exception."""
    if not isinstance(error, Exception):
        raise TypeError("Classify an Exception, not a control-flow BaseException.")
    if isinstance(error, CortexError):
        code = vars(error).get("_code")
        if type(code) is ErrorCode:
            return ERROR_DEFINITIONS[code]
        return ERROR_DEFINITIONS[ErrorCode.INTERNAL_ERROR]
    for module_name, class_name, code in _DOMAIN_CODES:
        module = sys.modules.get(module_name)
        error_type = getattr(module, class_name, None) if module is not None else None
        if isinstance(error_type, type) and isinstance(error, error_type):
            return ERROR_DEFINITIONS[code]
    for error_type, code in _STDLIB_CODES:
        if isinstance(error, error_type):
            return ERROR_DEFINITIONS[code]
    return ERROR_DEFINITIONS[ErrorCode.INTERNAL_ERROR]
