/** Explicit application failures; raw detail belongs outside the public error. */
import { ERROR_DEFINITIONS, ErrorCode, isErrorCode } from "./codes.js";

export class CortexError extends Error {
  static readonly defaultCode: ErrorCode = ErrorCode.INTERNAL_ERROR;

  /** The registry code this instance classifies as; a value outside the registry fails closed. */
  _code: ErrorCode;

  constructor(code?: ErrorCode | null) {
    const chosen = code ?? (new.target as typeof CortexError).defaultCode;
    if (!isErrorCode(chosen)) throw new RangeError("Unknown error code.");
    super(ERROR_DEFINITIONS[chosen].message);
    this.name = new.target.name;
    this._code = chosen;
  }
}

export class InvalidParameterError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.INVALID_PARAMETER;
}

export class AuthenticationError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.UNAUTHENTICATED;
}

export class PermissionDeniedError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.FORBIDDEN;
}

export class NotFoundError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.NOT_FOUND;
}

export class ConflictError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.CONFLICT;
}

export class DependencyUnavailableError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.DEPENDENCY_UNAVAILABLE;
}

export class OperationTimeoutError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.TIMEOUT;
}

export class ResourceExhaustedError extends CortexError {
  static override readonly defaultCode: ErrorCode = ErrorCode.RESOURCE_EXHAUSTED;
}
