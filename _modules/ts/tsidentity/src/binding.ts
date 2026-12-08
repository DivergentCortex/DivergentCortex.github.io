/**
 * Managed-host binding: the verified launch host recorded under its reservation generation.
 *
 * Counterpart of py/pyidentity/binding.py _bind_managed_host, _store and _lock_host. Every database
 * operation runs on the caller's connection, so the bind joins the caller's transaction and opens
 * no nested one. The log target is ident.binding.
 */
import { inspectProcess, inspectProcessLink } from "../../tsprocess/dist/index.js";
import type { ProcessIdentity } from "../../tsprocess/dist/index.js";
import { log } from "../../tslogger/dist/index.js";
import { BindingRefused, errorType } from "./errors.js";
import { canonicalProjectPath, lockGeneration } from "./generation.js";
import { compareDigest, digest, numericRow, owned, unchanged } from "./resolver.js";
import type { HostConnection, Row } from "./types.js";

const LOG_TARGET = "ident.binding";

// SQL column to ProcessIdentity property, for the fields a recorded host must equal.
const HOST_FIELDS: ReadonlyArray<readonly [column: string, property: keyof ProcessIdentity]> = [
  ["boot_id", "bootId"],
  ["pid_namespace", "pidNamespace"],
  ["pid", "pid"],
  ["start_ticks", "startTicks"],
  ["ppid", "ppid"],
  ["real_uid", "realUid"],
  ["effective_uid", "effectiveUid"],
];

/** Serialize binding of one host instance. */
async function lockHost(conn: HostConnection, host: ProcessIdentity): Promise<void> {
  const key = `${host.bootId}:${host.pidNamespace}:${host.pid}:${host.startTicks}`;
  await conn.query("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", [key]);
}

/** Insert the verified host binding row. */
async function store(conn: HostConnection, reservation: Row, host: ProcessIdentity, origin: string): Promise<Row> {
  owned(host);
  unchanged(host);
  const parent = inspectProcessLink(host.ppid);
  owned(parent);
  const creator = inspectProcess(process.pid);
  const inserted = await conn.query(
    `INSERT INTO agent_process_bindings
           (reservation_id,generation_digest,boot_id,pid_namespace,pid,start_ticks,ppid,
            parent_start_ticks,real_uid,effective_uid,creator_pid,creator_start_ticks,origin)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [
      reservation["reservation_id"],
      digest(reservation["lease_token"] as string),
      host.bootId,
      host.pidNamespace,
      host.pid,
      host.startTicks,
      host.ppid,
      parent.startTicks,
      host.realUid,
      host.effectiveUid,
      creator.pid,
      creator.startTicks,
      origin,
    ],
  );
  const row = numericRow(inserted.rows[0]!);
  unchanged(host);
  unchanged(parent);
  return row;
}

/**
 * Bind an OS-verified launch host under the exact internal lease, on `conn`; resolves binding_id.
 *
 * The bind joins the caller's transaction by taking its connection; it opens no nested atomicWrite.
 * A repeat bind of the same host and generation returns the existing binding_id.
 */
export async function bindManagedHostOnConnection(
  conn: HostConnection,
  host: ProcessIdentity,
  agentId: string,
  leaseToken: string,
  projectPath: string,
): Promise<number> {
  owned(host);
  const canonicalPath = canonicalProjectPath(projectPath);
  log("Managed process association requested", "info", { target: LOG_TARGET });
  let row: Row;
  try {
    await conn.query("SET LOCAL lock_timeout = '10s'");
    await lockHost(conn, host);
    const generation = await lockGeneration(conn, agentId, leaseToken, canonicalPath);
    const selected = await conn.query(
      `SELECT * FROM agent_process_bindings
               WHERE reservation_id=$1 AND closed_at IS NULL FOR UPDATE`,
      [generation["reservation_id"]],
    );
    const existing = selected.rows[0] ? numericRow(selected.rows[0]) : null;
    if (existing) {
      const hostRecord = host as unknown as Record<string, unknown>;
      if (
        HOST_FIELDS.some(([column, property]) => existing[column] !== hostRecord[property])
        || !compareDigest(existing["generation_digest"] as string, digest(leaseToken))
      ) {
        throw new BindingRefused("generation_already_bound");
      }
      const parent = inspectProcessLink(host.ppid);
      owned(parent);
      if (parent.startTicks !== existing["parent_start_ticks"]) {
        throw new BindingRefused("parent_generation_mismatch");
      }
      unchanged(host);
      return existing["binding_id"] as number;
    }
    row = await store(conn, { ...generation, lease_token: leaseToken }, host, "managed");
  } catch (exc: unknown) {
    log(`Managed process association refused error_type=${errorType(exc)}`, "error", { target: LOG_TARGET });
    throw exc;
  }
  log(`Managed process association recorded binding_id=${row["binding_id"]}`, "info", { target: LOG_TARGET });
  return row["binding_id"] as number;
}
