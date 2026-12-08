/**
 * transaction.ts - one transaction on one leased connection.
 *
 * The connection a caller's work sees wraps the driver client: every driver failure becomes a
 * DatabaseError carrying the SQLSTATE and nothing else, so no host, address or row value rides
 * out on an error. The original error of the caller's own work is rethrown untouched after the
 * rollback, and a failed ROLLBACK is logged by class and discards the connection without ever
 * replacing that original error.
 */
import type { Client } from "pg";
import { log } from "../../tslogger/dist/index.js";
import { classifyError, errorType, sqlstateOf } from "./errors.js";
import { LOG_TARGET } from "./log-target.js";
import type { Lease } from "./pool.js";
import type { Connection, QueryResult } from "./types.js";

/** The sanitizing wrapper over one driver client; the only Connection implementation. */
export class ClientConnection implements Connection {
  readonly #client: Client;

  constructor(client: Client) {
    this.#client = client;
  }

  async query(text: string, values?: readonly unknown[]): Promise<QueryResult> {
    try {
      const result = await this.#client.query(text, values === undefined ? undefined : [...values]);
      return { rows: result.rows as QueryResult["rows"], rowCount: result.rowCount };
    } catch (error: unknown) {
      throw classifyError(error);
    }
  }
}

/**
 * Run `work` in BEGIN ... COMMIT on the lease's connection and release the lease. `context` is the
 * calling host's secret name and role, for the failure records.
 */
export async function runInTransaction<T>(
  lease: Lease,
  context: string,
  work: (conn: Connection) => Promise<T>,
  register: (conn: Connection, run: () => Promise<T>) => Promise<T>,
): Promise<T> {
  const connection = new ClientConnection(lease.client);
  try {
    await lease.client.query("BEGIN");
  } catch (error: unknown) {
    lease.release(true);
    log(`Transaction could not begin (${context}; error_type=${errorType(error)}; sqlstate=${sqlstateOf(error) ?? "none"})`,
      "error", { target: LOG_TARGET });
    throw classifyError(error);
  }
  let result: T;
  try {
    result = await register(connection, () => work(connection));
  } catch (error: unknown) {
    try {
      await lease.client.query("ROLLBACK");
      lease.release();
    } catch (rollbackError: unknown) {
      lease.release(true);
      log(`Transaction rollback failed, the connection was closed (${context}; error_type=${errorType(rollbackError)})`,
        "warning", { target: LOG_TARGET });
    }
    throw error;
  }
  try {
    await lease.client.query("COMMIT");
  } catch (error: unknown) {
    try {
      await lease.client.query("ROLLBACK");
      lease.release();
    } catch {
      lease.release(true);
    }
    log(`Transaction commit failed (${context}; error_type=${errorType(error)}; sqlstate=${sqlstateOf(error) ?? "none"})`,
      "error", { target: LOG_TARGET });
    throw classifyError(error);
  }
  lease.release();
  return result;
}
