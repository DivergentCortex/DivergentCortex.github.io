/**
 * Reservation reads and the clean-exit release, on the caller's connection.
 *
 * Counterpart of py/pyidentity/reservations.py get_agent_instance_reservation and
 * release_agent_instance. The departure is recorded in the same transaction and before the agents
 * row is flipped offline and inactive, so the presence transition has exactly one event, and the
 * reservation's open binding closes on the same connection. The log target is ident.reservations.
 */
import { declareTarget, log } from "../../tslogger/dist/index.js";
import { recordDeparture } from "./presence.js";
import type { Provenance } from "./presence.js";
import { closeOpenBindingForReservation, numericRow, useConnOrTx } from "./resolver.js";
import type { HostOptions } from "./resolver.js";
import type { Row } from "./types.js";

declareTarget("ident.reservations");
const LOG_TARGET = "ident.reservations";

/** The one SQL that takes an agent offline and inactive; archived and deregistered agents keep their lifecycle. */
export const OFFLINE_ONE_SQL = `UPDATE agents
                   SET status = 'offline',
                       lifecycle = CASE
                           WHEN lifecycle IN ('archived', 'deregistered') THEN lifecycle
                           ELSE 'inactive'
                       END,
                       last_seen_at = NOW()
                   WHERE agent_id = $1`;

/** Latest reservation for agentId; abandoned rows only when asked for. */
export async function getAgentInstanceReservation(
  agentId: string,
  includeAbandoned = false,
  options: HostOptions = {},
): Promise<Row | null> {
  let query = "SELECT * FROM agent_instance_reservations WHERE agent_id=$1";
  if (!includeAbandoned) query += " AND state <> 'abandoned'";
  query += " ORDER BY reservation_id DESC LIMIT 1";
  return useConnOrTx(options.conn, options.atomicWrite, async (activeConn) => {
    const selected = await activeConn.query(query, [agentId]);
    return selected.rows[0] ? numericRow(selected.rows[0]) : null;
  });
}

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
export async function releaseAgentInstance(
  agentId: string,
  leaseToken: string | null = null,
  options: ReleaseAgentInstanceOptions = {},
): Promise<Row | null> {
  log(`closing reservation agent_id=${agentId}`, "info", { target: LOG_TARGET });
  return useConnOrTx(options.conn, options.atomicWrite, async (activeConn) => {
    const updated = leaseToken
      ? await activeConn.query(
        "UPDATE agent_instance_reservations SET state='closed', closed_at=NOW(), lease_expires_at=NULL "
        + "WHERE agent_id=$1 AND lease_token=$2 AND state IN ('live', 'pending') "
        + "RETURNING *",
        [agentId, leaseToken],
      )
      : await activeConn.query(
        "UPDATE agent_instance_reservations SET state='closed', closed_at=NOW(), lease_expires_at=NULL "
        + "WHERE agent_id=$1 AND state IN ('live', 'pending') "
        + "RETURNING *",
        [agentId],
      );
    const row = updated.rows[0] ? numericRow(updated.rows[0]) : null;
    if (row === null) {
      log(
        `release reservation matched no live or pending row agent_id=${agentId} `
        + `lease_token_supplied=${Boolean(leaseToken)}`,
        "warning",
        { target: LOG_TARGET },
      );
      return null;
    }
    log(
      `closed reservation agent_id=${agentId} reservation_id=${row["reservation_id"]} seat_key=${row["seat_key"]}`,
      "info",
      { target: LOG_TARGET },
    );
    await recordDeparture(activeConn, agentId, row, {
      provenance: options.provenance ?? null,
      defaultOutcome: options.defaultOutcome ?? "departed",
    });
    await activeConn.query(OFFLINE_ONE_SQL, [agentId]);
    // A closed reservation leaves no open binding. The binding closes on this same connection, so
    // reservation and binding commit or roll back together.
    await closeOpenBindingForReservation(row["reservation_id"] as number, { conn: activeConn });
    return row;
  });
}
