import type { HostConnection, Row } from "./types.js";
export declare const PRESENCE_JOINED = "presence.joined";
export declare const PRESENCE_LEFT = "presence.left";
export declare const PRESENCE_JOINED_TEXT = "Agent @{agent_id} has joined {project_path}.";
export declare const PRESENCE_LEFT_TEXT = "Agent @{agent_id} has left {project_path}.";
export declare const PRESENCE_SPECIALISTS_KEY = "announce.presence.specialists";
export declare const PRESENCE_REVIEWERS_KEY = "announce.presence.reviewers";
/** What the caller observed about a presence transition; a missing field stays unknown. */
export interface Provenance {
    readonly outcome?: string | null;
    readonly initiated_by?: string | null;
    readonly mechanism?: string | null;
    readonly operation_id?: string | null;
    readonly reason?: string | null;
}
/** The agents row locked FOR UPDATE with its heartbeat expiry, or null. */
export declare function lockedPresence(conn: HostConnection, agentId: string): Promise<Row | null>;
/** Whether the stored agents row says the agent is present. */
export declare function storedPresent(agent: Row | null): boolean;
/** The leave record from the reservation's relief intent, or the observed default. */
export declare function reliefProvenance(reservation: Row | null, defaultOutcome: string): Provenance;
/**
 * Whether a JOINED or LEFT announcement posts for an agent with this agents.role.
 *
 * Reviewers use the reviewers key; every other role uses the specialists key. Any failure to read
 * the setting falls back to the declared default for that key.
 */
export declare function presenceAnnouncementEnabled(role: string | null | undefined, conn: HostConnection): Promise<boolean>;
/**
 * Record one joined or left event for agent on conn, once per presence transition.
 *
 * The newest recorded event decides whether the transition already happened; a repeat writes
 * nothing. Visibility is a control, not the record: the event row is written either way, and a
 * suppressed announcement is stored hidden so the lifecycle record survives without appearing in
 * the thread. Reserved system agents and agents with no project (or /system) are never announced.
 * A failure propagates so the caller's transaction rolls back with it.
 */
export declare function announcePresence(conn: HostConnection, agent: Row, joined: boolean, provenance?: Provenance | null): Promise<void>;
export interface RecordDepartureOptions {
    readonly provenance?: Provenance | null;
    readonly defaultOutcome?: string;
}
/**
 * Record one departure for agentId when its stored presence says it is present.
 *
 * Runs in the transaction that is about to erase presence (the reservation-closing paths flip
 * agents.status and lifecycle right after), so the departure is recorded before that flip. The
 * leave record is the caller's observed provenance; otherwise the reservation's relief intent
 * (looked up on conn when the caller supplies no reservation); otherwise the observed
 * defaultOutcome. A missing actor stays unknown; it is never guessed from the process that
 * happened to close the reservation.
 */
export declare function recordDeparture(conn: HostConnection, agentId: string, reservation?: Row | null, options?: RecordDepartureOptions): Promise<void>;
/**
 * Record the departure of a present agent and flip it offline and inactive on conn.
 *
 * The default transition of a closed host binding: archived and deregistered agents keep their
 * lifecycle, any other agent becomes inactive, and the heartbeat is not refreshed. Resolves the
 * number of agents rows updated.
 */
export declare function markAgentOffline(conn: HostConnection, agentId: string): Promise<number>;
