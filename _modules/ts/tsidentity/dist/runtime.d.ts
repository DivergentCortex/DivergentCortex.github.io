import type { IdentityHost, PostgresSettings } from "../../tspostgres/dist/index.js";
import type { AtomicWrite, ConnectFn } from "./types.js";
/** Every target this module declares. A host opens them into its identity log once (openIdentityLogs). */
export declare const IDENTITY_LOG_TARGETS: readonly string[];
export interface InitIdentityOptions {
    /**
     * An explicit transaction wrapper, used instead of the identity host's. A host that supplies its
     * own database connection passes it here; a service that names a stored credential passes none.
     */
    readonly atomicWrite?: AtomicWrite | null;
    /** An explicit listener connection factory, used instead of the identity host's. */
    readonly connectFn?: ConnectFn | null;
    /** The release this process loaded at startup. Each attachment records it. */
    readonly releaseVersion?: string | null;
    /** The heartbeat age in seconds past which a stored presence counts as expired. */
    readonly activeTtlSeconds?: number | null;
    /** System agent ids the host owns, mapped to their display names; the presence record never announces them. */
    readonly reservedAgents?: Readonly<Record<string, string>>;
    /** Environment variables whose presence marks a test run and suppresses the presence notification, read per call. */
    readonly notifySuppressVariables?: Iterable<string>;
    /** Pool settings applied when the identity host is first created (see tspostgres HostOptions). */
    readonly settings?: Partial<PostgresSettings>;
}
/** An operation needed the host configuration before initIdentity() ran. */
export declare class IdentityNotInitialized extends Error {
    constructor(message?: string);
}
/**
 * Configure this process's identity host. Opens no connection. A second call replaces the
 * configuration.
 *
 * secretName: the tssecrets name of the identity database credential. A service names it here and
 * passes no database anywhere else. A host that brings its own connection passes null (or the
 * options alone) with an explicit atomicWrite and connectFn.
 */
export declare function initIdentity(secretName?: string | InitIdentityOptions | null, options?: InitIdentityOptions): void;
/** Forget the configuration; the shared identity host is closed by tspostgres closeHosts(). */
export declare function closeIdentity(): void;
/**
 * Open this module's targets into the identity log named logName (for example "axon.identity"); a
 * declared target never opened drops its records. Presence and reclamation records go to their own
 * files, "<logName>.presence" and "<logName>.reclamation"; every other target writes to logName.
 *
 * start is the host's own file (a path, or the file: URL of import.meta.url), whose project supplies
 * the logs folder: the project root's one logs/ folder, or logsDirectory when the host names it
 * from its project_paths. includeBinding is false when the host opens ident.binding itself.
 */
export declare function openIdentityLogs(logName: string, options: {
    readonly start: string;
    readonly logsDirectory?: string | null;
    readonly includeBinding?: boolean;
}): void;
export declare function isInitialized(): boolean;
/**
 * The configured identity host (tspostgres IdentityHost), taken on use; the same host per stored
 * name until closeHosts().
 */
export declare function identityDatabase(): IdentityHost;
/**
 * The transaction wrapper operations use when the caller supplies neither: the one given to
 * initIdentity, else the named identity host's; null when neither is configured.
 */
export declare function configuredAtomicWrite(): AtomicWrite | null;
/**
 * The listener connection factory: the one given to initIdentity, else the named identity host's;
 * null when neither is configured.
 */
export declare function configuredConnectFn(): ConnectFn | null;
/** The release this process loaded at startup; null when the service named none. */
export declare function releaseVersion(): string | null;
/** The heartbeat expiry in seconds: the caller's value, else the one configured with initIdentity. */
export declare function activeTtlSeconds(value?: number | null): number;
/** Reserved system agents (id to display name); empty when not initialized. */
export declare function reservedAgents(): Readonly<Record<string, string>>;
/** Host-configured environment variables that mark a test run; empty when not initialized. */
export declare function notifySuppressVariables(): readonly string[];
