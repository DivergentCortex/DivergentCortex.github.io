"""Canonical error handling, independent of logging configuration."""
from .classification import classify_error
from .codes import ERROR_DEFINITIONS, ErrorCode, ErrorDefinition
from .exceptions import (
    AuthenticationError,
    ConflictError,
    CortexError,
    DependencyUnavailableError,
    InvalidParameterError,
    NotFoundError,
    OperationTimeoutError,
    PermissionDeniedError,
    ResourceExhaustedError,
)
from .report import (
    ErrorFrame,
    ErrorReport,
    PublicError,
    PublicErrorEnvelope,
    public_error,
    to_report,
)

__all__ = [
    "ERROR_DEFINITIONS", "AuthenticationError", "ConflictError", "CortexError",
    "DependencyUnavailableError", "ErrorCode", "ErrorDefinition", "ErrorFrame",
    "ErrorReport", "InvalidParameterError", "NotFoundError", "OperationTimeoutError",
    "PermissionDeniedError", "PublicError", "PublicErrorEnvelope",
    "ResourceExhaustedError", "classify_error", "public_error", "to_report",
]
