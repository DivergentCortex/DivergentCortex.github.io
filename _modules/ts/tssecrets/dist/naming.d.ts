/** <service>/<purpose>, each side one to three lowercase alphanumeric-hyphen tokens. */
export declare const NAME_PATTERN: RegExp;
/**
 * Return name unchanged when it satisfies the naming policy, else throw InvalidCredentialName.
 * Checked before any backend call, so a malformed name never reaches the Secret Service.
 */
export declare function validateName(name: unknown): string;
