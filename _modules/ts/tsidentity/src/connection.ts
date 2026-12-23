/**
 * Connexon connection-level identity establishment and revocation listener.
 *
 * Counterpart of py/pyidentity/connection.py.
 * Manages connection-bound state, O(1) process verification, LISTEN/NOTIFY revocation listener,
 * and fail-closed admission.
 */
import { declareTarget, log } from "../../tslogger/dist/index.js";
import { ProcessInspectionError } from "../../tsprocess/dist/index.js";
import { BindingRefused, errorType, refusalWords, shown } from "./errors.js";
import { bindingIsOpen, resolveCurrentProcess } from "./resolver.js";
import { configuredConnectFn, releaseVersion } from "./runtime.js";
import { joinWithTimeout, ListenerTask, Signal } from "./signal.js";
import type { AtomicWrite, ConnectFn, HostConnection, ListenerConnection, Row } from "./types.js";

declareTarget("ident.binding");
const DEFAULT_LOG_TARGET = "ident.binding";

// A stop or reset waits at most this long for the listener and for its connection to close
// (Thread.join(timeout=1.0) in Python).
const JOIN_TIMEOUT_MS = 1000;

const FIXED_REASONS = new Set([
  "caller_process_seat_mismatch",
  "revocation_listener_not_confirmed",
  "binding_closed_before_listener_confirmed",
]);

// auto_register catches (BindingRefused, psycopg.Error, OSError, RuntimeError, ValueError) and
// lets TypeError, KeyError and the like escape as programming errors. JavaScript throws any value
// and has no such class split, so every Error is a handled failure except the language's own
// programming-error classes.
function isHandledFailure(exc: unknown): exc is Error {
  return exc instanceof Error
    && !(exc instanceof TypeError || exc instanceof ReferenceError || exc instanceof SyntaxError
      || exc instanceof EvalError || exc instanceof URIError);
}

// An f-string prints a bool as True or False.
function boolText(value: boolean): string {
  return value ? "True" : "False";
}

/**
 * Casefold and normalize separators. No roster involved.
 */
export function canonicalize(agentId: string): string {
  const lowered = agentId.trim().toLowerCase();
  const collapsed = lowered.replace(/[^a-z0-9]+/g, "-");
  return collapsed.replace(/^-+|-+$/g, "");
}

/**
 * Safe refusal reason: fixed refusal code or exception class only.
 *
 * Driver errors (node-postgres, credential storage) can carry a DSN or token,
 * so raw exception messages are never logged.
 */
export function refusalDetail(exc: Error): string {
  if (exc instanceof BindingRefused || FIXED_REASONS.has(exc.message)) return `reason='${exc.message}'`;
  // The wording of a ProcessInspectionError is fixed in tsprocess and names the evidence check that
  // failed (for example which stdio endpoint had no verified peer); it carries no credential.
  if (exc instanceof ProcessInspectionError) return `reason='${exc.message}'`;
  return `error_type='${errorType(exc)}'`;
}

/**
 * Connection-scoped process binding state. The constructor takes field overrides the way the
 * Python dataclass takes keyword arguments.
 */
export class ConnectionBindingState {
  seatId: string | null = null;
  bindingId: number | null = null;
  reservationId: number | null = null;
  launchToken: string | null = null;
  projectPath: string | null = null;
  boundOsPid: number | null = null;
  revoked = false;
  listenerThread: ListenerTask | null = null;
  listenerReady = new Signal();
  listenerStop = new Signal();
  lastRefusal: unknown = null;
  listenerConn: ListenerConnection | null = null;
  generation = 0;

  constructor(init: Partial<ConnectionBindingState> = {}) {
    Object.assign(this, init);
  }
}

const DEFAULT_STATE = new ConnectionBindingState();

/**
 * Close a listener connection, bounded. Python's conn.close() is synchronous; end() is a Promise
 * that can hang, so a close that does not finish in time is reported like a failed one. A failure
 * is recorded by exception class only and never replaces the refusal that caused the close.
 */
async function closeListenerConnection(
  conn: ListenerConnection,
  bindingId: number | null,
  logTarget: string,
  op: string,
): Promise<void> {
  try {
    if (!(await joinWithTimeout(conn.end(), JOIN_TIMEOUT_MS))) {
      log(
        `Process binding revocation listener connection close timed out binding_id=${shown(bindingId)} `
        + `op=${op} timeout_seconds=1.0 action=stop_continues`,
        "warning",
        { target: logTarget },
      );
    }
  } catch (exc: unknown) {
    log(
      `Process binding revocation listener connection close failed binding_id=${shown(bindingId)} `
      + `op=${op} error_type='${errorType(exc)}' action=stop_continues`,
      "warning",
      { target: logTarget },
    );
  }
}

