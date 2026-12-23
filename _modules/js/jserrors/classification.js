"use strict";

// Classification without loading a logger, framework or credential backend.
const { ErrorCode, ERROR_DEFINITIONS, isErrorCode } = require("./codes");
const { CortexError } = require("./exceptions");

// A domain family marks its own error class with its registry code under this symbol, so it is
// recognized by identity without this family requiring it. A subclass mark overrides its parent's.
// A class that merely shares a name is not recognized.
const DOMAIN_CODE = Symbol.for("divergentcortex.errorCode");

// System error codes of the runtime, the counterparts of Python's TimeoutError, PermissionError,
// FileNotFoundError, ConnectionError and sqlite3.Error.
const SYSTEM_CODES = new Map([
  ["ETIMEDOUT", ErrorCode.TIMEOUT],
  ["EACCES", ErrorCode.FORBIDDEN],
  ["EPERM", ErrorCode.FORBIDDEN],
  ["ENOENT", ErrorCode.NOT_FOUND],
  ["ECONNREFUSED", ErrorCode.DEPENDENCY_UNAVAILABLE],
  ["ECONNRESET", ErrorCode.DEPENDENCY_UNAVAILABLE],
  ["ECONNABORTED", ErrorCode.DEPENDENCY_UNAVAILABLE],
  ["EPIPE", ErrorCode.DEPENDENCY_UNAVAILABLE],
  ["ESHUTDOWN", ErrorCode.DEPENDENCY_UNAVAILABLE],
  ["ERR_SQLITE_ERROR", ErrorCode.DEPENDENCY_UNAVAILABLE],
]);

function isDomException(error, name) {
  return Object.prototype.toString.call(error) === "[object DOMException]" && error.name === name;
}

const refuse = () => new TypeError("Classify an Error, not a thrown value or a cancellation.");

// Return fixed public metadata; never format the supplied error.
function classifyError(error) {
  if (!(error instanceof Error)) throw refuse();
  const { code } = error;
  // A cancellation is control flow, as Python's CancelledError is.
  if (code === "ABORT_ERR" || isDomException(error, "AbortError")) throw refuse();
  if (error instanceof CortexError) {
    return ERROR_DEFINITIONS[isErrorCode(error._code) ? error._code : ErrorCode.INTERNAL_ERROR];
  }
  const marked = error.constructor?.[DOMAIN_CODE];
  if (isErrorCode(marked)) return ERROR_DEFINITIONS[marked];
  if (isDomException(error, "TimeoutError")) return ERROR_DEFINITIONS[ErrorCode.TIMEOUT];
  const system = typeof code === "string" ? SYSTEM_CODES.get(code) : undefined;
  return ERROR_DEFINITIONS[system ?? ErrorCode.INTERNAL_ERROR];
}

module.exports = { classifyError, DOMAIN_CODE };
