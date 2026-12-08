/**
 * pooled-host.ts - the pool and listener supply shared by ConnectionHost and IdentityHost.
 *
 * One stored service/purpose name, one bounded pool of pooled connections, one factory for
 * unpooled LISTEN connections. The pool retains the name and never a revealed DSN. This class
 * translates the pool's internal signals to public DatabaseConnectError and logs each outcome with
 * the secret name, so the two hosts differ only in how they present a transaction.
 */
import type { Client } from "pg";
import { log } from "../../tslogger/dist/index.js";
import { DatabaseConnectError, errorType } from "./errors.js";
import { LOG_TARGET } from "./log-target.js";
import { ClientPool, PoolClosed, PoolTimeout } from "./pool.js";
import type { Lease } from "./pool.js";
import { connectSecretClient } from "./secret-client.js";
import type { ConnectionRole } from "./secret-client.js";
import type { PostgresSettings } from "./settings.js";
import type { ListenerClient } from "./types.js";

export class PooledHost {
  readonly secretName: string;
  readonly settings: PostgresSettings;
  readonly #role: "pool" | "identity";
  readonly #label: string;
  readonly #pool: ClientPool;
  #closed = false;

  constructor(secretName: string, settings: PostgresSettings, role: "pool" | "identity") {
    this.secretName = secretName;
    this.settings = settings;
    this.#role = role;
    this.#label = role === "identity" ? "Identity PostgreSQL pool" : "PostgreSQL connection pool";
    log(
      `Opening ${this.#label} (secret_name=${secretName}, pool_min=${settings.poolMin}, pool_max=${settings.poolMax}, `
      + `connect_timeout_ms=${settings.connectTimeoutMs}); connections open on first lease`,
      "info",
      { target: LOG_TARGET },
    );
    this.#pool = new ClientPool({
      min: settings.poolMin,
      max: settings.poolMax,
      timeoutMs: settings.poolTimeoutSeconds * 1000,
      maxIdleMs: settings.poolMaxIdleSeconds * 1000,
      create: () => connectSecretClient({ secretName, role, settings, statementTimeout: true }),
    });
    log(`${this.#label} opened (secret_name=${secretName})`, "success", { target: LOG_TARGET });
  }

  /** Lease one pooled connection, or throw DatabaseConnectError. */
  async lease(): Promise<Lease> {
    try {
      return await this.#pool.lease();
    } catch (error: unknown) {
      if (error instanceof PoolTimeout) {
        log(`Connection lease rejected because no connection became free in time (secret_name=${this.secretName}; reason=pool_timeout)`,
          "error", { target: LOG_TARGET });
      } else if (error instanceof PoolClosed) {
        log(`Connection lease rejected because the connection pool is closed (secret_name=${this.secretName}; reason=pool_closed)`,
          "error", { target: LOG_TARGET });
      } else if (!(error instanceof DatabaseConnectError)) {
        log(`Connection lease failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "error", { target: LOG_TARGET });
      }
      if (error instanceof DatabaseConnectError) throw error;
      throw new DatabaseConnectError();
    }
  }

  /** One direct autocommit connection, never pooled, for LISTEN. The caller closes it. */
  async connectListener(): Promise<ListenerClient> {
    log(`Listener connection requested (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
    const role: ConnectionRole = "listen";
    const client: Client = await connectSecretClient({
      secretName: this.secretName, role, settings: this.settings, statementTimeout: false,
    });
    // An idle listener the server drops emits 'error'; with no listener that ends the process. The
    // consumer attaches its own handler to act on it, and this one records the class.
    client.on("error", (error: Error) => {
      log(`Listener connection failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "warning", { target: LOG_TARGET });
    });
    client.once("end", () => {
      log(`Listener connection closed (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
    });
    return client;
  }

  /** Close the pool; safe to call more than once. Bounded by the pool timeout. */
  async close(): Promise<void> {
    if (this.#closed) return;
    this.#closed = true;
    log(`Closing ${this.#label} (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
    try {
      await this.#pool.close(this.settings.poolTimeoutSeconds * 1000);
    } catch (error: unknown) {
      log(`${this.#label} close failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "error", { target: LOG_TARGET });
      throw new DatabaseConnectError();
    }
    log(`${this.#label} closed (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
  }

  get role(): "pool" | "identity" {
    return this.#role;
  }
}
