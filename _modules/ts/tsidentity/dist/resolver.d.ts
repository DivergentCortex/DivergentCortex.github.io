import type { ProcessIdentity, ProcessLink } from "../../tsprocess/dist/index.js";
import type { AtomicWrite, HostConnection, Row } from "./types.js";
type ProcessEvidence = ProcessIdentity | ProcessLink;
/** The connection arguments every database-touching function takes. */
export interface HostOptions {
    readonly conn?: HostConnection | null;
    readonly atomicWrite?: AtomicWrite | null;
}
export interface ResolveCurrentProcessOptions extends HostOptions {
    readonly internalCredential?: boolean;
    readonly parentTransport?: boolean;
}
export declare function numericRow(row: Row): Row;
export declare function compareDigest(a: string, b: string): boolean;
/**
 * Use the caller's connection, else its atomicWrite, else the one configured with initIdentity.
 * Counterpart: _use_conn_or_tx (a contextmanager there, a callback here).
 */
export declare function useConnOrTx<T>(conn: HostConnection | null | undefined, atomicWrite: AtomicWrite | null | undefined, work: (activeConn: HostConnection) => Promise<T>): Promise<T>;
/**
 * Compute sha256 hex digest of a token.
 */
export declare function digest(token: string): string;
/**
 * Push revocation to a live connection via PostgreSQL NOTIFY.
 *
 * agentId names the agent whose binding closed, for the log lines.
 */
export declare function notifyBindingClosed(conn: HostConnection, bindingId: number, agentId?: string | null): Promise<void>;
/**
 * Read-only: True when this exact binding has not been closed.
 */
export declare function bindingIsOpen(bindingId: number, options?: HostOptions): Promise<boolean>;
/**
 * Close and notify any still-open binding when its reservation closes.
 */
export declare function closeOpenBindingForReservation(reservationId: number, options?: HostOptions): Promise<void>;
/**
 * Verify process ownership matches current OS real and effective UIDs.
 */
export declare function owned(proc: ProcessEvidence): void;
/**
 * Recheck process identity to prevent race conditions during inspection.
 */
export declare function unchanged(proc: ProcessEvidence): void;
/**
 * Find and validate recorded binding matching process chain.
 */
export declare function find(conn: HostConnection, chain: readonly ProcessEvidence[]): Promise<Row | null>;
/**
 * Match actual parent PID links against already-recorded launch hosts.
 */
export declare function recordedParentBinding(conn: HostConnection, requester?: ProcessIdentity | null): Promise<Row | null>;
/**
 * Attach current process as an MCP client for the given service.
 */
export declare function attach(conn: HostConnection, row: Row, serviceName: string): Promise<Row>;
/**
 * Write the release this process loaded at startup onto its attachment row.
 *
 * The service names it once in initIdentity({ releaseVersion }). Attachment never fails for it: a
 * service that named none records nothing, and a database without the column
 * (migrations/20261113_mcp_process_release_version.sql not applied) logs the migration and leaves
 * the row as it is.
 */
export declare function recordReleaseVersion(conn: HostConnection, proc: ProcessIdentity, serviceName: string, agentId?: string | null): Promise<void>;
/**
 * Adopt the recorded Connexon host; other services retain stdio attribution.
 */
export declare function resolveCurrentProcess(serviceName?: string, options?: ResolveCurrentProcessOptions): Promise<Row>;
/**
 * Detach this actual MCP process; a live host retains its reservation.
 */
export declare function detachCurrentProcess(options?: HostOptions): Promise<void>;
export {};
