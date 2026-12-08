/**
 * connection-host.ts - general raw-connection supply for services that own their own SQL,
 * a port of py/pypostgres/connection.py ConnectionHost.
 *
 * One pool of transactional connections opened from a stored service/purpose name.
 * connection() leases one connection whose transaction commits when the work resolves and rolls
 * back when it throws. atomicWrite() does the same and makes nested connection() and atomicWrite()
 * calls in the same async context join its transaction, so related writes made through separate
 * calls succeed or fail together.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { log } from "../../tslogger/dist/index.js";
import { PooledHost } from "./pooled-host.js";
import { LOG_TARGET } from "./log-target.js";
import type { PostgresSettings } from "./settings.js";
import { runInTransaction } from "./transaction.js";
import type { AtomicWrite, Connection, ConnectFn, ListenerClient } from "./types.js";

export class ConnectionHost {
  readonly secretName: string;
  readonly #core: PooledHost;
  readonly #open = new AsyncLocalStorage<Connection>();

  constructor(secretName: string, settings: PostgresSettings) {
    this.secretName = secretName;
    this.#core = new PooledHost(secretName, settings, "pool");
  }

  /**
   * Yield the open atomicWrite connection to `work`, or lease a new transactional one that commits
   * when `work` resolves and rolls back when it throws.
   */
  async connection<T>(work: (conn: Connection) => Promise<T>): Promise<T> {
    const current = this.#open.getStore();
    if (current !== undefined) return work(current);
    const lease = await this.#core.lease();
    return runInTransaction(lease, `secret_name=${this.secretName}; role=pool`, work, (_conn, run) => run());
  }

  /**
   * One connection that nested connection() and atomicWrite() calls in this async context share;
   * the outermost block alone commits or rolls back, so callers inside it must not commit.
   */
  readonly atomicWrite: AtomicWrite = async <T>(work: (conn: Connection) => Promise<T>): Promise<T> => {
    const current = this.#open.getStore();
    if (current !== undefined) {
      log("Transaction joined", "debug", { target: LOG_TARGET });
      return work(current);
    }
    const lease = await this.#core.lease();
    return runInTransaction(lease, `secret_name=${this.secretName}; role=pool`, work,
      (conn, run) => this.#open.run(conn, run));
  };

  /** The atomicWrite connection open in the calling async context, or undefined. */
  currentConnection(): Connection | undefined {
    return this.#open.getStore();
  }

  /** One direct autocommit connection, never pooled, for LISTEN or session-level work. The caller closes it. */
  readonly connect: ConnectFn = (): Promise<ListenerClient> => this.#core.connectListener();

  /** Same function as connect: the name pypostgres gives it (connect_fn). */
  readonly connectFn: ConnectFn = this.connect;

  /** Close the pool; safe to call once at service shutdown. */
  close(): Promise<void> {
    return this.#core.close();
  }
}
