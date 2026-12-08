/**
 * Process-wide identity host configuration, set once at service startup.
 *
 * Counterpart of py/pyidentity/runtime.py. A service calls initIdentity() once, beside its log
 * setup, with the stored credential name of its identity database. Every operation then runs
 * without the caller passing a database: the module takes its identity host from tspostgres on use
 * (getIdentityHost, one host per stored name) and reads its settings itself. An explicit atomicWrite
 * or conn still composes an operation into the caller's own transaction. The module opens no
 * connection at configuration; the first lease opens one.
 */
import { initLog, declareTarget, log } from "../../tslogger/dist/index.js";
import { getProjectRoot, joinPath } from "../../tspaths/dist/index.js";
import { getIdentityHost } from "../../tspostgres/dist/index.js";
import type { IdentityHost, PostgresSettings } from "../../tspostgres/dist/index.js";
import { fileURLToPath } from "node:url";
import type { AtomicWrite, ConnectFn } from "./types.js";

declareTarget("ident.binding");

/** Every target this module declares. A host opens them into its identity log once (openIdentityLogs). */
export const IDENTITY_LOG_TARGETS: readonly string[] = [
  "ident.binding", "ident.generation", "ident.seat", "ident.reservations",
  "ident.registration", "ident.activation", "ident.labels", "ident.control",
  "ident.lease", "ident.presence", "ident.reclamation",
];

// Targets whose records have a file of their own, beside the identity log: the log name plus this
// suffix. Every other target writes to the identity log itself.
const OWN_FILE_SUFFIX: Readonly<Record<string, string>> = {
  "ident.presence": ".presence",
  "ident.reclamation": ".reclamation",
};

export interface InitIdentityOptions {
  /**
   * An explicit transaction wrapper, used instead of the identity host's. A host that supplies its
   * own database connection passes it here; a service that names a stored credential passes none.
   */
  readonly atomicWrite?: AtomicWrite | null;
  /** An explicit listener connection factory, used instead of the identity host's. */
  readonly connectFn?: ConnectFn | null;
  /** The release this process loaded at startup. Each attachment records it. */
  readonly releaseVersion?: string | null;
  /** The heartbeat age in seconds past which a stored presence counts as expired. */
  readonly activeTtlSeconds?: number | null;
  /** System agent ids the host owns, mapped to their display names; the presence record never announces them. */
  readonly reservedAgents?: Readonly<Record<string, string>>;
  /** Environment variables whose presence marks a test run and suppresses the presence notification, read per call. */
  readonly notifySuppressVariables?: Iterable<string>;
  /** Pool settings applied when the identity host is first created (see tspostgres HostOptions). */
  readonly settings?: Partial<PostgresSettings>;
}

interface Config {
  readonly secretName: string | null;
  readonly atomicWrite: AtomicWrite | null;
  readonly connectFn: ConnectFn | null;
  readonly releaseVersion: string | null;
  readonly activeTtlSeconds: number | null;
  readonly reservedAgents: Readonly<Record<string, string>>;
  readonly notifySuppressVariables: readonly string[];
  readonly settings: Partial<PostgresSettings> | undefined;
}

/** An operation needed the host configuration before initIdentity() ran. */
export class IdentityNotInitialized extends Error {
  constructor(message = "tsidentity is not initialized; call initIdentity() at service startup") {
    super(message);
    this.name = new.target.name;
  }
}

let config: Config | null = null;

/**
 * Configure this process's identity host. Opens no connection. A second call replaces the
 * configuration.
 *
 * secretName: the tssecrets name of the identity database credential. A service names it here and
 * passes no database anywhere else. A host that brings its own connection passes null (or the
 * options alone) with an explicit atomicWrite and connectFn.
 */
export function initIdentity(
  secretName: string | InitIdentityOptions | null = null,
  options: InitIdentityOptions = {},
): void {
  const named = typeof secretName === "string" ? secretName : null;
  const given = typeof secretName === "object" && secretName !== null ? secretName : options;
  if (named !== null && !named.trim()) throw new RangeError("The identity credential name cannot be empty.");
  // py init_identity takes active_ttl_seconds as a required keyword; a service naming its credential
  // fails here, at startup, rather than later in the presence record with a not-initialized refusal.
  if (named !== null && (given.activeTtlSeconds === undefined || given.activeTtlSeconds === null)) {
    throw new TypeError("initIdentity with a stored credential name requires activeTtlSeconds.");
  }
  const replaced = config !== null;
  config = {
    secretName: named,
    atomicWrite: given.atomicWrite ?? null,
    connectFn: given.connectFn ?? null,
    releaseVersion: given.releaseVersion ?? null,
    activeTtlSeconds: given.activeTtlSeconds === undefined || given.activeTtlSeconds === null
      ? null : Math.trunc(given.activeTtlSeconds),
    reservedAgents: { ...(given.reservedAgents ?? {}) },
    notifySuppressVariables: [...(given.notifySuppressVariables ?? [])],
    settings: given.settings,
  };
  log(
    `Identity host configured; replaced=${replaced}; named_credential=${named !== null}; `
    + `atomic_write=${config.atomicWrite !== null}; reserved_agents=${Object.keys(config.reservedAgents).length}; `
    + `release=${config.releaseVersion || "not reported"}`,
    "info",
    { target: "ident.binding" },
  );
}

