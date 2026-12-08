import { log } from "../../tslogger/dist/index.js";
import { DatabaseConnectError, errorType } from "./errors.js";
import { LOG_TARGET } from "./log-target.js";
import { ClientPool, PoolClosed, PoolTimeout } from "./pool.js";
import { connectSecretClient } from "./secret-client.js";
export class PooledHost {
    secretName;
    settings;
    #role;
    #label;
    #pool;
    #closed = false;
    constructor(secretName, settings, role) {
        this.secretName = secretName;
        this.settings = settings;
        this.#role = role;
        this.#label = role === "identity" ? "Identity PostgreSQL pool" : "PostgreSQL connection pool";
        log(`Opening ${this.#label} (secret_name=${secretName}, pool_min=${settings.poolMin}, pool_max=${settings.poolMax}, `
            + `connect_timeout_ms=${settings.connectTimeoutMs}); connections open on first lease`, "info", { target: LOG_TARGET });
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
    async lease() {
        try {
            return await this.#pool.lease();
        }
        catch (error) {
            if (error instanceof PoolTimeout) {
                log(`Connection lease rejected because no connection became free in time (secret_name=${this.secretName}; reason=pool_timeout)`, "error", { target: LOG_TARGET });
            }
            else if (error instanceof PoolClosed) {
                log(`Connection lease rejected because the connection pool is closed (secret_name=${this.secretName}; reason=pool_closed)`, "error", { target: LOG_TARGET });
            }
            else if (!(error instanceof DatabaseConnectError)) {
                log(`Connection lease failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "error", { target: LOG_TARGET });
            }
            if (error instanceof DatabaseConnectError)
                throw error;
            throw new DatabaseConnectError();
        }
    }
    /** One direct autocommit connection, never pooled, for LISTEN. The caller closes it. */
    async connectListener() {
        log(`Listener connection requested (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
        const role = "listen";
        const client = await connectSecretClient({
            secretName: this.secretName, role, settings: this.settings, statementTimeout: false,
        });
        // An idle listener the server drops emits 'error'; with no listener that ends the process. The
        // consumer attaches its own handler to act on it, and this one records the class.
        client.on("error", (error) => {
            log(`Listener connection failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "warning", { target: LOG_TARGET });
        });
        client.once("end", () => {
            log(`Listener connection closed (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
        });
        return client;
    }
    /** Close the pool; safe to call more than once. Bounded by the pool timeout. */
    async close() {
        if (this.#closed)
            return;
        this.#closed = true;
        log(`Closing ${this.#label} (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
        try {
            await this.#pool.close(this.settings.poolTimeoutSeconds * 1000);
        }
        catch (error) {
            log(`${this.#label} close failed (secret_name=${this.secretName}; error_type=${errorType(error)})`, "error", { target: LOG_TARGET });
            throw new DatabaseConnectError();
        }
        log(`${this.#label} closed (secret_name=${this.secretName})`, "info", { target: LOG_TARGET });
    }
    get role() {
        return this.#role;
    }
}
