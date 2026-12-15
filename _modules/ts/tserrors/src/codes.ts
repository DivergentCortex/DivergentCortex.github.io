/** Closed public error taxonomy. Messages never contain runtime input. */
export const ErrorCode = Object.freeze({
  INVALID_PARAMETER: "invalid_parameter",
  UNAUTHENTICATED: "unauthenticated",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "not_found",
  METHOD_NOT_ALLOWED: "method_not_allowed",
  CONFLICT: "conflict",
  DEPENDENCY_UNAVAILABLE: "dependency_unavailable",
  TIMEOUT: "timeout",
  RESOURCE_EXHAUSTED: "resource_exhausted",
  INTERNAL_ERROR: "internal_error",
} as const);

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ErrorDefinition {
  readonly code: ErrorCode;
  readonly message: string;
  readonly status: number;
}

const define = (code: ErrorCode, message: string, status: number): ErrorDefinition =>
  Object.freeze({ code, message, status });

export const ERROR_DEFINITIONS: Readonly<Record<ErrorCode, ErrorDefinition>> = Object.freeze({
  invalid_parameter: define("invalid_parameter", "Check parameter types and bounds.", 422),
  unauthenticated: define("unauthenticated", "Authentication required; sign in and retry.", 401),
  forbidden: define("forbidden", "Access denied; check your permissions.", 403),
  not_found: define("not_found", "Resource not found; check the requested identifier.", 404),
  method_not_allowed: define("method_not_allowed", "Method not allowed; check the operation contract.", 405),
  conflict: define("conflict", "Operation conflicts with current state; refresh and retry.", 409),
  dependency_unavailable: define("dependency_unavailable", "Dependency unavailable; retry or check the service log.", 503),
  timeout: define("timeout", "Operation timed out; retry or check the service log.", 504),
  resource_exhausted: define("resource_exhausted", "Resource limit reached; reduce the request or check the service log.", 503),
  internal_error: define("internal_error", "Operation failed; check the service log.", 500),
});

/** True only for a code in the closed registry. */
export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(ERROR_DEFINITIONS, value);
}
