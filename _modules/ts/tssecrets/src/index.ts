/**
 * Canonical TypeScript secrets module, the native Node counterpart of py/pysecrets.
 *
 * Reads and writes the same Secret Service store by <service>/<purpose> name and returns a
 * revealable Secret handle that never holds or logs a value.
 * Counterpart: py/pysecrets/__init__.py
 */
export { Secret, getSecret, listSecrets, removeSecret, setBackend, setSecret } from "./credentials.js";
export type { SecretMetadata } from "./credentials.js";
export type { SecretBackend, SecretEntry } from "./backend.js";
export {
  AuditWriteFailed,
  BackendUnavailable,
  CollectionLocked,
  CredentialNotFound,
  InvalidCredentialName,
  VaultError,
} from "./errors.js";
export { NAME_PATTERN, validateName } from "./naming.js";
export { SecretServiceBackend } from "./secretservice.js";
export type { SecretServiceOptions } from "./secretservice.js";
export { AUDIT_TARGET } from "./audit.js";