export interface StopListenerOptions {
  readonly bindingId?: number | null;
  readonly logTarget?: string;
}

/**
 * Stop active revocation listener and release its connection.
 *
 * A cleanup failure never replaces the refusal that caused the stop, so nothing is re-thrown;
 * the failure and the verified outcome are recorded instead, by exception class only.
 */
export async function stopListener(s: ConnectionBindingState, options: StopListenerOptions = {}): Promise<void> {
  const bindingId = options.bindingId ?? null;
  const logTarget = options.logTarget ?? DEFAULT_LOG_TARGET;
  log(
    `Process binding revocation listener stop requested binding_id=${shown(bindingId)}`,
    "verbose",
    { target: logTarget },
  );
  s.listenerStop.set();
  const conn = s.listenerConn;
  s.listenerConn = null;
  if (conn !== null && typeof conn.end === "function") {
    await closeListenerConnection(conn, bindingId, logTarget, "stop_listener");
  }
  const thread = s.listenerThread;
  if (thread && thread.isAlive()) {
    await joinWithTimeout(thread.done, JOIN_TIMEOUT_MS);
    if (thread.isAlive()) {
      log(
        `Process binding revocation listener still alive after join binding_id=${shown(bindingId)} `
        + "op=stop_listener timeout_seconds=1.0 action=superseded_by_generation",
        "warning",
        { target: logTarget },
      );
      return;
    }
  }
  log(
    `Process binding revocation listener stopped binding_id=${shown(bindingId)}`,
    "verbose",
    { target: logTarget },
  );
}

/** Return the global default connection binding state. */
export function getBindingState(): ConnectionBindingState {
  return DEFAULT_STATE;
}

/** Reset connection binding state for clean test teardown or reconnect. */
export async function resetBindingState(state: ConnectionBindingState | null = null): Promise<void> {
  const s = state !== null ? state : DEFAULT_STATE;
  await stopListener(s, { bindingId: s.bindingId });
  // Any listener that outlived the stop is now stale and may no longer touch this state.
  s.generation += 1;
  s.seatId = null;
  s.bindingId = null;
  s.reservationId = null;
  s.launchToken = null;
  s.projectPath = null;
  s.boundOsPid = null;
  s.revoked = false;
  s.listenerThread = null;
  s.listenerReady.clear();
  s.listenerStop.clear();
  s.lastRefusal = null;
  s.listenerConn = null;
}

export interface VerifyProcessBindingOptions {
  readonly serviceName?: string;
  readonly logTarget?: string;
}

/**
 * Reject a revoked, listener-dead, pid-mismatched, or never-established seat.
 *
 * O(1), no resolver call.
 */
export function verifyProcessBinding(
  state: ConnectionBindingState | null = null,
  options: VerifyProcessBindingOptions = {},
): void {
  const serviceName = options.serviceName ?? "Connexon";
  const logTarget = options.logTarget ?? DEFAULT_LOG_TARGET;
  const s = state !== null ? state : DEFAULT_STATE;
  if (s.revoked || !s.seatId || s.boundOsPid !== process.pid || !(s.listenerThread && s.listenerThread.isAlive())) {
    const refusal = (
      `${serviceName} tool call refused because this connection's process binding `
      + `was revoked or its revocation listener is not active; reconnect ${serviceName} `
      + "to establish a fresh binding."
    );
    log(
      `${refusal} (agent_id=${s.seatId || "none"}, binding_id=${shown(s.bindingId)}, `
      + `revoked=${boolText(s.revoked)}, bound_pid=${shown(s.boundOsPid)}, pid=${process.pid})`,
      "warning",
      { target: logTarget },
    );
    throw new Error(refusal);
  }
}

export interface ListenForBindingRevocationOptions {
  readonly connectFn?: ConnectFn | null;
  readonly serviceName?: string;
  readonly logTarget?: string;
  readonly onRevoked?: (() => void) | null;
  readonly generation?: number | null;
  /** Names the agent in the log lines. */
  readonly agentId?: string | null;
}

