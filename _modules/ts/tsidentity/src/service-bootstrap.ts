/**
 * Identity orchestration of the MCP server entry point.
 *
 * Counterpart of py/pyidentity/service_bootstrap.py. An entry point calls serveRecordedHost() from
 * its own main: the module adopts the recorded host before the server serves, then runs it. The
 * entry point keeps argument parsing, log and credential startup and the choice of server.
 *
 * runRecordedService() is that call for a server its client starts directly, with the refusal
 * already reported: the entry point exits with its result. refusalReport() is the one description
 * of a refused identity operation, for the entry point's log and stderr.
 *
 * The log target is ident.binding.
 */
import { log } from "../../tslogger/dist/index.js";
import { inspectParentChain, inspectProcess, ProcessInspectionError, ProcessNotRunning } from "../../tsprocess/dist/index.js";
import { BackendUnavailable } from "../../tssecrets/dist/index.js";
import { bootstrapParentHost } from "./adoption.js";
import { autoRegister } from "./connection.js";
import type { ConnectionBindingState } from "./connection.js";
import { BindingRefused, errorType, refusalWords, shown } from "./errors.js";
import { closeBindingIfHostDead } from "./host-lifecycle.js";
import { configuredAtomicWrite } from "./runtime.js";
import { SeatAlreadyLive } from "./seat-guard.js";
import type { AtomicWrite, ConnectFn, Row } from "./types.js";

const LOG_TARGET = "ident.binding";

/** True when the adopted binding's recorded host is still this live process generation. */
function recordedHostIsAlive(row: Row): boolean {
  try {
    const live = inspectProcess(row["pid"] as number);
    return live.bootId === row["boot_id"] && live.pidNamespace === row["pid_namespace"]
      && live.pid === row["pid"] && String(live.startTicks) === String(row["start_ticks"]);
  } catch {
    return false;
  }
}

/**
 * Every variable through which a launcher or client environment can claim something about the
 * seat. A service removes them before it adopts its recorded binding (scrubEnvironment); nothing
 * reads them as identity. The same list as py/pyidentity/launcher_claim.py IDENTITY_CLAIM_VARIABLES.
 */
export const IDENTITY_CLAIM_VARIABLES: readonly string[] = [
  "SYNAPSE_AGENT_ID", "SYNAPSE_LAUNCH_TOKEN", "SYNAPSE_ROLE", "SYNAPSE_PERSONA",
  "SYNAPSE_DISPLAY_NAME", "SYNAPSE_MODEL_PROVIDER", "SYNAPSE_PROJECT_PATH",
  "SYNAPSE_TMUX_SESSION",
];

// Refusals whose text is fixed wording plus identifiers and carries no credential or connection
// string. Every other error is reported by class name only: a driver or parse error can carry a
// DSN or a token in its message.
function isReportable(error: unknown): error is Error {
  return error instanceof BindingRefused || error instanceof ProcessInspectionError || error instanceof SeatAlreadyLive;
}

export interface ServeRecordedHostOptions {
  /** The server's run function. It is awaited. */
  readonly serve: () => void | Promise<void>;
  /** Defaults to the one configured with initIdentity. */
  readonly atomicWrite?: AtomicWrite | null;
  /**
   * True when a launcher process sits between the client and this process, false when the client
   * started this process directly (see bootstrapParentHost).
   */
  readonly parentTransport?: boolean;
  /**
   * Variable names removed from this process's environment before adoption. A Synapse service
   * passes IDENTITY_CLAIM_VARIABLES, so no claim a launcher or client put there reaches the server
   * or its children.
   */
  readonly scrubEnvironment?: Iterable<string>;
  /** The name this process's attachment is recorded under. */
  readonly serviceName?: string;
  /**
   * Establish connection admission state and its revocation listener from the adopted binding
   * before serve runs. The verified attachment serves both host adoption and connection admission.
   */
  readonly admission?: RecordedHostAdmission;
}

/** Connection admission established from the adopted host before the server serves. */
export interface RecordedHostAdmission {
  readonly state: ConnectionBindingState;
  readonly connectFn?: ConnectFn | null;
  readonly readyTimeout?: number;
  readonly logTarget?: string;
}

/**
 * Adopt the recorded host, then run serve().
 *
 * Adoption refusals propagate before serve() runs, so no server starts without a recorded
 * identity. Resolves the adopted binding_id after serve() returns, once the binding is closed only
 * if its recorded host is actually dead: an MCP reconnect or disconnect cannot release a living
 * client.
 */
export async function serveRecordedHost(
  projectPath: string,
  provider: string,
  options: ServeRecordedHostOptions,
): Promise<number> {
  const serviceName = options.serviceName ?? "bootstrap";
  for (const name of options.scrubEnvironment ?? []) delete process.env[name];
  const atomicWrite = options.atomicWrite ?? configuredAtomicWrite();
  const identity = await bootstrapParentHost(projectPath, provider, {
    atomicWrite,
    parentTransport: options.parentTransport ?? true,
    serviceName,
    requireStdio: options.admission !== undefined,
    internalCredential: options.admission !== undefined,
  });
  const bindingId = identity["binding_id"] as number;
  const named = `agent_id=${shown(identity["agent_id"])}, server=${serviceName}, client=${provider}, `
    + `binding_id=${bindingId}`;
  if (options.admission) {
    const admitted = await autoRegister({
      serviceName,
      state: options.admission.state,
      resolvedVerified: identity,
      connectFn: options.admission.connectFn ?? null,
      readyTimeout: options.admission.readyTimeout,
      logTarget: options.admission.logTarget,
      clientName: provider,
      atomicWrite,
    });
    if (admitted === null) {
      const refusal = options.admission.state.lastRefusal;
      throw refusal instanceof Error ? refusal : new Error("admission_not_established");
    }
  }
  try {
    // Serve only after enrollment committed; no token or environment handoff.
    log(`Server identity verified, serving now (${named})`, "info", { target: LOG_TARGET });
    await options.serve();
  } finally {
    log(`Server stopped serving (${named})`, "info", { target: LOG_TARGET });
    try {
      // A live host skips the closure transaction on the admitted path; a dead or
      // unverifiable host still reaches the exact-generation closure.
      if (options.admission === undefined || !recordedHostIsAlive(identity)) {
        // An MCP reconnect or disconnect cannot release a living client.
        await closeBindingIfHostDead(bindingId, { atomicWrite });
      }
    } catch (error: unknown) {
      // Cleanup errors may contain credentials: report the class only.
      log(
        "Binding closure after the server stopped was deferred "
        + `(agent_id=${shown(identity["agent_id"])}, server=${serviceName}, `
        + `binding_id=${bindingId}, error_type=${errorType(error)})`,
        "warning",
        { target: LOG_TARGET },
      );
    }
  }
  return bindingId;
}

