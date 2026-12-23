/**
 * Synapse-owned exact-generation process association for MCP clients.
 *
 * Counterpart of py/pyidentity/resolver.py, with identical verification, refusals, attachment,
 * and notification behavior.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { declareTarget, log } from "../../tslogger/dist/index.js";
import {
  inspectProcess,
  inspectProcessLink,
  inspectStdioClient,
  isProcessIdentity,
  sameProcess,
} from "../../tsprocess/dist/index.js";
import type { ProcessIdentity, ProcessLink } from "../../tsprocess/dist/index.js";
import { BindingRefused, failureDetail, refusalWords, shown } from "./errors.js";
import { configuredAtomicWrite, releaseVersion } from "./runtime.js";
import type { AtomicWrite, HostConnection, Row } from "./types.js";

declareTarget("ident.binding");
const LOG_TARGET = "ident.binding";

type ProcessEvidence = ProcessIdentity | ProcessLink;

/** The connection arguments every database-touching function takes. */
export interface HostOptions {
  readonly conn?: HostConnection | null;
  readonly atomicWrite?: AtomicWrite | null;
}

export interface ResolveCurrentProcessOptions extends HostOptions {
  readonly internalCredential?: boolean;
  readonly parentTransport?: boolean;
}

// psycopg returns every integer column as an int. node-postgres returns BIGINT as a string, so each
// row the resolver reads passes through numericRow and carries numbers, as pyidentity's rows do.
// These are the integer columns of agent_process_bindings and agent_mcp_processes.
const INTEGER_COLUMNS = [
  "binding_id",
  "reservation_id",
  "pid",
  "start_ticks",
  "ppid",
  "real_uid",
  "effective_uid",
  "parent_start_ticks",
] as const;

export function numericRow(row: Row): Row {
  const converted: Row = { ...row };
  for (const column of INTEGER_COLUMNS) {
    const value = converted[column];
    if (value !== undefined && value !== null) converted[column] = Number(value);
  }
  return converted;
}