/**
 * LISTEN connection for this connection's binding_id, event-driven, not polled.
 *
 * generation is the admission attempt that started this listener. Once a later attempt or a reset
 * advances state.generation, this listener is stale: it stops, and it never writes the shared state.
 */
export async function listenForBindingRevocation(
  bindingId: number,
  state: ConnectionBindingState,
  options: ListenForBindingRevocationOptions = {},
): Promise<void> {
  const connectFn = options.connectFn ?? null;
  const serviceName = options.serviceName ?? "Connexon";
  const logTarget = options.logTarget ?? DEFAULT_LOG_TARGET;
  const onRevoked = options.onRevoked ?? null;
  const generation = options.generation ?? null;
  const agentId = shown(options.agentId);
  const superseded = (): boolean => generation !== null && state.generation !== generation;
  const stopping = (): boolean => state.listenerStop.isSet() || superseded();

  log(
    `Starting the revocation listener for the agent's binding (agent_id=${agentId}, `
    + `binding_id=${bindingId}, server=${serviceName})`,
    "info",
    { target: logTarget },
  );
  if (connectFn === null) {
    log(
      `${serviceName} revocation listener aborted: no connect_fn provided `
      + `(agent_id=${agentId}, binding_id=${bindingId})`,
      "warning",
      { target: logTarget },
    );
    if (!superseded()) {
      state.revoked = true;
      state.lastRefusal = new Error("no_connect_fn_provided");
      state.listenerReady.set();
    }
    return;
  }

  const listenerStarted = performance.now();
  const elapsedMs = (since: number): number => Math.round(performance.now() - since);
  let conn: ListenerConnection | null = null;
  try {
    if (stopping()) return;
    log(
      `${serviceName} revocation listener opening its database connection `
      + `(agent_id=${agentId}, binding_id=${bindingId})`,
      "info",
      { target: logTarget },
    );
    conn = await connectFn();
    if (stopping()) return;
    const connectedMs = elapsedMs(listenerStarted);
    log(
      `${serviceName} revocation listener database connection open, includes credential `
      + `fetch and driver connect (agent_id=${agentId}, binding_id=${bindingId}, `
      + `connect_ms=${connectedMs})`,
      "info",
      { target: logTarget },
    );
    if (!superseded()) state.listenerConn = conn;
    // node-postgres delivers notifications as events rather than a blocking generator, so the
    // handlers attach before LISTEN and the listener waits on `woken` where Python blocks on
    // conn.notifies().
    let wake: () => void = () => undefined;
    const woken = new Promise<void>((resolve) => {
      wake = resolve;
    });
    let failure: unknown = null;
    // Python returns from the notifies() loop on the first match, so a second matching
    // notification in the same batch is never read. The handler stays attached until the
    // connection closes, so it stops itself after the first.
    let finished = false;
    conn.on("notification", (message) => {
      if (finished) return;
      if (stopping()) {
        finished = true;
        wake();
        return;
      }
      if (message.payload === String(bindingId)) {
        finished = true;
        log(
          `${serviceName} binding revoked by notification, this connection is now `
          + `refused (agent_id=${agentId}, bindingId=${bindingId})`,
          "warning",
          { target: logTarget },
        );
        state.revoked = true;
        if (onRevoked) onRevoked();
        wake();
      }
    });
    conn.on("error", (error) => {
      failure = failure ?? error;
      wake();
    });
    conn.on("end", () => {
      if (!stopping()) failure = failure ?? new Error("revocation_listener_connection_ended");
      wake();
    });
    if (stopping()) return;
    const listenStarted = performance.now();
    log(
      `${serviceName} revocation listener issuing LISTEN process_binding_events `
      + `(agent_id=${agentId}, binding_id=${bindingId})`,
      "info",
      { target: logTarget },
    );
    await conn.query("LISTEN process_binding_events");
    const listenMs = elapsedMs(listenStarted);
    if (superseded()) return;
    state.listenerReady.set();
    log(
      `${serviceName} revocation listener active (agent_id=${agentId}, `
      + `bindingId=${bindingId}, connect_ms=${connectedMs}, listen_ms=${listenMs}, `
      + `total_ms=${elapsedMs(listenerStarted)})`,
      "info",
      { target: logTarget },
    );
    await woken;
    if (failure !== null) throw failure;
  } catch (exc: unknown) {
    // The listener is the thread's boundary: any failure from the host's connect function or the
    // connection refuses admission (Python `except Exception`). JavaScript has no BaseException.
    if (!stopping()) {
      log(
        "Process binding revocation listener failed, this connection is now refused "
        + `(agent_id=${agentId}, binding_id=${bindingId}, server=${serviceName}, `
        + `op=listen_for_binding_revocation, error_type='${errorType(exc)}', `
        + `elapsed_ms=${elapsedMs(listenerStarted)}, action=reconnect)`,
        "error",
        { target: logTarget },
      );
      state.revoked = true;
      state.lastRefusal = exc;
      if (onRevoked) onRevoked();
    }
  } finally {
    if (!superseded()) {
      state.listenerConn = null;
      state.listenerReady.set();
    }
    // `with conn_cm as conn` closes the connection on every exit, and Python drops an un-entered
    // connection to the garbage collector. Node has no deterministic collection, so the
    // connection is closed here.
    if (conn !== null) await closeListenerConnection(conn, bindingId, logTarget, "listen_for_binding_revocation");
  }
}

