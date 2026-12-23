/**
 * Managed tmux-seat adoption and parent-host bootstrap: attach only after a launcher-recorded
 * identity becomes visible.
 *
 * Counterpart of py/pyidentity/adoption.py. Adoption never allocates: it associates a verified
 * stdio client with a reservation the launcher already made live for that client's tmux session,
 * or refuses. Inventory reads use the canonical tsprocess readers. The log target is ident.binding.
 */
import { log } from "../../tslogger/dist/index.js";
import {
  inspectProcess,
  inspectProcessLink,
  inspectStdioClient,
  listTmuxPanes,
  processTreeSnapshot,
} from "../../tsprocess/dist/index.js";
import type { ProcessIdentity } from "../../tsprocess/dist/index.js";
import { bindManagedHostOnConnection } from "./binding.js";
import { BindingRefused, errorType, failureDetail, refusalWords, shown } from "./errors.js";
import { lockGeneration } from "./generation.js";
import { attach, find, owned, recordedParentBinding, unchanged } from "./resolver.js";
import { configuredAtomicWrite } from "./runtime.js";
import type { AtomicWrite, HostConnection, Row } from "./types.js";

const LOG_TARGET = "ident.binding";

// Python os.defpath on Linux, and the C locale: the inventory commands never inherit this
// process's PATH or locale.
const INVENTORY_ENV: Readonly<Record<string, string>> = { PATH: "/bin:/usr/bin", LC_ALL: "C" };
const PANE_INVENTORY_TIMEOUT_SECONDS = 5;
const PROCESS_INVENTORY_TIMEOUT_SECONDS = 3;
const PROCESS_PATH_DEPTH = 64;

export const PROVIDERS: readonly string[] = ["claude", "codex", "gemini", "grok"];
export const RETRY_WINDOW_SECONDS = 2.0;
export const RETRY_INTERVAL_SECONDS = 0.1;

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