// hmac.compare_digest on two hex strings.
export function compareDigest(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Use the caller's connection, else its atomicWrite, else the one configured with initIdentity.
 * Counterpart: _use_conn_or_tx (a contextmanager there, a callback here).
 */
export async function useConnOrTx<T>(
  conn: HostConnection | null | undefined,
  atomicWrite: AtomicWrite | null | undefined,
  work: (activeConn: HostConnection) => Promise<T>,
): Promise<T> {
  if (conn !== null && conn !== undefined) return work(conn);
  const transaction = atomicWrite ?? configuredAtomicWrite();
  if (transaction !== null) return transaction(work);
  throw new Error("Host database connection or atomic_write context manager required");
}

/**
 * Compute sha256 hex digest of a token.
 */
export function digest(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * Push revocation to a live connection via PostgreSQL NOTIFY.
 *
 * agentId names the agent whose binding closed, for the log lines.
 */
export async function notifyBindingClosed(
  conn: HostConnection,
  bindingId: number,
  agentId: string | null = null,
): Promise<void> {
  log(
    `Revoking the agent's live connections (agent_id=${shown(agentId)}, binding_id=${bindingId})`,
    "info",
    { target: LOG_TARGET },
  );
  await conn.query("SELECT pg_notify('process_binding_events', $1)", [String(bindingId)]);
  log(
    `Revocation notice queued, delivered on commit (agent_id=${shown(agentId)}, binding_id=${bindingId})`,
    "success",
    { target: LOG_TARGET },
  );
}

/**
 * Read-only: True when this exact binding has not been closed.
 */
export async function bindingIsOpen(bindingId: number, options: HostOptions = {}): Promise<boolean> {
  const result = await useConnOrTx(options.conn, options.atomicWrite, (activeConn) => activeConn.query(
    "SELECT closed_at FROM agent_process_bindings WHERE binding_id=$1",
    [bindingId],
  ));
  const row = result.rows[0] ?? null;
  return row !== null && row["closed_at"] === null;
}

/**
 * Close and notify any still-open binding when its reservation closes.
 */
export async function closeOpenBindingForReservation(reservationId: number, options: HostOptions = {}): Promise<void> {
  let agentId: string | null = null;
  log(
    `Closing the binding of a closed reservation (reservation_id=${reservationId})`,
    "info",
    { target: LOG_TARGET },
  );
  let closedBindingId: unknown;
  try {
    closedBindingId = await useConnOrTx(options.conn, options.atomicWrite, async (activeConn) => {
      const selected = await activeConn.query(
        `SELECT binding_id FROM agent_process_bindings
                 WHERE reservation_id=$1 AND closed_at IS NULL FOR UPDATE`,
        [reservationId],
      );
      const row = selected.rows[0] ? numericRow(selected.rows[0]) : null;
      if (row === null) {
        log(
          `Reservation binding closure skipped reservation_id=${reservationId} reason=no_open_binding`,
          "debug",
          { target: LOG_TARGET },
        );
        return null;
      }
      const closed = await activeConn.query(
        `UPDATE agent_process_bindings SET closed_at=clock_timestamp() WHERE binding_id=$1
                 RETURNING (SELECT r.agent_id FROM agent_instance_reservations r
                            WHERE r.reservation_id=agent_process_bindings.reservation_id) AS agent_id`,
        [row["binding_id"]],
      );
      agentId = (closed.rows[0]?.["agent_id"] as string | null | undefined) ?? null;
      await notifyBindingClosed(activeConn, row["binding_id"] as number, agentId);
      return row["binding_id"];
    });
  } catch (exc: unknown) {
    log(
      `Reservation binding closure failed (agent_id=${shown(agentId)}, `
      + `reservation_id=${reservationId}, ${failureDetail(exc)})`,
      "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  if (closedBindingId === null) return;
  log(
    `Agent binding closed with its reservation (agent_id=${shown(agentId)}, `
    + `binding_id=${shown(closedBindingId)}, reservation_id=${reservationId})`,
    "success",
    { target: LOG_TARGET },
  );
}

/**
 * Verify process ownership matches current OS real and effective UIDs.
 */
export function owned(proc: ProcessEvidence): void {
  if (proc.realUid !== process.getuid!() || proc.effectiveUid !== process.geteuid!()) {
    throw new BindingRefused("process_owner_mismatch");
  }
}

/**
 * Recheck process identity to prevent race conditions during inspection.
 */
export function unchanged(proc: ProcessEvidence): void {
  const inspected = isProcessIdentity(proc) ? inspectProcess(proc.pid) : inspectProcessLink(proc.pid);
  if (!sameProcess(inspected, proc)) throw new BindingRefused("process_changed");
}

// SQL column to ProcessIdentity property. Python reads both with getattr on a snake_case name.
const HOST_FIELDS: ReadonlyArray<readonly [column: string, property: keyof ProcessIdentity]> = [
  ["boot_id", "bootId"],
  ["pid_namespace", "pidNamespace"],
  ["pid", "pid"],
  ["start_ticks", "startTicks"],
  ["ppid", "ppid"],
  ["real_uid", "realUid"],
  ["effective_uid", "effectiveUid"],
];

const LINK_FIELDS = ["pid", "startTicks", "ppid", "realUid", "effectiveUid"] as const;

/**
 * Find and validate recorded binding matching process chain.
 */
export async function find(conn: HostConnection, chain: readonly ProcessEvidence[]): Promise<Row | null> {
  const selected = await conn.query(
    `SELECT b.*, r.agent_id, r.project_path, r.lease_token, r.state,
                  a.role, a.lifecycle, a.persona, a.model_provider
           FROM agent_process_bindings b
           JOIN agent_instance_reservations r USING (reservation_id)
           LEFT JOIN agents a ON a.agent_id=r.agent_id
           WHERE b.closed_at IS NULL AND b.pid = ANY($1)
           FOR UPDATE OF b,r`,
    [chain.map((item) => item.pid)],
  );
  const candidates = selected.rows;
  if (candidates.length > 1) throw new BindingRefused("ambiguous_process_binding");
  if (candidates.length === 0) return null;
  const row = numericRow(candidates[0]!);
  const link = chain.find((item) => item.pid === row["pid"])!;
  const proc = isProcessIdentity(link) ? inspectProcess(link.pid) : inspectProcessLink(link.pid);
  const context = isProcessIdentity(proc) ? proc : inspectProcess(process.pid);
  for (const field of LINK_FIELDS) {
    if (link[field] !== proc[field]) throw new BindingRefused("process_ancestry_changed");
  }
  owned(proc);
  for (const [column, property] of HOST_FIELDS) {
    const evidence: ProcessEvidence = column === "boot_id" || column === "pid_namespace" ? context : proc;
    const expected = (evidence as unknown as Record<string, unknown>)[property];
    if (row[column] !== expected) throw new BindingRefused("process_binding_mismatch");
  }
  const parent = inspectProcessLink(proc.ppid);
  owned(parent);
  if (parent.startTicks !== row["parent_start_ticks"]) {
    throw new BindingRefused("parent_generation_mismatch");
  }
  if (
    row["state"] !== "live"
    || !row["role"]
    || !compareDigest(digest(row["lease_token"] as string), row["generation_digest"] as string)
  ) {
    throw new BindingRefused("reservation_generation_refused");
  }
  unchanged(proc);
  return row;
}

/**
 * Match actual parent PID links against already-recorded launch hosts.
 */
export async function recordedParentBinding(
  conn: HostConnection,
  requester: ProcessIdentity | null = null,
): Promise<Row | null> {
  let current: ProcessEvidence = requester !== null ? requester : inspectProcess(process.pid);
  const requesterEvidence = current as ProcessIdentity;
  const recorded = await conn.query(
    `SELECT pid FROM agent_process_bindings
           WHERE closed_at IS NULL AND boot_id=$1 AND pid_namespace=$2
             AND effective_uid=$3`,
    [requesterEvidence.bootId, requesterEvidence.pidNamespace, requesterEvidence.effectiveUid],
  );
  const pids = new Set(recorded.rows.map((row) => numericRow(row)["pid"]));
  if (pids.size === 0) return null;
  const chain: ProcessEvidence[] = [current];
  for (let depth = 0; depth < 64; depth += 1) {
    if (pids.has(current.pid)) {
      const row = await find(conn, chain);
      for (const item of chain) unchanged(item);
      return row;
    }
    if (current.ppid <= 1) return null;
    const parent = inspectProcessLink(current.ppid);
    if (parent.realUid !== process.getuid!() || parent.effectiveUid !== process.geteuid!()) return null;
    if (chain.some((item) => item.pid === parent.pid)) throw new BindingRefused("recorded_host_parent_cycle");
    if (parent.startTicks > current.startTicks) throw new BindingRefused("recorded_host_parent_changed");
    unchanged(current);
    chain.push(parent);
    current = parent;
  }
  throw new BindingRefused("recorded_host_parent_depth");
}

/**
 * Attach current process as an MCP client for the given service.
 */
export async function attach(conn: HostConnection, row: Row, serviceName: string): Promise<Row> {
  const agentId = shown(row["agent_id"]);
  if (typeof serviceName !== "string" || serviceName.length < 1 || serviceName.length > 80) {
    log(
      `Server refused: its name is not valid (agent_id=${agentId}, reason=invalid_service_name)`,
      "warning",
      { target: LOG_TARGET },
    );
    throw new BindingRefused("invalid_service_name");
  }
  log(`Server attaching to agent (agent_id=${agentId}, server=${serviceName})`, "info", { target: LOG_TARGET });
  const proc = inspectProcess(process.pid);
  owned(proc);
  const lookup = await conn.query(
    `SELECT binding_id FROM agent_mcp_processes
           WHERE boot_id=$1 AND pid_namespace=$2 AND pid=$3 AND start_ticks=$4 FOR UPDATE`,
    [proc.bootId, proc.pidNamespace, proc.pid, proc.startTicks],
  );
  const previous = lookup.rows[0] ? numericRow(lookup.rows[0]) : null;
  if (previous && previous["binding_id"] !== row["binding_id"]) {
    log(
      "Server refused: this process is already attached to a different agent "
      + `(agent_id=${agentId}, server=${serviceName}, `
      + `reason=service_already_bound, binding_id=${previous["binding_id"]})`,
      "warning",
      { target: LOG_TARGET },
    );
    throw new BindingRefused("service_already_bound");
  }
  await conn.query(
    `INSERT INTO agent_mcp_processes
           (binding_id,boot_id,pid_namespace,pid,start_ticks,ppid,real_uid,effective_uid,service_name)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT (boot_id,pid_namespace,pid,start_ticks)
           DO UPDATE SET detached_at=NULL, service_name=EXCLUDED.service_name`,
    [
      row["binding_id"],
      proc.bootId,
      proc.pidNamespace,
      proc.pid,
      proc.startTicks,
      proc.ppid,
      proc.realUid,
      proc.effectiveUid,
      serviceName,
    ],
  );
  await recordReleaseVersion(conn, proc, serviceName, agentId);
  unchanged(proc);
  const publicRow: Row = {};
  for (const [key, value] of Object.entries(row)) {
    if (key !== "lease_token" && key !== "generation_digest" && key !== "persona" && key !== "model_provider") publicRow[key] = value;
  }
  publicRow["generation"] = row["generation_digest"];
  if ("reservation_id" in row) publicRow["reservation_id"] = row["reservation_id"];
  const attached = await conn.query(
    `SELECT pid,start_ticks,ppid,real_uid,effective_uid,service_name,detached_at
           FROM agent_mcp_processes WHERE binding_id=$1 ORDER BY attached_at,pid`,
    [row["binding_id"]],
  );
  publicRow["mcp_processes"] = attached.rows.map(numericRow);
  log(
    `Server attached: agent=${agentId} server=${serviceName} `
    + `release=${releaseVersion() || "not reported"} `
    + `(binding_id=${shown(row["binding_id"])}, pid=${proc.pid})`,
    "success",
    { target: LOG_TARGET },
  );
  return publicRow;
}

/**
 * Write the release this process loaded at startup onto its attachment row.
 *
 * The service names it once in initIdentity({ releaseVersion }). Attachment never fails for it: a
 * service that named none records nothing, and a database without the column
 * (migrations/20261113_mcp_process_release_version.sql not applied) logs the migration and leaves
 * the row as it is.
 */
export async function recordReleaseVersion(
  conn: HostConnection,
  proc: ProcessIdentity,
  serviceName: string,
  agentId: string | null = null,
): Promise<void> {
  const version = releaseVersion();
  if (!version) return;
  const column = await conn.query(
    `SELECT 1 FROM information_schema.columns
           WHERE table_schema = current_schema()
             AND table_name = 'agent_mcp_processes'
             AND column_name = 'release_version'`,
  );
  if (column.rows.length === 0) {
    log(
      "agent_mcp_processes.release_version is absent; run "
      + "migrations/20261113_mcp_process_release_version.sql; release not recorded "
      + `(agent_id=${shown(agentId)}, server=${serviceName})`,
      "warning",
      { target: LOG_TARGET },
    );
    return;
  }
  await conn.query(
    `UPDATE agent_mcp_processes SET release_version=$1
           WHERE boot_id=$2 AND pid_namespace=$3 AND pid=$4 AND start_ticks=$5`,
    [version, proc.bootId, proc.pidNamespace, proc.pid, proc.startTicks],
  );
  log(
    `Server release recorded (agent_id=${shown(agentId)}, server=${serviceName}, `
    + `release=${version}, pid=${proc.pid})`,
    "info",
    { target: LOG_TARGET },
  );
}

/**
 * Adopt the recorded Connexon host; other services retain stdio attribution.
 */
export async function resolveCurrentProcess(
  serviceName = "connexon",
  options: ResolveCurrentProcessOptions = {},
): Promise<Row> {
  const internalCredential = options.internalCredential ?? false;
  const parentTransport = options.parentTransport ?? true;
  let bindingId: unknown = null;
  let agentId: unknown = null;
  let result: Row;
  try {
    result = await useConnOrTx(options.conn, options.atomicWrite, async (activeConn) => {
      await activeConn.query("SET LOCAL lock_timeout = '10s'");
      let row: Row | null;
      let chain: readonly ProcessEvidence[];
      if (serviceName === "connexon") {
        row = await recordedParentBinding(activeConn);
        chain = [];
      } else {
        // Verify the MCP stdio transport first: a server with broken stdio is never admitted,
        // even when a recorded launch host sits in its parent chain. The recorded host can be
        // an ancestor above the process that owns the pipe ends (a desktop application whose
        // child app server spawns MCP servers), so the binding is matched along the verified
        // parent ancestry, the same way bootstrap adoption resolves it.
        const client = await inspectStdioClient({ parentTransport });
        chain = client.chain;
        row = await recordedParentBinding(activeConn);
      }
      if (row === null) throw new BindingRefused("no_recorded_process_binding");
      bindingId = row["binding_id"];
      agentId = row["agent_id"] ?? null;
      const attached = await attach(activeConn, row, serviceName);
      if (internalCredential) attached["lease_token"] = row["lease_token"];
      for (const item of chain) unchanged(item);
      return attached;
    });
  } catch (exc: unknown) {
    // A refusal is an expected answer (the launch race retries it); anything else is a fault.
    log(
      `Server refused: ${refusalWords(exc)} (server=${serviceName}, `
      + `agent_id=${agentId || "none resolved"}, binding_id=${shown(bindingId)}, `
      + `service_pid=${process.pid}, ${failureDetail(exc)})`,
      exc instanceof BindingRefused ? "warning" : "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  log(
    `Server attachment committed (agent_id=${shown(agentId)}, server=${serviceName}, `
    + `binding_id=${shown(result["binding_id"])}, service_pid=${process.pid})`,
    "success",
    { target: LOG_TARGET },
  );
  return result;
}

/**
 * Detach this actual MCP process; a live host retains its reservation.
 */
export async function detachCurrentProcess(options: HostOptions = {}): Promise<void> {
  const proc = inspectProcess(process.pid);
  owned(proc);
  let agentId: unknown = null;
  let server: unknown = null;
  log(
    `Server detaching from its agent (service_pid=${proc.pid}, `
    + `service_start_ticks=${proc.startTicks})`,
    "info",
    { target: LOG_TARGET },
  );
  let rowCount: number | null;
  try {
    const updated = await useConnOrTx(options.conn, options.atomicWrite, (activeConn) => activeConn.query(
      `UPDATE agent_mcp_processes SET detached_at=clock_timestamp()
                 WHERE boot_id=$1 AND pid_namespace=$2 AND pid=$3 AND start_ticks=$4
                 RETURNING service_name,
                     (SELECT r.agent_id FROM agent_process_bindings b
                      JOIN agent_instance_reservations r USING (reservation_id)
                      WHERE b.binding_id=agent_mcp_processes.binding_id) AS agent_id`,
      [proc.bootId, proc.pidNamespace, proc.pid, proc.startTicks],
    ));
    rowCount = updated.rowCount;
    const detached = rowCount ? updated.rows[0] : undefined;
    if (detached) {
      agentId = detached["agent_id"] ?? null;
      server = detached["service_name"] ?? null;
    }
  } catch (exc: unknown) {
    log(
      `Server detach failed (agent_id=${shown(agentId)}, server=${shown(server)}, `
      + `service_pid=${proc.pid}, service_start_ticks=${proc.startTicks}, `
      + `${failureDetail(exc)})`,
      "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  if (rowCount) {
    log(
      `Server detached (agent_id=${shown(agentId)}, server=${shown(server)}, `
      + `service_pid=${proc.pid}, service_start_ticks=${proc.startTicks}, `
      + `rows=${rowCount})`,
      "success",
      { target: LOG_TARGET },
    );
  } else {
    log(
      "Server detach found no attachment row, nothing was changed "
      + `(service_pid=${proc.pid}, service_start_ticks=${proc.startTicks}, `
      + "reason=no_attachment_row)",
      "warning",
      { target: LOG_TARGET },
    );
  }
}
