import type { ConnectionBindingState } from "./connection.js";
import type { AtomicWrite, ConnectFn } from "./types.js";
/**
 * Every variable through which a launcher or client environment can claim something about the
 * seat. A service removes them before it adopts its recorded binding (scrubEnvironment); nothing
 * reads them as identity. The same list as py/pyidentity/launcher_claim.py IDENTITY_CLAIM_VARIABLES.
 */
export declare const IDENTITY_CLAIM_VARIABLES: readonly string[];
export interface ServeRecordedHostOptions {
    /** The server's run function. It is awaited. */
    readonly serve: () => void | Promise<void>;
    /** Defaults to the one configured with initIdentity. */
    readonly atomicWrite?: AtomicWrite | null;
    /**
     * True when a launcher process sits between the client and this process, false when the client
     * started this process directly (see bootstrapParentHost).
     */
    readonly parentTransport?: boolean;
    /**
     * Variable names removed from this process's environment before adoption. A Synapse service
     * passes IDENTITY_CLAIM_VARIABLES, so no claim a launcher or client put there reaches the server
     * or its children.
     */
    readonly scrubEnvironment?: Iterable<string>;
    /** The name this process's attachment is recorded under. */
    readonly serviceName?: string;
    /**
     * Establish connection admission state and its revocation listener from the adopted binding
     * before serve runs. The verified attachment serves both host adoption and connection admission.
     */
    readonly admission?: RecordedHostAdmission;
}
/** Connection admission established from the adopted host before the server serves. */
export interface RecordedHostAdmission {
    readonly state: ConnectionBindingState;
    readonly connectFn?: ConnectFn | null;
    readonly readyTimeout?: number;
    readonly logTarget?: string;
}
/**
 * Adopt the recorded host, then run serve().
 *
 * Adoption refusals propagate before serve() runs, so no server starts without a recorded
 * identity. Resolves the adopted binding_id after serve() returns, once the binding is closed only
 * if its recorded host is actually dead: an MCP reconnect or disconnect cannot release a living
 * client.
 */
export declare function serveRecordedHost(projectPath: string, provider: string, options: ServeRecordedHostOptions): Promise<number>;
export interface RunRecordedServiceOptions {
    /** The server's own name; its process attachment is recorded under it. */
    readonly serviceName: string;
    readonly serve: () => void | Promise<void>;
    /** Names the entry point in the refusal record, for example "axon/server.ts:main". */
    readonly source: string;
    readonly atomicWrite?: AtomicWrite | null;
    readonly scrubEnvironment?: Iterable<string>;
    /** A server its client starts directly reads its own stdio, so this defaults to false. */
    readonly parentTransport?: boolean;
    /** Connection admission established from the adopted binding before serve runs. */
    readonly admission?: RecordedHostAdmission;
}
/**
 * Serve a directly started MCP server under its recorded identity; resolve an exit status.
 *
 * 0 after serve() returns. 1 when the identity was refused: the refusal is written to
 * ident.binding and to stderr (stdout stays the MCP transport) and serve() never ran. An error
 * thrown by serve() itself is the server's own failure and propagates unchanged. provider is a
 * log label and never identity evidence.
 */
export declare function runRecordedService(provider: string, options: RunRecordedServiceOptions): Promise<number>;
export interface RefusalReportOptions {
    readonly operation: string;
    readonly source: string;
    readonly project?: string | null;
    readonly provider?: string | null;
    readonly bindingId?: number | null;
}
/**
 * Describe a refused identity operation: [error class name, detail text].
 *
 * The detail names a category, the reason, this process and its real OS parent chain, and what was
 * expected. category is a coarse label from the error class alone: identity (no or stale binding or
 * reservation), unavailable_dependency (the credential store), transport (process evidence
 * unreadable), timeout, or unclassified. The reason is the error text only for the refusal classes
 * whose wording is fixed; anything else contributes its class name and nothing more.
 */
export declare function refusalReport(error: unknown, options: RefusalReportOptions): [kind: string, detail: string];
