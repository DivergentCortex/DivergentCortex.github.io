/**
 * errors.ts - PostgreSQL domain failures, a port of py/pypostgres/errors.py.
 *
 * Every public failure carries a fixed message and, when the server gave one, the five-character
 * SQLSTATE. The driver's own message, detail, hint, where, table and column text, host name and
 * address never reach a public error: a driver message can carry a DSN fragment, a host or row
 * values. classifyError maps a driver failure before it crosses a public boundary.
 */
/** Fleet public error taxonomy names, the values pyerrors ErrorCode carries for these failures. */
export type DatabaseErrorCode = "INTERNAL" | "DEPENDENCY_UNAVAILABLE" | "TIMEOUT" | "FORBIDDEN" | "INVALID_PARAMETER" | "RESOURCE_EXHAUSTED";
/** Base PostgreSQL failure; raw driver details never become public messages. */
export declare class DatabaseError extends Error {
    readonly sqlstate: string | null;
    readonly code: DatabaseErrorCode;
    constructor(message?: string, code?: DatabaseErrorCode, sqlstate?: string | null);
}
/** Runtime settings or arguments are invalid. */
export declare class DatabaseConfigurationError extends DatabaseError {
    constructor(sqlstate?: string | null);
}
/** The database or its pool could not supply a connection. */
export declare class DatabaseConnectError extends DatabaseError {
    constructor(sqlstate?: string | null);
}
/**
 * An identity host's atomicWrite failed. The identity admission boundary catches it, records its
 * refusal and stops, so a database fault never escapes admission with a live LISTEN connection.
 */
export declare class IdentityHostError extends DatabaseError {
    constructor(sqlstate?: string | null);
}
export declare class ReadOnlyViolation extends DatabaseError {
    constructor(sqlstate?: string | null);
}
export declare class StatementTimeout extends DatabaseError {
    constructor(sqlstate?: string | null);
}
export declare class InvalidStatement extends DatabaseError {
    constructor(sqlstate?: string | null);
}
/** The five-character SQLSTATE of a driver failure, or null when it carries none. */
export declare function sqlstateOf(error: unknown): string | null;
/**
 * The safe native error code of a network failure (ECONNREFUSED, ETIMEDOUT, ...), or null.
 * It names a class of failure and carries no host, address or text.
 */
export declare function nativeCodeOf(error: unknown): string | null;
/** The class name of a caught value, the only thing about a driver failure a log line carries. */
export declare function errorType(error: unknown): string;
/** Map a driver failure before it crosses a public boundary. */
export declare function classifyError(error: unknown): DatabaseError;
