/**
 * errors.ts - PostgreSQL domain failures, a port of py/pypostgres/errors.py.
 *
 * Every public failure carries a fixed message and, when the server gave one, the five-character
 * SQLSTATE. The driver's own message, detail, hint, where, table and column text, host name and
 * address never reach a public error: a driver message can carry a DSN fragment, a host or row
 * values. classifyError maps a driver failure before it crosses a public boundary.
 */

/** Fleet public error taxonomy names, the values pyerrors ErrorCode carries for these failures. */
export type DatabaseErrorCode =
  | "INTERNAL" | "DEPENDENCY_UNAVAILABLE" | "TIMEOUT" | "FORBIDDEN" | "INVALID_PARAMETER" | "RESOURCE_EXHAUSTED";

// Five characters of digits and capitals, and never five letters alone: EPIPE, EBUSY and EINTR are
// Node system error codes of the same shape, and a server SQLSTATE always carries a digit.
const SQLSTATE = /^(?![A-Z]{5}$)[0-9A-Z]{5}$/;

/** Base PostgreSQL failure; raw driver details never become public messages. */
export class DatabaseError extends Error {
  readonly sqlstate: string | null;
  readonly code: DatabaseErrorCode;

  constructor(message = "A database operation failed.", code: DatabaseErrorCode = "INTERNAL", sqlstate: string | null = null) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.sqlstate = sqlstate;
  }
}

/** Runtime settings or arguments are invalid. */
export class DatabaseConfigurationError extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The database configuration is invalid.", "INVALID_PARAMETER", sqlstate);
  }
}

/** The database or its pool could not supply a connection. */
export class DatabaseConnectError extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The database is unavailable.", "DEPENDENCY_UNAVAILABLE", sqlstate);
  }
}

/**
 * An identity host's atomicWrite failed. The identity admission boundary catches it, records its
 * refusal and stops, so a database fault never escapes admission with a live LISTEN connection.
 */
export class IdentityHostError extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The identity database connection failed.", "DEPENDENCY_UNAVAILABLE", sqlstate);
  }
}

export class ReadOnlyViolation extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The database refused a write.", "FORBIDDEN", sqlstate);
  }
}

export class StatementTimeout extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The database statement timed out.", "TIMEOUT", sqlstate);
  }
}

export class InvalidStatement extends DatabaseError {
  constructor(sqlstate: string | null = null) {
    super("The database statement is invalid.", "INVALID_PARAMETER", sqlstate);
  }
}

/** The five-character SQLSTATE of a driver failure, or null when it carries none. */
export function sqlstateOf(error: unknown): string | null {
  if (typeof error !== "object" || error === null) return null;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && SQLSTATE.test(code) ? code : null;
}

/**
 * The safe native error code of a network failure (ECONNREFUSED, ETIMEDOUT, ...), or null.
 * It names a class of failure and carries no host, address or text.
 */
export function nativeCodeOf(error: unknown): string | null {
  if (typeof error !== "object" || error === null) return null;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && /^E[A-Z0-9_]{2,30}$/.test(code) ? code : null;
}

/** The class name of a caught value, the only thing about a driver failure a log line carries. */
export function errorType(error: unknown): string {
  return error instanceof Error ? error.constructor.name : typeof error;
}

/** Map a driver failure before it crosses a public boundary. */
export function classifyError(error: unknown): DatabaseError {
  if (error instanceof DatabaseError) return error;
  const state = sqlstateOf(error);
  if (state === "25006" || state === "42501") return new ReadOnlyViolation(state);
  if (state === "57014") return new StatementTimeout(state);
  if (state !== null && state.startsWith("08")) return new DatabaseConnectError(state);
  if (state === "42601" || state === "42P02") return new InvalidStatement(state);
  if (state === null && (nativeCodeOf(error) !== null
      || (error instanceof Error && /connection (terminated|closed|ended)|not queryable/i.test(error.message)))) {
    return new DatabaseConnectError();
  }
  return new DatabaseError("A database operation failed.", "INTERNAL", state);
}