const sleep = (seconds: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

/** Map pane pid to session; null when tmux is proven absent, a refusal otherwise. */
async function paneSessions(env: Readonly<Record<string, string>>): Promise<Map<number, string> | null> {
  const inventory = await listTmuxPanes({ env, timeoutSeconds: PANE_INVENTORY_TIMEOUT_SECONDS });
  // A missing default socket proves no default-server pane exists. Permission and other
  // inspection failures are not absence.
  if (inventory.state === "server_not_running" || inventory.state === "socket_missing") return null;
  if (inventory.state === "malformed") throw new BindingRefused("managed_process_inventory_invalid");
  if (inventory.state !== "listed") throw new BindingRefused("managed_process_inventory_unavailable");
  const panes = new Map<number, string>();
  for (const pane of inventory.panes) {
    if (panes.has(pane.panePid)) throw new BindingRefused("ambiguous_managed_pane");
    panes.set(pane.panePid, pane.sessionName);
  }
  return panes;
}

/**
 * Associate a verified tmux client with its existing managed reservation, on `conn`.
 *
 * Stdio attribution ends at the client, which can be below the pane shell. Inspect only the
 * process-tree path connecting that verified client to a live pane; unrelated ancestor namespaces
 * do not participate in identity. inventoryEnv is the complete environment of the tmux and ps
 * commands; only a test passes one.
 */
export async function adoptManagedTmux(
  conn: HostConnection,
  chain: readonly ProcessIdentity[],
  inventoryEnv: Readonly<Record<string, string>> = INVENTORY_ENV,
): Promise<Row | null> {
  const panes = await paneSessions(inventoryEnv);
  if (panes === null || panes.size === 0) return null;
  const tree = await processTreeSnapshot({ env: inventoryEnv, timeoutSeconds: PROCESS_INVENTORY_TIMEOUT_SECONDS });
  if (tree.rows === null) {
    log(
      "Process inventory read failed, so a managed tmux seat cannot be verified "
      + `(exit=${tree.returncode}, detail=${tree.detail})`,
      "warning",
      { target: LOG_TARGET },
    );
    throw new BindingRefused("managed_process_inventory_unavailable");
  }
  const host = chain[chain.length - 1]!;
  let path = [host.pid];
  const matched: number[] = [];
  let reachedRoot = false;
  for (let depth = 0; depth < PROCESS_PATH_DEPTH; depth += 1) {
    const current = path[path.length - 1]!;
    if (panes.has(current)) matched.push(path.length - 1);
    const treeRow = tree.rows.get(current);
    if (treeRow === undefined) throw new BindingRefused("managed_process_inventory_changed");
    const parent = treeRow[0];
    if (parent <= 0) {
      reachedRoot = true;
      break;
    }
    if (path.includes(parent)) throw new BindingRefused("managed_process_inventory_cycle");
    path.push(parent);
  }
  if (!reachedRoot) throw new BindingRefused("managed_process_inventory_depth");
  if (matched.length === 0) return null;
  const sessions = matched.map((index) => panes.get(path[index]!)!);
  path = path.slice(0, matched[matched.length - 1]! + 1);

  // ps identifies a candidate path only. Re-read birth, parent and ownership from the kernel
  // before using a pane's reservation as identity evidence.
  const links = path.map((pid) => inspectProcessLink(pid));
  for (let index = 1; index < links.length; index += 1) {
    const child = links[index - 1]!;
    const parentLink = links[index]!;
    owned(child);
    owned(parentLink);
    if (child.ppid !== parentLink.pid || child.startTicks < parentLink.startTicks) {
      throw new BindingRefused("managed_process_inventory_changed");
    }
  }
  for (const link of links) unchanged(link);
  unchanged(host);
  const selected = await conn.query(
    `SELECT * FROM agent_instance_reservations
           WHERE tmux_session = ANY($1) FOR UPDATE`,
    [sessions],
  );
  if (selected.rows.length > 1) throw new BindingRefused("ambiguous_managed_reservation");
  const reservation = selected.rows[0];
  if (!reservation) return null;
  const agentId = reservation["agent_id"] as string;
  const leaseToken = reservation["lease_token"] as string;
  const projectPath = reservation["project_path"] as string;
  await lockGeneration(conn, agentId, leaseToken, projectPath);
  if (reservation["state"] !== "live") throw new BindingRefused("managed_enrollment_not_committed");
  await bindManagedHostOnConnection(conn, host, agentId, leaseToken, projectPath);
  const row = await find(conn, chain);
  if (row === null) throw new BindingRefused("managed_binding_not_visible");
  return row;
}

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
export async function bootstrapParentHost(
  projectPath: string,
  provider = "codex",
  options: BootstrapParentHostOptions = {},
): Promise<Row> {
  void projectPath;
  const parentTransport = options.parentTransport ?? true;
  const serviceName = options.serviceName ?? "bootstrap";
  const requireStdio = options.requireStdio ?? false;
  const internalCredential = options.internalCredential ?? false;
  if (typeof parentTransport !== "boolean") throw new TypeError("parent_transport must be boolean");
  if (!PROVIDERS.includes(provider)) throw new BindingRefused("invalid_provider");
  const atomicWrite = options.atomicWrite ?? configuredAtomicWrite();
  if (atomicWrite === null) {
    throw new Error("Host database connection or atomic_write context manager required");
  }
  const requester = inspectProcess(process.pid);
  owned(requester);
  const deadline = performance.now() / 1000 + RETRY_WINDOW_SECONDS;
  log(
    `Server looking for its agent (server=${serviceName}, `
    + `service_pid=${requester.pid})`,
    "info",
    { target: LOG_TARGET },
  );
  let result: Row | null = null;
  let resolvedProvider: unknown;
  try {
    if (requireStdio) {
      // Require verified MCP stdio transport before any binding lookup or attachment. A broken
      // or missing peer refuses even when a recorded host exists in the parent chain.
      await inspectStdioClient({ parentTransport });
    }
    for (;;) {
      unchanged(requester);
      result = await atomicWrite(async (conn) => {
        await conn.query("SET LOCAL lock_timeout = '10s'");
        let row = await recordedParentBinding(conn, requester);
        if (row === null) {
          const client = await inspectStdioClient({ parentTransport });
          row = await find(conn, client.chain);
          // Existing CLI launches may still need their established tmux seat bound.
          if (row === null) row = await adoptManagedTmux(conn, client.chain);
          for (const item of client.chain) unchanged(item);
        }
        if (row === null) return null;
        unchanged(requester);
        resolvedProvider = row["model_provider"];
        const attached = await attach(conn, row, serviceName);
        if (internalCredential) attached["lease_token"] = row["lease_token"];
        return attached;
      });
      if (result !== null) break;
      // Spawn precedes control bind. The transaction is released before waiting so the launcher's
      // binding can commit; verifier errors never retry.
      const remaining = deadline - performance.now() / 1000;
      if (remaining <= 0) throw new BindingRefused("no_launcher_recorded_identity");
      // The loop head makes one more attempt after this sleep; the deadline check above then ends
      // the window.
      await sleep(Math.min(RETRY_INTERVAL_SECONDS, remaining));
    }
  } catch (exc: unknown) {
    log(
      `Server could not find its agent: ${refusalWords(exc)} (server=${serviceName}, `
      + `service_pid=${requester.pid}, ${failureDetail(exc)}, `
      + `error_type=${errorType(exc)})`,
      exc instanceof BindingRefused ? "warning" : "error",
      { target: LOG_TARGET },
    );
    throw exc;
  }
  // The attachment row is committed once the atomicWrite callback returns.
  log(
    `Server found its agent (agent_id=${shown(result["agent_id"])}, server=${serviceName}, `
    + `client=${shown(resolvedProvider || "unknown")}, `
    + `binding_id=${shown(result["binding_id"])}, service_pid=${requester.pid})`,
    "success",
    { target: LOG_TARGET },
  );
  return result;
}
