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
import { runInTransaction } from "./transaction.js";
export class ConnectionHost {
    secretName;
    #core;
    #open = new AsyncLocalStorage();
    constructor(secretName, settings) {
        this.secretName = secretName;
        this.#core = new PooledHost(secretName, settings, "pool");
    }
    /**
     * Yield the open atomicWrite connection to `work`, or lease a new transactional one that commits
     * when `work` resolves and rolls back when it throws.
     */
    async connection(work) {
        const current = this.#open.getStore();
        if (current !== undefined)
            return work(current);
        const lease = await this.#core.lease();
        return runInTransaction(lease, `secret_name=${this.secretName}; role=pool`, work, (_conn, run) => run());
    }
    /**
     * One connection that nested connection() and atomicWrite() calls in this async context share;
     * the outermost block alone commits or rolls back, so callers inside it must not commit.
     */
    atomicWrite = async (work) => {
        const current = this.#open.getStore();
        if (current !== undefined) {
            log("Transaction joined", "debug", { target: LOG_TARGET });
            return work(current);
        }
        const lease = await this.#core.lease();
        return runInTransaction(lease, `secret_name=${this.secretName}; role=pool`, work, (conn, run) => this.#open.run(conn, run));
    };
    /** The atomicWrite connection open in the calling async context, or undefined. */
    currentConnection() {
        return this.#open.getStore();
    }
    /** One direct autocommit connection, never pooled, for LISTEN or session-level work. The caller closes it. */
    connect = () => this.#core.connectListener();
    /** Same function as connect: the name pypostgres gives it (connect_fn). */
    connectFn = this.connect;
    /** Close the pool; safe to call once at service shutdown. */
    close() {
        return this.#core.close();
    }
}
