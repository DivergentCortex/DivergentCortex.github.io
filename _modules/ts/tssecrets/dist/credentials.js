/**
 * credentials.ts - the Secret handle and get/set/list/remove orchestration, a port of
 * py/pysecrets/credentials.py.
 *
 * Every public function: validate the name, audit the attempt, call the backend, audit the
 * outcome, return or raise. No fallback on backend failure anywhere in this file:
 * BackendUnavailable, CollectionLocked, CredentialNotFound and InvalidCredentialName always
 * propagate to the caller.
 *
 * Node differences from Python, stated rather than hidden: every call is async because the
 * Secret Service is reached over D-Bus; JavaScript has no operator hook for ==, so the equality
 * oracle pysecrets closes cannot be, and a Secret is a frozen object whose only property access is
 * name, metadata and reveal(); and a JavaScript string cannot be zeroed, so reveal() returns a
 * plain string and zeroes only the byte buffer it was decoded from.
 */
import { inspect } from "node:util";
import { audit, captureCaller } from "./audit.js";
import { CredentialNotFound, InvalidCredentialName } from "./errors.js";
import { validateName } from "./naming.js";
import { SecretServiceBackend } from "./secretservice.js";
let backendInstance = null;
function getBackend() {
    backendInstance ??= new SecretServiceBackend();
    return backendInstance;
}
/**
 * Replace the credential backend for this process, or restore the Secret Service backend with
 * null. The seam for tests and for an alternate store; production code never calls it.
 */
export function setBackend(backend) {
    backendInstance = backend;
}
function elapsedMs(start) {
    return Math.round(performance.now() - start);
}
/** A handle to a stored credential. Never holds the raw value. */
export class Secret {
    #name;
    #metadata;
    #backend;
    constructor(name, metadata, backend) {
        this.#name = name;
        this.#metadata = metadata;
        this.#backend = backend;
        Object.freeze(this);
    }
    get name() {
        return this.#name;
    }
    get metadata() {
        return { ...this.#metadata };
    }
    /** The ONE materialization point. Audited. Re-fetches from the backend on every call. */
    async reveal() {
        const caller = captureCaller();
        const start = performance.now();
        audit({ event: "reveal", name: this.#name, outcome: "attempt", caller });
        let raw;
        try {
            raw = await this.#backend.get(this.#name);
        }
        catch (error) {
            audit({ event: "reveal", name: this.#name, outcome: "error", caller, detail: errorClass(error) });
            throw error;
        }
        try {
            return raw.toString("utf8");
        }
        finally {
            raw.fill(0);
            audit({ event: "reveal", name: this.#name, outcome: "success", caller, durationMs: elapsedMs(start) });
        }
    }
    toString() {
        return `<Secret ${this.#name} REDACTED>`;
    }
    toJSON() {
        return this.toString();
    }
    [Symbol.toPrimitive]() {
        return this.toString();
    }
    [inspect.custom]() {
        return this.toString();
    }
}
function errorClass(error) {
    return error instanceof Error ? error.constructor.name : typeof error;
}
/** Validate a name and audit a rejection. Every public function validates through here. */
function validated(name, caller) {
    try {
        return validateName(name);
    }
    catch (error) {
        if (error instanceof InvalidCredentialName) {
            audit({ event: "name_rejected", name: "*", outcome: "invalid_name", caller });
        }
        throw error;
    }
}
/** A Secret handle for name. ALWAYS throws CredentialNotFound when name does not exist. */
export async function getSecret(name) {
    const caller = captureCaller();
    const start = performance.now();
    const normalized = validated(name, caller);
    audit({ event: "lookup_attempt", name: normalized, outcome: "attempt", caller });
    const backend = getBackend();
    let match;
    try {
        match = await backend.lookup(normalized);
    }
    catch (error) {
        audit({ event: "lookup_attempt", name: normalized, outcome: "error", caller, detail: errorClass(error) });
        throw error;
    }
    if (match === null) {
        audit({ event: "lookup_miss", name: normalized, outcome: "not_found", caller, durationMs: elapsedMs(start) });
        throw new CredentialNotFound(`Attempted to look up credential '${normalized}'. Blocked by: no credential exists under that name. `
            + "Store it first with setSecret().");
    }
    audit({ event: "lookup_hit", name: normalized, outcome: "success", caller, durationMs: elapsedMs(start) });
    return new Secret(normalized, match, backend);
}
/** Store value under name. No fallback: any backend failure throws. */
export async function setSecret(name, value, metadata = {}) {
    const caller = captureCaller();
    const start = performance.now();
    const normalized = validated(name, caller);
    audit({ event: "set", name: normalized, outcome: "attempt", caller });
    const bytes = Buffer.from(value, "utf8");
    try {
        await getBackend().set(normalized, bytes, { ...metadata });
    }
    catch (error) {
        audit({ event: "set", name: normalized, outcome: "error", caller, detail: errorClass(error) });
        throw error;
    }
    finally {
        bytes.fill(0);
    }
    audit({ event: "set", name: normalized, outcome: "success", caller, durationMs: elapsedMs(start) });
}
/** Names and metadata for every stored credential. Never a value. */
export async function listSecrets() {
    const caller = captureCaller();
    audit({ event: "lookup_attempt", name: "*", outcome: "attempt", caller });
    let entries;
    try {
        entries = await getBackend().list();
    }
    catch (error) {
        audit({ event: "lookup_attempt", name: "*", outcome: "error", caller, detail: errorClass(error) });
        throw error;
    }
    audit({ event: "lookup_attempt", name: "*", outcome: "success", caller, detail: `count=${entries.length}` });
    return entries;
}
/** Remove the credential stored under name. No fallback on failure. */
export async function removeSecret(name) {
    const caller = captureCaller();
    const normalized = validated(name, caller);
    audit({ event: "remove", name: normalized, outcome: "attempt", caller });
    try {
        await getBackend().remove(normalized);
    }
    catch (error) {
        audit({ event: "remove", name: normalized, outcome: "error", caller, detail: errorClass(error) });
        throw error;
    }
    audit({ event: "remove", name: normalized, outcome: "success", caller });
}
