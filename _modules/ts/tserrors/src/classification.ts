/** Classification without importing a logger, framework or credential backend. */
import { ERROR_DEFINITIONS, ErrorCode, ErrorDefinition, isErrorCode } from "./codes.js";
import { CortexError } from "./exceptions.js";

/**
 * A domain family marks its own error class with its registry code under this symbol, so it is
 * recognized by identity without this family importing it. A subclass mark overrides its parent's.
 * A class that merely shares a name is not recognized.
 */
export const DOMAIN_CODE: unique symbol = Symbol.for("divergentcortex.errorCode");

// System error codes of the runtime, the counterparts of Python's TimeoutError, PermissionError,
// FileNotFoundError, ConnectionError and sqlite3.Error.
const SYSTEM_CODES: ReadonlyMap<string, ErrorCode> = new Map<string, ErrorCode>([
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

function isDomException(error: Error, name: string): boolean {
  return Object.prototype.toString.call(error) === "[object DOMException]" && error.name === name;
}

/** Return fixed public metadata; never format the supplied error. */
export function classifyError(error: unknown): ErrorDefinition {
  if (!(error instanceof Error)) {
    throw new TypeError("Classify an Error, not a thrown value or a cancellation.");
  }
  const code = (error as { code?: unknown }).code;
  // A cancellation is control flow, as Python's CancelledError is.
  if (code === "ABORT_ERR" || isDomException(error, "AbortError")) {
    throw new TypeError("Classify an Error, not a thrown value or a cancellation.");
  }
  if (error instanceof CortexError) {
    return ERROR_DEFINITIONS[isErrorCode(error._code) ? error._code : ErrorCode.INTERNAL_ERROR];
  }
  const marked = (error.constructor as { [DOMAIN_CODE]?: unknown } | undefined)?.[DOMAIN_CODE];
  if (isErrorCode(marked)) return ERROR_DEFINITIONS[marked];
  if (isDomException(error, "TimeoutError")) return ERROR_DEFINITIONS[ErrorCode.TIMEOUT];
  const system = typeof code === "string" ? SYSTEM_CODES.get(code) : undefined;
  return ERROR_DEFINITIONS[system ?? ErrorCode.INTERNAL_ERROR];
}
