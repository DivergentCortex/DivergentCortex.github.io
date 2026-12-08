/**
 * secretservice.ts - the Secret Service (gnome-keyring) backend, a port of
 * py/pysecrets/backends/secretservice.py.
 *
 * Reads and writes the same store pysecrets does: the default collection, items carrying the
 * attributes application=cortex-fleet and name=<service/purpose>. Each operation opens its own
 * bounded session-bus connection and closes it, so the module holds no long-lived socket and no
 * value between calls.
 *
 * This file never calls Collection.Unlock or Item.Unlock: org.freedesktop.Secret.Service.Unlock
 * has no no-prompt form, and driving its Prompt is the hang the module refuses. A locked
 * collection raises CollectionLocked at once.
 *
 * Never logs. Never prints. It raises, and credentials.ts audits. Error messages carry the
 * credential name and a D-Bus error name or class name, never an error text or a value.
 */
import { DBusError, Variant } from "dbus-next";
import { DbusConnection, failureClass } from "./dbus-connection.js";
import { BackendUnavailable, CollectionLocked, CredentialNotFound, VaultError } from "./errors.js";
import { DhClientKeys, SESSION_ALGORITHM, decryptValue, encryptValue } from "./session-crypto.js";
export const APPLICATION = "cortex-fleet";
const SERVICE = "org.freedesktop.secrets";
const SERVICE_PATH = "/org/freedesktop/secrets";
const SERVICE_IFACE = "org.freedesktop.Secret.Service";
const COLLECTION_IFACE = "org.freedesktop.Secret.Collection";
const ITEM_IFACE = "org.freedesktop.Secret.Item";
const PROPERTIES_IFACE = "org.freedesktop.DBus.Properties";
const NO_OBJECT = "/";
const CONTENT_TYPE = "text/plain; charset=utf8";
const DEFAULT_TIMEOUT_MS = 10_000;
export class SecretServiceBackend {
    name = "secretservice";
    #timeoutMs;
    constructor(options = {}) {
        this.#timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    }
    async available() {
        try {
            await this.#withContext("probe the Secret Service", async (context) => {
                await this.#raiseIfLocked(context, "probe the Secret Service");
            });
            return true;
        }
        catch {
            return false;
        }
    }
    async get(name) {
        const operation = `read credential '${name}'`;
        return this.#withSession(operation, async (context) => {
            await this.#raiseIfLocked(context, operation);
            const item = await this.#findItem(context, name);
            if (item === null) {
                throw new CredentialNotFound(`Attempted to read credential '${name}'. Blocked by: no item exists under that name. Store it first with setSecret().`);
            }
            const body = await context.connection.call(SERVICE, item, ITEM_IFACE, "GetSecret", "o", [context.session]);
            const secret = body[0];
            return decryptValue(context.key, secret[1], secret[2]);
        });
    }
    async set(name, value, metadata) {
        const operation = `store credential '${name}'`;
        await this.#withSession(operation, async (context) => {
            await this.#raiseIfLocked(context, operation);
            const encrypted = encryptValue(context.key, value);
            const attributes = { ...metadata, application: APPLICATION, name };
            const body = await context.connection.call(SERVICE, context.collection, COLLECTION_IFACE, "CreateItem", "a{sv}(oayays)b", [
                {
                    "org.freedesktop.Secret.Item.Label": new Variant("s", `${APPLICATION}:${name}`),
                    "org.freedesktop.Secret.Item.Attributes": new Variant("a{ss}", attributes),
                },
                [context.session, encrypted.iv, encrypted.ciphertext, CONTENT_TYPE],
                true,
            ]);
            if (body[1] !== NO_OBJECT)
                throw this.#locked(operation);
        });
    }
    async list() {
        const operation = "list stored credentials";
        return this.#withContext(operation, async (context) => {
            const items = await this.#search(context, { application: APPLICATION });
            const entries = [];
            for (const item of items) {
                entries.push(await this.#entry(context, item));
            }
            return entries;
        });
    }
    async lookup(name) {
        const operation = `look up credential '${name}'`;
        return this.#withContext(operation, async (context) => {
            const item = await this.#findItem(context, name);
            return item === null ? null : this.#entry(context, item);
        });
    }
    async remove(name) {
        const operation = `remove credential '${name}'`;
        await this.#withContext(operation, async (context) => {
            await this.#raiseIfLocked(context, operation);
            const item = await this.#findItem(context, name);
            if (item === null) {
                throw new CredentialNotFound(`Attempted to remove credential '${name}'. Blocked by: no item exists under that name.`);
            }
            const body = await context.connection.call(SERVICE, item, ITEM_IFACE, "Delete");
            if (body[0] !== NO_OBJECT)
                throw this.#locked(operation);
        });
    }
    #locked(operation) {
        return new CollectionLocked(`Attempted to ${operation}. Blocked by: the collection is locked or an unlock prompt was required `
            + "and this backend never drives an unlock prompt. Unlock the collection interactively (log in graphically) and retry.");
    }
    /** Map any failure to the VaultError hierarchy; a VaultError already is one. */
    #translate(operation, error) {
        if (error instanceof VaultError)
            return error;
        if (error instanceof DBusError) {
            if (error.type === "org.freedesktop.Secret.Error.IsLocked")
                return this.#locked(operation);
            if (error.type === "org.freedesktop.Secret.Error.NoSuchObject") {
                return new CredentialNotFound(`Attempted to ${operation}. Blocked by: ${error.type}.`);
            }
        }
        return new BackendUnavailable(`Attempted to ${operation}. Blocked by: ${failureClass(error)}.`);
    }
    async #withContext(operation, work) {
        let connection;
        try {
            connection = await DbusConnection.open(this.#timeoutMs);
            const body = await connection.call(SERVICE, SERVICE_PATH, SERVICE_IFACE, "ReadAlias", "s", ["default"]);
            const collection = body[0];
            if (typeof collection !== "string" || collection === NO_OBJECT) {
                throw new BackendUnavailable(`Attempted to ${operation}. Blocked by: the Secret Service has no default collection. `
                    + "Confirm a default collection exists and the daemon owns org.freedesktop.secrets.");
            }
            return await work({ connection, collection });
        }
        catch (error) {
            throw this.#translate(operation, error);
        }
        finally {
            connection?.close();
        }
    }
    async #withSession(operation, work) {
        return this.#withContext(operation, async (context) => {
            const keys = new DhClientKeys();
            const body = await context.connection.call(SERVICE, SERVICE_PATH, SERVICE_IFACE, "OpenSession", "sv", [SESSION_ALGORITHM, new Variant("ay", keys.publicKey)]);
            const output = body[0];
            const session = body[1];
            if (typeof session !== "string" || !Buffer.isBuffer(output.value)) {
                throw new BackendUnavailable(`Attempted to ${operation}. Blocked by: the Secret Service refused the encrypted session.`);
            }
            return work({ ...context, session, key: keys.deriveKey(output.value) });
        });
    }
    async #raiseIfLocked(context, operation) {
        const body = await context.connection.call(SERVICE, context.collection, PROPERTIES_IFACE, "Get", "ss", [COLLECTION_IFACE, "Locked"]);
        if (body[0].value === true)
            throw this.#locked(operation);
    }
    async #search(context, attributes) {
        const body = await context.connection.call(SERVICE, context.collection, COLLECTION_IFACE, "SearchItems", "a{ss}", [attributes]);
        return body[0];
    }
    async #findItem(context, name) {
        const items = await this.#search(context, { application: APPLICATION, name });
        return items[0] ?? null;
    }
    async #entry(context, item) {
        const body = await context.connection.call(SERVICE, item, PROPERTIES_IFACE, "Get", "ss", [ITEM_IFACE, "Attributes"]);
        const attributes = body[0].value;
        return { name: attributes["name"] ?? "", rotated: attributes["rotated"] ?? null };
    }
}
