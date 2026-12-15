"""Explicit application failures; raw detail belongs outside the public error."""
from __future__ import annotations

from .codes import ERROR_DEFINITIONS, ErrorCode


class CortexError(Exception):
    code = ErrorCode.INTERNAL_ERROR

    def __init__(self, code: ErrorCode | None = None) -> None:
        self._code = ErrorCode(code if code is not None else type(self).code)
        super().__init__(ERROR_DEFINITIONS[self._code].message)


class InvalidParameterError(CortexError):
    code = ErrorCode.INVALID_PARAMETER


class AuthenticationError(CortexError):
    code = ErrorCode.UNAUTHENTICATED


class PermissionDeniedError(CortexError):
    code = ErrorCode.FORBIDDEN


class NotFoundError(CortexError):
    code = ErrorCode.NOT_FOUND


class ConflictError(CortexError):
    code = ErrorCode.CONFLICT


class DependencyUnavailableError(CortexError):
    code = ErrorCode.DEPENDENCY_UNAVAILABLE


class OperationTimeoutError(CortexError):
    code = ErrorCode.TIMEOUT


class ResourceExhaustedError(CortexError):
    code = ErrorCode.RESOURCE_EXHAUSTED
