"use strict";

// Explicit application failures; raw detail belongs outside the public error.
const { ErrorCode, ERROR_DEFINITIONS, isErrorCode } = require("./codes");

class CortexError extends Error {
  static defaultCode = ErrorCode.INTERNAL_ERROR;

  // _code is the registry code this instance classifies as; a value outside the registry fails closed.
  constructor(code) {
    const chosen = code ?? new.target.defaultCode;
    if (!isErrorCode(chosen)) throw new RangeError("Unknown error code.");
    super(ERROR_DEFINITIONS[chosen].message);
    this.name = new.target.name;
    this._code = chosen;
  }
}

class InvalidParameterError extends CortexError {
  static defaultCode = ErrorCode.INVALID_PARAMETER;
}

class AuthenticationError extends CortexError {
  static defaultCode = ErrorCode.UNAUTHENTICATED;
}

class PermissionDeniedError extends CortexError {
  static defaultCode = ErrorCode.FORBIDDEN;
}

class NotFoundError extends CortexError {
  static defaultCode = ErrorCode.NOT_FOUND;
}

class ConflictError extends CortexError {
  static defaultCode = ErrorCode.CONFLICT;
}

class DependencyUnavailableError extends CortexError {
  static defaultCode = ErrorCode.DEPENDENCY_UNAVAILABLE;
}

class OperationTimeoutError extends CortexError {
  static defaultCode = ErrorCode.TIMEOUT;
}

class ResourceExhaustedError extends CortexError {
  static defaultCode = ErrorCode.RESOURCE_EXHAUSTED;
}

module.exports = {
  CortexError,
  InvalidParameterError,
  AuthenticationError,
  PermissionDeniedError,
  NotFoundError,
  ConflictError,
  DependencyUnavailableError,
  OperationTimeoutError,
  ResourceExhaustedError,
};
