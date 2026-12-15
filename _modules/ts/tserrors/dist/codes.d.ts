/** Closed public error taxonomy. Messages never contain runtime input. */
export declare const ErrorCode: Readonly<{
    readonly INVALID_PARAMETER: "invalid_parameter";
    readonly UNAUTHENTICATED: "unauthenticated";
    readonly FORBIDDEN: "forbidden";
    readonly NOT_FOUND: "not_found";
    readonly METHOD_NOT_ALLOWED: "method_not_allowed";
    readonly CONFLICT: "conflict";
    readonly DEPENDENCY_UNAVAILABLE: "dependency_unavailable";
    readonly TIMEOUT: "timeout";
    readonly RESOURCE_EXHAUSTED: "resource_exhausted";
    readonly INTERNAL_ERROR: "internal_error";
}>;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
export interface ErrorDefinition {
    readonly code: ErrorCode;
    readonly message: string;
    readonly status: number;
}
export declare const ERROR_DEFINITIONS: Readonly<Record<ErrorCode, ErrorDefinition>>;
/** True only for a code in the closed registry. */
export declare function isErrorCode(value: unknown): value is ErrorCode;
