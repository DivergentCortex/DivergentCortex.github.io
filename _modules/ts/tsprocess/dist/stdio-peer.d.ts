import type { ProcessIdentity } from "./identity.js";
/** The client owning both peer endpoints and the verified path to it. */
export interface StdioClient {
    readonly host: ProcessIdentity;
    readonly chain: readonly ProcessIdentity[];
}
export interface InspectStdioClientOptions {
    readonly parentTransport?: boolean;
    readonly maxDepth?: number;
}
/**
 * Find the actual local stdio client through pipes or Unix socket pairs.
 *
 * The invoking process must inherit MCP stdio. A controlled helper may select
 * its actual OS parent's transport with parentTransport=true (PowerShell may
 * interpose pipes on a native child's streams). Both opposite endpoints must be
 * owned by one ancestor in this OS account. Wrappers sharing the server's ends
 * are skipped. Unsupported, incomplete or changed evidence fails closed.
 * No PID, provider, executable name, agent name or token is accepted as proof.
 * Port of pyprocess inspect_stdio_client. Async because the Unix socket diagnostics
 * run through tsprocess execFileWithInput, which resolves on a Promise.
 */
export declare function inspectStdioClient(options?: InspectStdioClientOptions): Promise<StdioClient>;
