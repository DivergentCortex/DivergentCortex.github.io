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
import type { SecretBackend, SecretEntry } from "./backend.js";
/**
 * Replace the credential backend for this process, or restore the Secret Service backend with
 * null. The seam for tests and for an alternate store; production code never calls it.
 */
export declare function setBackend(backend: SecretBackend | null): void;
/** The metadata a Secret exposes: name and rotation date, exactly what pysecrets' listing carries. */
export type SecretMetadata = SecretEntry;
/** A handle to a stored credential. Never holds the raw value. */
export declare class Secret {
    #private;
    constructor(name: string, metadata: SecretMetadata, backend: SecretBackend);
    get name(): string;
    get metadata(): SecretMetadata;
    /** The ONE materialization point. Audited. Re-fetches from the backend on every call. */
    reveal(): Promise<string>;
    toString(): string;
    toJSON(): string;
    [Symbol.toPrimitive](): string;
    [inspect.custom](): string;
}
/** A Secret handle for name. ALWAYS throws CredentialNotFound when name does not exist. */
export declare function getSecret(name: string): Promise<Secret>;
/** Store value under name. No fallback: any backend failure throws. */
export declare function setSecret(name: string, value: string, metadata?: Readonly<Record<string, string>>): Promise<void>;
/** Names and metadata for every stored credential. Never a value. */
export declare function listSecrets(): Promise<SecretEntry[]>;
/** Remove the credential stored under name. No fallback on failure. */
export declare function removeSecret(name: string): Promise<void>;
