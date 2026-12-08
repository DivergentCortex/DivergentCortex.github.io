/**
 * naming.ts - credential-name policy and validation, a port of py/pysecrets/naming.py.
 *
 * Secret Service attributes are stored unencrypted and are searchable without unlocking the
 * collection, so the name itself is information. Names describe the SERVICE and PURPOSE only and
 * never encode an identity, an account or a value.
 */
import { InvalidCredentialName } from "./errors.js";
const MAX_SEGMENT_LENGTH = 32;
const MAX_NAME_LENGTH = 64;
/** <service>/<purpose>, each side one to three lowercase alphanumeric-hyphen tokens. */
export const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,2}\/[a-z0-9]+(?:-[a-z0-9]+){0,2}$/;
/**
 * Return name unchanged when it satisfies the naming policy, else throw InvalidCredentialName.
 * Checked before any backend call, so a malformed name never reaches the Secret Service.
 */
export function validateName(name) {
    if (typeof name !== "string" || name.length === 0) {
        throw new InvalidCredentialName("Credential name must be a non-empty string. Attempted: (empty or non-string value). "
            + "Provide a name of the form '<service>/<purpose>'.");
    }
    if (name.length > MAX_NAME_LENGTH) {
        throw new InvalidCredentialName(`Credential name exceeds the ${MAX_NAME_LENGTH}-character limit. Attempted a name `
            + `${name.length} characters long. Shorten it to '<service>/<purpose>' with each side under `
            + `${MAX_SEGMENT_LENGTH} characters.`);
    }
    if (!NAME_PATTERN.test(name)) {
        throw new InvalidCredentialName(`Credential name '${name}' does not match the required '<service>/<purpose>' shape: `
            + "lowercase alphanumeric segments joined by hyphens (at most 3 tokens per side), exactly one "
            + "'/'. Names describe the service and purpose only, never an identity, account or value. "
            + "Rename and retry, e.g. 'github/pat' rather than 'github/pat-personal-main-account'.");
    }
    return name;
}
