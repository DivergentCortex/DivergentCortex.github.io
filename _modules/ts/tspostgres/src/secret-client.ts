/**
 * secret-client.ts - one physical PostgreSQL connection opened from a stored credential NAME.
 *
 * The port of py/pypostgres/postgres.py SecretConnection. The stored name is the only accepted
 * source: the DSN is revealed through tssecrets inside connectSecretClient, handed to the driver
 * and dropped, and no caller can pass one. Every failure on the way (the credential store, the
 * DSN text, the network, the server) is sanitized to DatabaseConnectError before it reaches a
 * caller or a pool, with the exception class and the SQLSTATE or native code in the log and
 * nothing else.
 */
import pg from "pg";
import { getEnv } from "../../tsconfig/dist/index.js";
import { log } from "../../tslogger/dist/index.js";
import { getSecret } from "../../tssecrets/dist/index.js";
import { DatabaseConnectError, errorType, nativeCodeOf, sqlstateOf } from "./errors.js";
import { resolveClientConfig } from "./dsn.js";
import { LOG_TARGET } from "./log-target.js";
import type { PostgresSettings } from "./settings.js";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const { Client } = pg;

/** What a connection is for; it names the connection in pg_stat_activity. */
export type ConnectionRole = "pool" | "identity" | "listen";

/**
 * process-name, pid and role, cut to PostgreSQL's 63 character limit, so pg_stat_activity shows
 * which process owns a connection. A PGAPPNAME the launcher set wins and is returned unchanged.
 */
export function applicationName(role: ConnectionRole): string {
  const configured = (getEnv("PGAPPNAME", "") ?? "").trim();
  if (configured !== "") return configured;
  let processName = "";
  try {
    processName = readFileSync("/proc/self/comm", "utf8").trim();
  } catch {
    processName = "";
  }
  processName = processName || basename(process.argv[1] ?? "") || "node";
  return `${processName}-${process.pid}-${role}`.slice(0, 63);
}

export interface SecretClientRequest {
  readonly secretName: string;
  readonly role: ConnectionRole;
  readonly settings: PostgresSettings;
  /** True for a pooled connection, which carries the statement timeout as a server option. */
  readonly statementTimeout: boolean;
}

/** Open and return one connected client, or throw DatabaseConnectError. */
export async function connectSecretClient(request: SecretClientRequest): Promise<pg.Client> {
  const { secretName, role, settings } = request;
  log(`Creating PostgreSQL connection; secret_name=${secretName}; role=${role}`, "debug", { target: LOG_TARGET });
  let client: pg.Client | undefined;
  try {
    const dsn = await (await getSecret(secretName)).reveal();
    client = new Client(resolveClientConfig(dsn, {
      applicationName: applicationName(role),
      connectTimeoutMs: settings.connectTimeoutMs,
      ...(request.statementTimeout ? { options: `-c statement_timeout=${settings.statementTimeoutMs}` } : {}),
    }));
    await client.connect();
  } catch (error: unknown) {
    if (client !== undefined) {
      try {
        await client.end();
      } catch {
        // The connection never opened; there is nothing further to release.
      }
    }
    const sqlstate = sqlstateOf(error);
    const native = nativeCodeOf(error);
    log(
      `Database connection creation failed; secret_name=${secretName}; role=${role}; error_type=${errorType(error)}`
      + `${sqlstate !== null ? `; sqlstate=${sqlstate}` : ""}${native !== null ? `; native_code=${native}` : ""}`,
      "error",
      { target: LOG_TARGET },
    );
    throw new DatabaseConnectError(sqlstate);
  }
  log(`PostgreSQL connection created; secret_name=${secretName}; role=${role}`, "info", { target: LOG_TARGET });
  return client;
}
