import { log } from "../../tslogger/dist/index.js";
import { classifyError, errorType, sqlstateOf } from "./errors.js";
import { LOG_TARGET } from "./log-target.js";
/** The sanitizing wrapper over one driver client; the only Connection implementation. */
export class ClientConnection {
    #client;
    constructor(client) {
        this.#client = client;
    }
    async query(text, values) {
        try {
            const result = await this.#client.query(text, values === undefined ? undefined : [...values]);
            return { rows: result.rows, rowCount: result.rowCount };
        }
        catch (error) {
            throw classifyError(error);
        }
    }
}
/**
 * Run `work` in BEGIN ... COMMIT on the lease's connection and release the lease. `context` is the
 * calling host's secret name and role, for the failure records.
 */
export async function runInTransaction(lease, context, work, register) {
    const connection = new ClientConnection(lease.client);
    try {
        await lease.client.query("BEGIN");
    }
    catch (error) {
        lease.release(true);
        log(`Transaction could not begin (${context}; error_type=${errorType(error)}; sqlstate=${sqlstateOf(error) ?? "none"})`, "error", { target: LOG_TARGET });
        throw classifyError(error);
    }
    let result;
    try {
        result = await register(connection, () => work(connection));
    }
    catch (error) {
        try {
            await lease.client.query("ROLLBACK");
            lease.release();
        }
        catch (rollbackError) {
            lease.release(true);
            log(`Transaction rollback failed, the connection was closed (${context}; error_type=${errorType(rollbackError)})`, "warning", { target: LOG_TARGET });
        }
        throw error;
    }
    try {
        await lease.client.query("COMMIT");
    }
    catch (error) {
        try {
            await lease.client.query("ROLLBACK");
            lease.release();
        }
        catch {
            lease.release(true);
        }
        log(`Transaction commit failed (${context}; error_type=${errorType(error)}; sqlstate=${sqlstateOf(error) ?? "none"})`, "error", { target: LOG_TARGET });
        throw classifyError(error);
    }
    lease.release();
    return result;
}
