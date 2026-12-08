import { ConnectionHost } from "./connection-host.js";
import { IdentityHost } from "./identity-host.js";
import type { PostgresSettings } from "./settings.js";
import type { Connection, ListenerClient } from "./types.js";
export interface HostOptions {
    /** Applied when the host is first created; later calls return that same host. */
    readonly settings?: Partial<PostgresSettings>;
}
/** The process's general connection host for one stored name, created on first use. */
export declare function getConnectionHost(secretName: string, options?: HostOptions): ConnectionHost;
/** The process's identity host for one stored name, created on first use. */
export declare function getIdentityHost(secretName: string, options?: HostOptions): IdentityHost;
/**
 * Name the process's default connection: its stored credential and pool settings. Opens nothing.
 * A service calls it once at startup; afterwards any code in the process imports getConn,
 * atomicWrite or connect and calls them directly. Calling it again with the same name is a no-op;
 * a different name replaces the default.
 *
 * It writes no log record, as pypostgres init_connection does: a host calls it while its modules
 * load, before its own logging is opened. The host's first connection logs as usual.
 */
export declare function initConnection(secretName: string, options?: HostOptions): void;
/** The default connection's host, created on first use. */
export declare function defaultConnectionHost(): ConnectionHost;
/** One transactional connection from the default host: the open atomicWrite one, or a leased one. */
export declare function getConn<T>(work: (conn: Connection) => Promise<T>): Promise<T>;
/** One transaction on the default host; nested getConn and atomicWrite calls in this context share it. */
export declare function atomicWrite<T>(work: (conn: Connection) => Promise<T>): Promise<T>;
/** One direct autocommit connection from the default credential, never pooled, for LISTEN. */
export declare function connect(): Promise<ListenerClient>;
/**
 * Close and forget every shared host; the next get call creates a new one. Service shutdown calls
 * this once. Every host is closed even when one fails; the first failure is then thrown. The default
 * connection's name and settings are kept, so it reopens on next use.
 */
export declare function closeHosts(): Promise<void>;
