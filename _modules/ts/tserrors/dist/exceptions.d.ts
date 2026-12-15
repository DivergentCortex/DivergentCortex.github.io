/** Explicit application failures; raw detail belongs outside the public error. */
import { ErrorCode } from "./codes.js";
export declare class CortexError extends Error {
    static readonly defaultCode: ErrorCode;
    /** The registry code this instance classifies as; a value outside the registry fails closed. */
    _code: ErrorCode;
    constructor(code?: ErrorCode | null);
}
export declare class InvalidParameterError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class AuthenticationError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class PermissionDeniedError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class NotFoundError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class ConflictError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class DependencyUnavailableError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class OperationTimeoutError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
export declare class ResourceExhaustedError extends CortexError {
    static readonly defaultCode: ErrorCode;
}
