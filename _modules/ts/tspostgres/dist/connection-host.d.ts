import type { PostgresSettings } from "./settings.js";
import type { AtomicWrite, Connection, ConnectFn } from "./types.js";
export declare class ConnectionHost {
    #private;
    readonly secretName: string;
    constructor(secretName: string, settings: PostgresSettings);
    /**
     * Yield the open atomicWrite connection to `work`, or lease a new transactional one that commits
     * when `work` resolves and rolls back when it throws.
     */
    connection<T>(work: (conn: Connection) => Promise<T>): Promise<T>;
    /**
     * One connection that nested connection() and atomicWrite() calls in this async context share;
     * the outermost block alone commits or rolls back, so callers inside it must not commit.
     */
    readonly atomicWrite: AtomicWrite;
    /** The atomicWrite connection open in the calling async context, or undefined. */
    currentConnection(): Connection | undefined;
    /** One direct autocommit connection, never pooled, for LISTEN or session-level work. The caller closes it. */
    readonly connect: ConnectFn;
    /** Same function as connect: the name pypostgres gives it (connect_fn). */
    readonly connectFn: ConnectFn;
    /** Close the pool; safe to call once at service shutdown. */
    close(): Promise<void>;
}
