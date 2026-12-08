/**
 * transaction.ts - one transaction on one leased connection.
 *
 * The connection a caller's work sees wraps the driver client: every driver failure becomes a
 * DatabaseError carrying the SQLSTATE and nothing else, so no host, address or row value rides
 * out on an error. The original error of the caller's own work is rethrown untouched after the
 * rollback, and a failed ROLLBACK is logged by class and discards the connection without ever
 * replacing that original error.
 */
import type { Client } from "pg";
import type { Lease } from "./pool.js";
import type { Connection, QueryResult } from "./types.js";
/** The sanitizing wrapper over one driver client; the only Connection implementation. */
export declare class ClientConnection implements Connection {
    #private;
    constructor(client: Client);
    query(text: string, values?: readonly unknown[]): Promise<QueryResult>;
}
/**
 * Run `work` in BEGIN ... COMMIT on the lease's connection and release the lease. `context` is the
 * calling host's secret name and role, for the failure records.
 */
export declare function runInTransaction<T>(lease: Lease, context: string, work: (conn: Connection) => Promise<T>, register: (conn: Connection, run: () => Promise<T>) => Promise<T>): Promise<T>;
