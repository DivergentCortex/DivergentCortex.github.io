import type { Provenance } from "./presence.js";
import type { HostOptions } from "./resolver.js";
import type { Row } from "./types.js";
/** The one SQL that takes an agent offline and inactive; archived and deregistered agents keep their lifecycle. */
export declare const OFFLINE_ONE_SQL = "UPDATE agents\n                   SET status = 'offline',\n                       lifecycle = CASE\n                           WHEN lifecycle IN ('archived', 'deregistered') THEN lifecycle\n                           ELSE 'inactive'\n                       END,\n                       last_seen_at = NOW()\n                   WHERE agent_id = $1";
/** Latest reservation for agentId; abandoned rows only when asked for. */
export declare function getAgentInstanceReservation(agentId: string, includeAbandoned?: boolean, options?: HostOptions): Promise<Row | null>;
export interface ReleaseAgentInstanceOptions extends HostOptions {
    readonly provenance?: Provenance | null;
    readonly defaultOutcome?: string;
}
/**
 * Transition a reservation from live or pending to closed on clean process exit.
 *
 * Resolves the closed reservation, or null when no live or pending row matched. The exact
 * generation is released when leaseToken is given.
 */
export declare function releaseAgentInstance(agentId: string, leaseToken?: string | null, options?: ReleaseAgentInstanceOptions): Promise<Row | null>;
