/** Explicit application failures; raw detail belongs outside the public error. */
import { ERROR_DEFINITIONS, ErrorCode, isErrorCode } from "./codes.js";
export class CortexError extends Error {
    static defaultCode = ErrorCode.INTERNAL_ERROR;
    /** The registry code this instance classifies as; a value outside the registry fails closed. */
    _code;
    constructor(code) {
        const chosen = code ?? new.target.defaultCode;
        if (!isErrorCode(chosen))
            throw new RangeError("Unknown error code.");
        super(ERROR_DEFINITIONS[chosen].message);
        this.name = new.target.name;
        this._code = chosen;
    }
}
export class InvalidParameterError extends CortexError {
    static defaultCode = ErrorCode.INVALID_PARAMETER;
}
export class AuthenticationError extends CortexError {
    static defaultCode = ErrorCode.UNAUTHENTICATED;
}
export class PermissionDeniedError extends CortexError {
    static defaultCode = ErrorCode.FORBIDDEN;
}
export class NotFoundError extends CortexError {
    static defaultCode = ErrorCode.NOT_FOUND;
}
export class ConflictError extends CortexError {
    static defaultCode = ErrorCode.CONFLICT;
}
export class DependencyUnavailableError extends CortexError {
    static defaultCode = ErrorCode.DEPENDENCY_UNAVAILABLE;
}
export class OperationTimeoutError extends CortexError {
    static defaultCode = ErrorCode.TIMEOUT;
}
export class ResourceExhaustedError extends CortexError {
    static defaultCode = ErrorCode.RESOURCE_EXHAUSTED;
}