/** Forget the configuration; the shared identity host is closed by tspostgres closeHosts(). */
export function closeIdentity(): void {
  config = null;
}

/**
 * Open this module's targets into the identity log named logName (for example "axon.identity"); a
 * declared target never opened drops its records. Presence and reclamation records go to their own
 * files, "<logName>.presence" and "<logName>.reclamation"; every other target writes to logName.
 *
 * start is the host's own file (a path, or the file: URL of import.meta.url), whose project supplies
 * the logs folder: the project root's one logs/ folder, or logsDirectory when the host names it
 * from its project_paths. includeBinding is false when the host opens ident.binding itself.
 */
export function openIdentityLogs(
  logName: string,
  options: { readonly start: string; readonly logsDirectory?: string | null; readonly includeBinding?: boolean },
): void {
  if (!logName.trim() || /[\\/]/.test(logName) || logName.endsWith(".log")) {
    throw new RangeError("An identity log name has no path separator and does not end in .log.");
  }
  const start = options.start.startsWith("file:") ? fileURLToPath(options.start) : options.start;
  const directory = options.logsDirectory ?? joinPath(getProjectRoot(start), "logs");
  const includeBinding = options.includeBinding ?? true;
  for (const target of IDENTITY_LOG_TARGETS) {
    if (includeBinding || target !== "ident.binding") {
      initLog(joinPath(directory, `${logName}${OWN_FILE_SUFFIX[target] ?? ""}.log`), false, target);
    }
  }
}

export function isInitialized(): boolean {
  return config !== null;
}

/**
 * The configured identity host (tspostgres IdentityHost), taken on use; the same host per stored
 * name until closeHosts().
 */
export function identityDatabase(): IdentityHost {
  if (config === null) throw new IdentityNotInitialized();
  if (config.secretName === null) {
    throw new IdentityNotInitialized(
      "tsidentity was configured without a stored credential name; call initIdentity(secretName) at service startup",
    );
  }
  return getIdentityHost(config.secretName, config.settings === undefined ? {} : { settings: config.settings });
}

/**
 * The transaction wrapper operations use when the caller supplies neither: the one given to
 * initIdentity, else the named identity host's; null when neither is configured.
 */
export function configuredAtomicWrite(): AtomicWrite | null {
  if (config === null) return null;
  if (config.atomicWrite !== null) return config.atomicWrite;
  // Late binding, as pyidentity's identity_transaction: the host is taken from tspostgres on each
  // call, so a closeHosts() between taking this function and running it reaches the new host.
  return config.secretName !== null ? (work) => identityDatabase().atomicWrite(work) : null;
}

/**
 * The listener connection factory: the one given to initIdentity, else the named identity host's;
 * null when neither is configured.
 */
export function configuredConnectFn(): ConnectFn | null {
  if (config === null) return null;
  if (config.connectFn !== null) return config.connectFn;
  // Late binding, as configuredAtomicWrite: each call takes the host current at that moment.
  return config.secretName !== null ? () => identityDatabase().connectFn() : null;
}

/** The release this process loaded at startup; null when the service named none. */
export function releaseVersion(): string | null {
  return config !== null ? config.releaseVersion : null;
}

/** The heartbeat expiry in seconds: the caller's value, else the one configured with initIdentity. */
export function activeTtlSeconds(value: number | null = null): number {
  if (value !== null) return Math.trunc(value);
  if (config === null || config.activeTtlSeconds === null) throw new IdentityNotInitialized();
  return config.activeTtlSeconds;
}

/** Reserved system agents (id to display name); empty when not initialized. */
export function reservedAgents(): Readonly<Record<string, string>> {
  return config !== null ? config.reservedAgents : {};
}

/** Host-configured environment variables that mark a test run; empty when not initialized. */
export function notifySuppressVariables(): readonly string[] {
  return config !== null ? config.notifySuppressVariables : [];
}
