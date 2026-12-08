/**
 * Credential redaction applied to every log record before it is written.
 *
 * Port of py/pylogger/redaction.py: the same patterns and the
 * same replacement text, so a line redacted in either language reads identically. Shapes:
 * GitHub tokens (classic and fine-grained), AWS access key ids, Slack tokens, PEM private
 * keys (header and body), inline bearer headers, credentials embedded in a URL
 * (user:secret@host and the single-field token@host form), and credentials assigned as a
 * key=value pair (password, passwd, pwd, secret, token and api_key, quoted or bare, with an
 * unterminated quote still masked).
 *
 * KNOWN FALSE POSITIVE, accepted deliberately: the AWS rule matches the vendor's own
 * published example key.
 */
export declare const REDACTED = "[REDACTED]";
/**
 * Remove credential-shaped substrings from text, keeping everything else.
 *
 * Each match is replaced by REDACTED; a URL keeps its scheme (and user, for the user:secret
 * form) and a key=value credential keeps its key. Idempotent: redacted text is unchanged by a
 * second pass.
 */
export declare function redact(text: string): string;
export declare const UNSERIALIZABLE_DATA = "[unserializable]";
/**
 * Redact every string inside structured record data and return a plain JSON-safe copy.
 * Data that cannot be serialized (circular, throwing getters) comes back as UNSERIALIZABLE_DATA.
 */
export declare function redactData(data: Readonly<Record<string, unknown>>): unknown;
