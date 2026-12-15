"""Closed public error taxonomy. Messages never contain runtime input."""
from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from enum import Enum
from types import MappingProxyType


class ErrorCode(str, Enum):
    INVALID_PARAMETER = "invalid_parameter"
    UNAUTHENTICATED = "unauthenticated"
    FORBIDDEN = "forbidden"
    NOT_FOUND = "not_found"
    METHOD_NOT_ALLOWED = "method_not_allowed"
    CONFLICT = "conflict"
    DEPENDENCY_UNAVAILABLE = "dependency_unavailable"
    TIMEOUT = "timeout"
    RESOURCE_EXHAUSTED = "resource_exhausted"
    INTERNAL_ERROR = "internal_error"


@dataclass(frozen=True)
class ErrorDefinition:
    code: ErrorCode
    message: str
    status: int


ERROR_DEFINITIONS: Mapping[ErrorCode, ErrorDefinition] = MappingProxyType({
    ErrorCode.INVALID_PARAMETER: ErrorDefinition(ErrorCode.INVALID_PARAMETER, "Check parameter types and bounds.", 422),
    ErrorCode.UNAUTHENTICATED: ErrorDefinition(ErrorCode.UNAUTHENTICATED, "Authentication required; sign in and retry.", 401),
    ErrorCode.FORBIDDEN: ErrorDefinition(ErrorCode.FORBIDDEN, "Access denied; check your permissions.", 403),
    ErrorCode.NOT_FOUND: ErrorDefinition(ErrorCode.NOT_FOUND, "Resource not found; check the requested identifier.", 404),
    ErrorCode.METHOD_NOT_ALLOWED: ErrorDefinition(ErrorCode.METHOD_NOT_ALLOWED, "Method not allowed; check the operation contract.", 405),
    ErrorCode.CONFLICT: ErrorDefinition(ErrorCode.CONFLICT, "Operation conflicts with current state; refresh and retry.", 409),
    ErrorCode.DEPENDENCY_UNAVAILABLE: ErrorDefinition(ErrorCode.DEPENDENCY_UNAVAILABLE, "Dependency unavailable; retry or check the service log.", 503),
    ErrorCode.TIMEOUT: ErrorDefinition(ErrorCode.TIMEOUT, "Operation timed out; retry or check the service log.", 504),
    ErrorCode.RESOURCE_EXHAUSTED: ErrorDefinition(ErrorCode.RESOURCE_EXHAUSTED, "Resource limit reached; reduce the request or check the service log.", 503),
    ErrorCode.INTERNAL_ERROR: ErrorDefinition(ErrorCode.INTERNAL_ERROR, "Operation failed; check the service log.", 500),
})
