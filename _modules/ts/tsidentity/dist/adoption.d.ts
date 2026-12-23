import type { ProcessIdentity } from "../../tsprocess/dist/index.js";
import type { AtomicWrite, HostConnection, Row } from "./types.js";
export declare const PROVIDERS: readonly string[];
export declare const RETRY_WINDOW_SECONDS = 2;
export declare const RETRY_INTERVAL_SECONDS = 0.1;
export interface BootstrapParentHostOptions {
    /** Each attempt runs in its own transaction. Defaults to the one configured with initIdentity. */
    readonly atomicWrite?: AtomicWrite | null;
    /**
     * Whose stdio carries the MCP transport when no recorded host is found by parent links. True
     * reads this process's OS parent, for a server started through a launcher process that
     * interposes its own pipes. False reads this process's own stdio, for a server the client
     * started directly.
     */
    readonly parentTransport?: boolean;
    /** The name this process's attachment is recorded under. */
    readonly serviceName?: string;
    /** Require verified stdio transport evidence before resolving or attaching the recorded host. */
    readonly requireStdio?: boolean;
    /** Retain the internal lease token on the returned attachment row for connection admission. */
    readonly internalCredential?: boolean;
}
/**
 * Associate a verified tmux client with its existing managed reservation, on `conn`.
 *
 * Stdio attribution ends at the client, which can be below the pane shell. Inspect only the
 * process-tree path connecting that verified client to a live pane; unrelated ancestor namespaces
 * do not participate in identity. inventoryEnv is the complete environment of the tmux and ps
 * commands; only a test passes one.
 */
export declare function adoptManagedTmux(conn: HostConnection, chain: readonly ProcessIdentity[], inventoryEnv?: Readonly<Record<string, string>>): Promise<Row | null>;
/**
 * Attach this process to its launcher-recorded identity, or refuse.
 *
 * Takes atomicWrite, not a connection: each attempt is its own transaction and the transaction is
 * released before waiting, so the launcher's binding can commit. projectPath is accepted for call
 * compatibility and does not select identity. provider is validated but never identity evidence;
 * the success log names the provider from the recorded agent row.
 *
 * Resolution order per attempt: a recorded host in this process's parent chain, else the binding
 * recorded for a process in the stdio client's chain. No row within the retry window refuses
 * no_launcher_recorded_identity. A verification refusal is never retried.
 */
export declare function bootstrapParentHost(projectPath: string, provider?: string, options?: BootstrapParentHostOptions): Promise<Row>;
