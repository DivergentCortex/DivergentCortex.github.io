import type { PostgresSettings } from "./settings.js";
import type { AtomicWrite, Connection, ConnectFn } from "./types.js";
export declare class IdentityHost {
    #private;
    readonly secretName: string;
    constructor(secretName: string, settings: PostgresSettings);
    /**
     * Run `work` in one transaction tsidentity controls: a clean resolve commits, a throw rolls back.
     * A nested call in the same async context joins the open transaction instead of leasing another
     * connection; the outermost block alone commits or rolls back.
     */
    readonly atomicWrite: AtomicWrite;
    /** The connection of this host's transaction open in the calling async context, or undefined. */
    currentConnection(): Connection | undefined;
    /**
     * One direct autocommit connection for a tsidentity LISTEN listener. The listener owns it for
     * the connection's lifetime and closes it; a repeated end() is safe.
     */
    readonly connect: ConnectFn;
    /** Same function as connect: the name pypostgres gives it (connect_fn). */
    readonly connectFn: ConnectFn;
    /** Close the identity pool; safe to call once at service shutdown. */
    close(): Promise<void>;
}
