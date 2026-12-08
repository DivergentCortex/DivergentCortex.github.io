import type { ProcessIdentity } from "../../tsprocess/dist/index.js";
import type { HostConnection } from "./types.js";
/**
 * Bind an OS-verified launch host under the exact internal lease, on `conn`; resolves binding_id.
 *
 * The bind joins the caller's transaction by taking its connection; it opens no nested atomicWrite.
 * A repeat bind of the same host and generation returns the existing binding_id.
 */
export declare function bindManagedHostOnConnection(conn: HostConnection, host: ProcessIdentity, agentId: string, leaseToken: string, projectPath: string): Promise<number>;
