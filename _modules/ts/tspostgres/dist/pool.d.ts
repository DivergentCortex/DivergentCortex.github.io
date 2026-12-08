/**
 * pool.ts - a bounded connection pool over node-postgres clients.
 *
 * psycopg_pool, which py/pypostgres uses, has no Node twin: node-postgres' own Pool builds its
 * clients from a static config, but a connection here must resolve its credential by name at the
 * moment it is created (the pool retains a name, never a DSN). This pool is therefore a small
 * composition over a create function, with the same contract as psycopg_pool's:
 *
 *   - connections are created on demand, up to poolMax exist at once, and poolMin is the floor the idle reaper keeps;
 *   - a lease waits at most poolTimeoutSeconds, then fails (PoolTimeout);
 *   - an idle connection above poolMin is closed after poolMaxIdleSeconds;
 *   - a connection that errors or ends is discarded, never handed out again;
 *   - close() ends every connection within a bound and rejects every waiter.
 *
 * Failures here are internal signals (PoolTimeout, PoolClosed); the hosts translate them to the
 * public DatabaseError classes. The pool never logs: the hosts log with the secret name.
 */
import type { Client } from "pg";
export declare class PoolTimeout extends Error {
    constructor();
}
export declare class PoolClosed extends Error {
    constructor();
}
export interface PoolOptions {
    readonly min: number;
    readonly max: number;
    readonly timeoutMs: number;
    readonly maxIdleMs: number;
    /** Open one connected client; throws a public DatabaseError on failure. */
    readonly create: () => Promise<Client>;
}
export interface Lease {
    readonly client: Client;
    /** Return the connection. discard=true closes it instead (after a failed transaction). */
    release(discard?: boolean): void;
}
export declare class ClientPool {
    #private;
    /** Opens nothing: connections are created on lease, and poolMin is the floor the idle reaper keeps. */
    constructor(options: PoolOptions);
    get size(): number;
    /** A connection, waiting at most timeoutMs for one to free up. */
    lease(): Promise<Lease>;
    /** Close every connection within timeoutMs. Waiters are rejected; leased connections are given the bound to return. */
    close(timeoutMs: number): Promise<void>;
}