export interface AutoRegisterOptions {
  readonly seat?: string | null;
  /** Accepted and unused, as in pyidentity. */
  readonly projectPath?: string | null;
  /** A log label, never identity evidence. */
  readonly clientName?: string | null;
  readonly serviceName?: string;
  readonly state?: ConnectionBindingState | null;
  readonly parentTransport?: boolean;
  readonly conn?: HostConnection | null;
  readonly atomicWrite?: AtomicWrite | null;
  readonly connectFn?: ConnectFn | null;
  /** A binding row already resolved and attached for this process, skipping the resolver. */
  readonly resolvedVerified?: Row | null;
  readonly logTarget?: string;
  /** Seconds, as in pyidentity. */
  readonly readyTimeout?: number;
  readonly onBound?: ((seatId: string) => void) | null;
}

/**
 * Adopt the process binding established by Synapse; never mint identity.
 */
export async function autoRegister(options: AutoRegisterOptions = {}): Promise<string | null> {
  const seat = options.seat ?? null;
  const client = options.clientName || "unknown";
  const serviceName = options.serviceName ?? "connexon";
  const parentTransport = options.parentTransport ?? true;
  const conn = options.conn ?? null;
  const atomicWrite = options.atomicWrite ?? null;
  // The listener's connection comes from the configured identity host when the caller names none.
  const connectFn = options.connectFn ?? configuredConnectFn();
  const logTarget = options.logTarget ?? DEFAULT_LOG_TARGET;
  const readyTimeout = options.readyTimeout ?? 5.0;
  const onBound = options.onBound ?? null;
  const s = options.state ?? DEFAULT_STATE;
  if (s.seatId) return s.seatId;
  // Each attempt owns a new generation; a listener from an earlier attempt that outlived its
  // stop sees the change and stops without touching this attempt's state.
  s.generation += 1;
  const generation = s.generation;
  let bindingId: number | null = null;
  let resolvedId: string | null = null;
  s.listenerStop.clear();
  s.listenerReady.clear();
  log(
    `Verified process admission requested (server=${serviceName}, client=${client}, pid=${process.pid})`,
    "info",
    { target: logTarget },
  );
  try {
    const verified = options.resolvedVerified ?? await resolveCurrentProcess(serviceName, {
      internalCredential: true,
      parentTransport,
      conn,
      atomicWrite,
    });
    const adoptedId = verified["agent_id"] as string;
    resolvedId = adoptedId;
    if (seat && canonicalize(seat) !== canonicalize(adoptedId)) throw new Error("caller_process_seat_mismatch");
    bindingId = verified["binding_id"] as number;
    const attemptBindingId = bindingId;

    // An unhandled rejection ends a Node process, while an exception in a Python thread only
    // prints a traceback and the thread dies. The listener catches every failure of its own; this
    // record covers one that escapes it.
    s.listenerThread = new ListenerTask(
      listenForBindingRevocation(attemptBindingId, s, {
        connectFn, serviceName, logTarget, generation, agentId: adoptedId,
      })
        .catch((exc: unknown) => {
          log(
            `Process binding revocation listener crashed binding_id=${attemptBindingId} `
            + `op=listen_for_binding_revocation error_type='${errorType(exc)}' action=reconnect`,
            "error",
            { target: logTarget },
          );
        }),
    );
    const waitStarted = performance.now();
    if (!(await s.listenerReady.wait(readyTimeout * 1000))) {
      log(
        `${serviceName} revocation listener did not confirm LISTEN active within timeout `
        + `(agent_id=${adoptedId}, bindingId=${bindingId}, elapsedSeconds=${((performance.now() - waitStarted) / 1000).toFixed(3)}); `
        + "refusing admission",
        "error",
        { target: logTarget },
      );
      await stopListener(s, { bindingId, logTarget });
      throw new Error("revocation_listener_not_confirmed");
    }
    log(
      `${serviceName} revocation listener wait finished `
      + `(agent_id=${adoptedId}, bindingId=${bindingId}, `
      + `waited_ms=${Math.round(performance.now() - waitStarted)}, `
      + `ready_timeout_ms=${Math.round(readyTimeout * 1000)})`,
      "info",
      { target: logTarget },
    );

    if (s.revoked) {
      await stopListener(s, { bindingId, logTarget });
      const refusalExc = (s.lastRefusal ?? new Error("revocation_listener_not_confirmed")) as Error;
      s.lastRefusal = refusalExc;
      const refusalInfo = refusalDetail(refusalExc);
      log(
        `Server refused: ${refusalWords(refusalExc)} (server=${serviceName}, `
        + `client=${client}, agent_id=${adoptedId}, `
        + "operation=adopt_recorded_host, "
        + `errorType='${errorType(refusalExc)}', ${refusalInfo}, pid=${process.pid}, `
        + `ppid=${process.ppid}, expected=launcher_recorded_binding_for_this_pid, `
        + `actual_binding_id=${shown(s.bindingId)}, actual_seat_id='${s.seatId ?? ""}', `
        + "source=connection.ts:autoRegister)",
        "error",
        { target: logTarget },
      );
      return null;
    }

    if (!(await bindingIsOpen(bindingId, { conn, atomicWrite }))) {
      log(
        `${serviceName} binding closed in the resolve-to-listener window `
        + `(agent_id=${adoptedId}, bindingId=${bindingId}); refusing admission`,
        "error",
        { target: logTarget },
      );
      await stopListener(s, { bindingId, logTarget });
      throw new Error("binding_closed_before_listener_confirmed");
    }

    s.bindingId = bindingId;
    s.reservationId = (verified["reservation_id"] as number | undefined) ?? null;
    s.launchToken = verified["lease_token"] as string;
    s.projectPath = verified["project_path"] as string;
    s.seatId = adoptedId;
    s.boundOsPid = process.pid;
    s.lastRefusal = null;
    log(
      `Server attached: agent=${adoptedId} server=${serviceName} `
      + `release=${releaseVersion() || "not reported"} `
      + `client=${client} (bindingId=${bindingId})`,
      "success",
      { target: logTarget },
    );
    if (onBound) onBound(adoptedId);
    return adoptedId;
  } catch (exc: unknown) {
    if (!isHandledFailure(exc)) throw exc;
    await stopListener(s, { bindingId, logTarget });
    s.lastRefusal = exc;
    const refusalInfo = refusalDetail(exc);
    log(
      `Server refused: ${refusalWords(exc)} (server=${serviceName}, `
      + `client=${client}, agent_id=${shown(resolvedId)}, `
      + "operation=adopt_recorded_host, "
      + `errorType='${errorType(exc)}', ${refusalInfo}, pid=${process.pid}, `
      + `ppid=${process.ppid}, expected=launcher_recorded_binding_for_this_pid, `
      + `actual_binding_id=${shown(s.bindingId)}, actual_seat_id='${s.seatId ?? ""}', `
      + "source=connection.ts:autoRegister)",
      "error",
      { target: logTarget },
    );
    return null;
  }
}

export interface GetProcessSeatIdOptions {
  readonly serviceName?: string;
  readonly conn?: HostConnection | null;
  readonly atomicWrite?: AtomicWrite | null;
  readonly connectFn?: ConnectFn | null;
}

/**
 * Return the authenticated or auto-registered process seat identity.
 */
export async function getProcessSeatId(
  state: ConnectionBindingState | null = null,
  options: GetProcessSeatIdOptions = {},
): Promise<string | null> {
  const s = state !== null ? state : DEFAULT_STATE;
  if (s.seatId) return s.seatId;
  return autoRegister({
    serviceName: options.serviceName ?? "connexon",
    state: s,
    conn: options.conn,
    atomicWrite: options.atomicWrite,
    connectFn: options.connectFn,
  });
}
