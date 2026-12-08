/**
 * identity-host.ts - the connection supply for tsidentity's host interfaces, a port of
 * py/pypostgres/identity.py IdentityHost.
 *
 * tsidentity owns identity policy and opens no database. This host supplies the two contexts it
 * takes: atomicWrite, one transaction on a pooled connection whose rows are keyed by column name,
 * and connect, one direct autocommit connection for the LISTEN revocation listener. The identity
 * pool is dedicated: it never serves application queries and query pools never serve identity
 * contexts, so a long query lease cannot starve admission.
 *
 * Every database failure inside atomicWrite becomes IdentityHostError carrying the SQLSTATE only,
 * so tsidentity's admission boundary records its refusal, stops the listener and returns without
 * a live LISTEN connection. An error thrown by tsidentity's own work passes through unchanged.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { log } from "../../tslogger/dist/index.js";
import { DatabaseError, IdentityHostError, errorType } from "./errors.js";
import { PooledHost } from "./pooled-host.js";
import { LOG_TARGET } from "./log-target.js";
import { runInTransaction } from "./transaction.js";
export class IdentityHost {
    secretName;
    #core;
    #open = new AsyncLocalStorage();
    constructor(secretName, settings) {
        this.secretName = secretName;
        this.#core = new PooledHost(secretName, settings, "identity");
    }
    /**
     * Run `work` in one transaction tsidentity controls: a clean resolve commits, a throw rolls back.
     * A nested call in the same async context joins the open transaction instead of leasing another
     * connection; the outermost block alone commits or rolls back.
     */
    atomicWrite = async (work) => {
        const current = this.#open.getStore();
        if (current !== undefined) {
            log("Identity transaction joined", "debug", { target: LOG_TARGET });
            return work(current);
        }
        log("Identity transaction lease requested", "debug", { target: LOG_TARGET });
        try {
            const lease = await this.#core.lease();
            const result = await runInTransaction(lease, `secret_name=${this.secretName}; role=identity`, work, (conn, run) => this.#open.run(conn, run));
            log("Identity transaction committed", "debug", { target: LOG_TARGET });
            return result;
        }
        catch (error) {
            if (error instanceof DatabaseError) {
                log(`Identity transaction failed (secret_name=${this.secretName}; error_type=${errorType(error)}; `
                    + `sqlstate=${error.sqlstate ?? "none"}; action=rolled_back_and_raised_identity_host_error)`, "error", { target: LOG_TARGET });
                throw new IdentityHostError(error.sqlstate);
            }
            throw error;
        }
    };
    /** The connection of this host's transaction open in the calling async context, or undefined. */
    currentConnection() {
        return this.#open.getStore();
    }
    /**
     * One direct autocommit connection for a tsidentity LISTEN listener. The listener owns it for
     * the connection's lifetime and closes it; a repeated end() is safe.
     */
    connect = () => this.#core.connectListener();
    /** Same function as connect: the name pypostgres gives it (connect_fn). */
    connectFn = this.connect;
    /** Close the identity pool; safe to call once at service shutdown. */
    close() {
        return this.#core.close();
    }
}
