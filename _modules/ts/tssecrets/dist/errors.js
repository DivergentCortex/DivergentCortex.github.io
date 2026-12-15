/**
 * errors.ts - tssecrets exception hierarchy, a port of py/pysecrets/errors.py.
 *
 * Imports nothing from this package. Every message states what was attempted, what blocked it
 * and the next action. No message ever carries a credential value, a prefix of one or its length:
 * callers raise these with the credential NAME only, never the value.
 */
/**
 * Base class for every error this module raises. Catch it to handle any tssecrets failure.
 * No fallback path exists anywhere in this module: every VaultError is a stop, never a signal to
 * substitute a weaker source.
 */
export class VaultError extends Error {
    constructor(message) {
        super(message);
        this.name = new.target.name;
    }
}
// The registry code tserrors classifies every vault failure as.
Object.defineProperty(VaultError, Symbol.for("divergentcortex.errorCode"), { value: "dependency_unavailable" });
/** The credential backend could not be reached: no session bus, no Secret Service, or a timeout. */
export class BackendUnavailable extends VaultError {
}
/** The credential collection is locked. This module never drives an unlock prompt. */
export class CollectionLocked extends VaultError {
}
/** No credential exists under the requested name. */
export class CredentialNotFound extends VaultError {
}
/** The requested name does not satisfy the naming policy; raised before any backend call. */
export class InvalidCredentialName extends VaultError {
}
/**
 * The audit log could not be written. Completes the hierarchy; the logger never raises, so no
 * call site throws it today. It stays available for an audit sink that must treat a failed write
 * as fatal.
 */
export class AuditWriteFailed extends VaultError {
}