export interface RunRecordedServiceOptions {
  /** The server's own name; its process attachment is recorded under it. */
  readonly serviceName: string;
  readonly serve: () => void | Promise<void>;
  /** Names the entry point in the refusal record, for example "axon/server.ts:main". */
  readonly source: string;
  readonly atomicWrite?: AtomicWrite | null;
  readonly scrubEnvironment?: Iterable<string>;
  /** A server its client starts directly reads its own stdio, so this defaults to false. */
  readonly parentTransport?: boolean;
  /** Connection admission established from the adopted binding before serve runs. */
  readonly admission?: RecordedHostAdmission;
}

/**
 * Serve a directly started MCP server under its recorded identity; resolve an exit status.
 *
 * 0 after serve() returns. 1 when the identity was refused: the refusal is written to
 * ident.binding and to stderr (stdout stays the MCP transport) and serve() never ran. An error
 * thrown by serve() itself is the server's own failure and propagates unchanged. provider is a
 * log label and never identity evidence.
 */
export async function runRecordedService(provider: string, options: RunRecordedServiceOptions): Promise<number> {
  const { serviceName, serve, source } = options;
  let served = false;
  try {
    await serveRecordedHost("", provider, {
      serve: () => {
        served = true;
        return serve();
      },
      atomicWrite: options.atomicWrite ?? null,
      parentTransport: options.parentTransport ?? false,
      scrubEnvironment: options.scrubEnvironment ?? [],
      serviceName,
      admission: options.admission,
    });
  } catch (error: unknown) {
    if (served) throw error;
    const [kind, detail] = refusalReport(error, { operation: "bootstrap", source, provider });
    log(
      `Server refused: ${refusalWords(error)} (server=${serviceName}, client=${provider}, `
      + `error_type=${kind}).${detail}`,
      "error",
      { target: LOG_TARGET },
    );
    process.stderr.write(`Server refused: ${refusalWords(error)} (${kind}).${detail}\n`);
    return 1;
  }
  return 0;
}

export interface RefusalReportOptions {
  readonly operation: string;
  readonly source: string;
  readonly project?: string | null;
  readonly provider?: string | null;
  readonly bindingId?: number | null;
}

/**
 * Describe a refused identity operation: [error class name, detail text].
 *
 * The detail names a category, the reason, this process and its real OS parent chain, and what was
 * expected. category is a coarse label from the error class alone: identity (no or stale binding or
 * reservation), unavailable_dependency (the credential store), transport (process evidence
 * unreadable), timeout, or unclassified. The reason is the error text only for the refusal classes
 * whose wording is fixed; anything else contributes its class name and nothing more.
 */
export function refusalReport(error: unknown, options: RefusalReportOptions): [kind: string, detail: string] {
  const kind = errorType(error);
  const backendUnavailable = error instanceof BackendUnavailable;
  let category: string;
  if (backendUnavailable) category = "unavailable_dependency";
  else if (error instanceof BindingRefused || error instanceof ProcessNotRunning || error instanceof SeatAlreadyLive) {
    category = "identity";
  } else if (error instanceof ProcessInspectionError) category = "transport";
  else if (kind === "TimeoutError") category = "timeout";
  else category = "unclassified";
  let ancestry: string;
  try {
    ancestry = inspectParentChain().map((ancestor) => String(ancestor.pid)).join(" -> ");
  } catch (chainError: unknown) {
    // The ancestry is diagnostic only here; a chain that cannot be proven is named, not guessed.
    ancestry = `unavailable (${errorType(chainError)})`;
  }
  const reason = isReportable(error) ? error.message : kind;
  let detail = ` operation=${options.operation}; project=${options.project || "n/a"}; `
    + `provider=${options.provider || "n/a"}; `
    + `category=${category}; reason=${reason}; pid=${process.pid}; `
    + `parent_chain=${process.pid} -> ${ancestry}; `
    + "expected=launcher_recorded_identity_bound_to_this_host_pid; "
    + `actual_binding=${options.bindingId ?? "none_resolved"}; `
    + `source=${options.source}.`;
  if (backendUnavailable) {
    const busConfigured = (process.env["DBUS_SESSION_BUS_ADDRESS"] ?? "").trim() !== "";
    const cause = (error as Error).cause;
    const causeType = cause !== undefined && cause !== null ? errorType(cause) : "none";
    detail += ` Secret Service unavailable; session_bus_configured=${busConfigured ? "True" : "False"};`
      + ` cause_type=${causeType}. Ensure this MCP runtime can reach`
      + " the logged-in user's D-Bus Secret Service.";
  }
  return [kind, detail];
}
