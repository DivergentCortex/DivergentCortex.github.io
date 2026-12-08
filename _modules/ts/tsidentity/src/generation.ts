/**
 * Exact launch-generation checks shared by enrollment, binding and inspection.
 *
 * Counterpart of py/pyidentity/generation.py for the two checks a managed host binding needs. A
 * generation is one reservation row and its internal lease token. The checks run on the caller's
 * connection, so they join whatever transaction the caller holds.
 */
import { realPathIfPresent } from "../../tspaths/dist/index.js";
import type { HostConnection, Row } from "./types.js";

/** A reservation cannot enroll without changing its generation. */
export class ActivationRefused extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/**
 * Canonical project_path: real path with no trailing slash.
 *
 * Empty stays empty and the literal "desktop" is returned unchanged; a bare "/" canonicalizes to "".
 */
export function canonicalProjectPath(projectPath: string): string {
  if (!projectPath || projectPath === "desktop") return projectPath || "";
  return realPathIfPresent(projectPath).replace(/\/+$/, "");
}

/**
 * Lock and return the exact reservation generation, or refuse.
 *
 * The row is locked FOR UPDATE on the caller's connection. A missing row or a different project
 * refuses generation_mismatch; a closed or abandoned row refuses inactive_generation; an expired
 * pending lease refuses expired_generation.
 */
export async function lockGeneration(
  conn: HostConnection,
  agentId: string,
  leaseToken: string,
  projectPath: string,
): Promise<Row> {
  const selected = await conn.query(
    `SELECT reservation_id, agent_id, project_path, state,
                  (lease_expires_at IS NULL OR lease_expires_at > clock_timestamp()) AS unexpired
           FROM agent_instance_reservations
           WHERE agent_id = $1 AND lease_token = $2 FOR UPDATE`,
    [agentId, leaseToken],
  );
  const row = selected.rows[0];
  if (!row || row["project_path"] !== projectPath) throw new ActivationRefused("generation_mismatch");
  if (row["state"] !== "pending" && row["state"] !== "live") throw new ActivationRefused("inactive_generation");
  if (row["state"] === "pending" && !row["unexpired"]) throw new ActivationRefused("expired_generation");
  return { ...row, reservation_id: Number(row["reservation_id"]) };
}
