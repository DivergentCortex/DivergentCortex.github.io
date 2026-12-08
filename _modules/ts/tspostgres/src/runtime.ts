/**
 * runtime.ts - the process-local PostgreSQL registry, a port of py/pypostgres/runtime.py for the
 * connection supply.
 *
 * getConnectionHost and getIdentityHost hold one pooled host per stored credential name, created
 * on first use, so a consumer imports and calls them instead of keeping its own host cache.
 * initConnection names the process's default connection once; getConn, atomicWrite and connect then
 * serve it to any caller without host plumbing. Nothing here opens a connection: a host opens its
 * first physical connection on its first lease.
 */
import { log } from "../../tslogger/dist/index.js";
import { validateName } from "../../tssecrets/dist/index.js";
import { ConnectionHost } from "./connection-host.js";
import { DatabaseConfigurationError, DatabaseConnectError, errorType } from "./errors.js";
import { IdentityHost } from "./identity-host.js";
import { LOG_TARGET } from "./log-target.js";
import { loadSettings } from "./settings.js";
import type { PostgresSettings } from "./settings.js";
import type { Connection, ListenerClient } from "./types.js";

export interface HostOptions {
  /** Applied when the host is first created; later calls return that same host. */
  readonly settings?: Partial<PostgresSettings>;
}

const connectionHosts = new Map<string, ConnectionHost>();
const identityHosts = new Map<string, IdentityHost>();
let defaultConnection: { readonly secretName: string; readonly options: HostOptions } | null = null;

/** A stored credential name in the pysecrets shape, or DatabaseConfigurationError. */
function storedName(secretName: unknown): string {
  try {
    return validateName(typeof secretName === "string" ? secretName.trim() : secretName);
  } catch (error: unknown) {
    log(`Connection arguments rejected (error_type=${errorType(error)}); a stored service/purpose name is required`,
      "error", { target: LOG_TARGET });
    throw new DatabaseConfigurationError();
  }
}

/** The process's general connection host for one stored name, created on first use. */
export function getConnectionHost(secretName: string, options: HostOptions = {}): ConnectionHost {
  const key = storedName(secretName);
  let host = connectionHosts.get(key);
  if (host === undefined) {
    log(`Connection host opening (secret_name=${key})`, "info", { target: LOG_TARGET });
    host = new ConnectionHost(key, loadSettings(options.settings));
    connectionHosts.set(key, host);
    log(`Connection host opened (secret_name=${key})`, "success", { target: LOG_TARGET });
  }
  return host;
}

/** The process's identity host for one stored name, created on first use. */
export function getIdentityHost(secretName: string, options: HostOptions = {}): IdentityHost {
  const key = storedName(secretName);
  let host = identityHosts.get(key);
  if (host === undefined) {
    log(`Identity host opening (secret_name=${key})`, "info", { target: LOG_TARGET });
    host = new IdentityHost(key, loadSettings(options.settings));
    identityHosts.set(key, host);
    log(`Identity host opened (secret_name=${key})`, "success", { target: LOG_TARGET });
  }
  return host;
}

/**
 * Name the process's default connection: its stored credential and pool settings. Opens nothing.
 * A service calls it once at startup; afterwards any code in the process imports getConn,
 * atomicWrite or connect and calls them directly. Calling it again with the same name is a no-op;
 * a different name replaces the default.
 *
 * It writes no log record, as pypostgres init_connection does: a host calls it while its modules
 * load, before its own logging is opened. The host's first connection logs as usual.
 */
export function initConnection(secretName: string, options: HostOptions = {}): void {
  const key = storedName(secretName);
  if (defaultConnection !== null && defaultConnection.secretName === key) return;
  defaultConnection = { secretName: key, options };
}

/** The default connection's host, created on first use. */
export function defaultConnectionHost(): ConnectionHost {
  if (defaultConnection === null) {
    log("Default connection requested before initConnection named a stored credential", "error", { target: LOG_TARGET });
    throw new DatabaseConfigurationError();
  }
  return getConnectionHost(defaultConnection.secretName, defaultConnection.options);
}

/** One transactional connection from the default host: the open atomicWrite one, or a leased one. */
export async function getConn<T>(work: (conn: Connection) => Promise<T>): Promise<T> {
  return defaultConnectionHost().connection(work);
}

/** One transaction on the default host; nested getConn and atomicWrite calls in this context share it. */
export async function atomicWrite<T>(work: (conn: Connection) => Promise<T>): Promise<T> {
  return defaultConnectionHost().atomicWrite(work);
}

/** One direct autocommit connection from the default credential, never pooled, for LISTEN. */
export async function connect(): Promise<ListenerClient> {
  return defaultConnectionHost().connect();
}

/**
 * Close and forget every shared host; the next get call creates a new one. Service shutdown calls
 * this once. Every host is closed even when one fails; the first failure is then thrown. The default
 * connection's name and settings are kept, so it reopens on next use.
 */
export async function closeHosts(): Promise<void> {
  const hosts = [...connectionHosts.values(), ...identityHosts.values()];
  connectionHosts.clear();
  identityHosts.clear();
  const results = await Promise.allSettled(hosts.map((host) => host.close()));
  if (hosts.length > 0) log(`Shared PostgreSQL hosts closed; count=${hosts.length}`, "info", { target: LOG_TARGET });
  if (results.some((result) => result.status === "rejected")) throw new DatabaseConnectError();
}
