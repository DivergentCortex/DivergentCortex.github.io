"use strict";

// Closed public error taxonomy. Messages never contain runtime input.
const ErrorCode = Object.freeze({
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
});

const define = (code, message, status) => Object.freeze({ code, message, status });

const ERROR_DEFINITIONS = Object.freeze({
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

// True only for a code in the closed registry.
function isErrorCode(value) {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(ERROR_DEFINITIONS, value);
}

module.exports = { ErrorCode, ERROR_DEFINITIONS, isErrorCode };
