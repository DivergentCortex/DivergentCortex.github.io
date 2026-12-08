import type { Lease } from "./pool.js";
import type { PostgresSettings } from "./settings.js";
import type { ListenerClient } from "./types.js";
export declare class PooledHost {
    #private;
    readonly secretName: string;
    readonly settings: PostgresSettings;
    constructor(secretName: string, settings: PostgresSettings, role: "pool" | "identity");
    /** Lease one pooled connection, or throw DatabaseConnectError. */
    lease(): Promise<Lease>;
    /** One direct autocommit connection, never pooled, for LISTEN. The caller closes it. */
    connectListener(): Promise<ListenerClient>;
    /** Close the pool; safe to call more than once. Bounded by the pool timeout. */
    close(): Promise<void>;
    get role(): "pool" | "identity";
}
