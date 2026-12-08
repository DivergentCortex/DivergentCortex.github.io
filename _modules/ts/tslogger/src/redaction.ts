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

export const REDACTED = "[REDACTED]";

const SECRET_VALUE_PATTERNS = new RegExp(
  "(?:" +
    "gh[pousr]_[A-Za-z0-9]{16,}" +
    "|github_pat_[A-Za-z0-9_]{20,}" +
    "|AKIA[0-9A-Z]{16}" +
    "|xox[baprs]-[A-Za-z0-9-]{10,}" +
    "|-----BEGIN[ A-Z]*PRIVATE KEY(?:-----[^-]{0,4096})?" +
    "|Bearer\\s+[A-Za-z0-9._~+/-]{20,}" +
    ")",
  "g",
);

// The scheme is bounded (a letter and at most 31 more characters) so matching stays linear.
const SCHEME = "[a-zA-Z][a-zA-Z0-9+.\\-]{0,31}://";
const URL_CREDENTIAL = new RegExp("(" + SCHEME + ")([^/\\s:@]+):([^/\\s@]+)@", "g");
const URL_BEARER_USERINFO = new RegExp("(" + SCHEME + ")([^/\\s:@]{20,})@", "g");

// A credential assigned as key=value whose value has no shape of its own (libpq conninfo, DSN and
// assignment forms), bare or single- or double-quoted, keys matched without case. The key and
// separator stay; only the value is masked. The closing quote is optional so a value truncated
// upstream is still masked. [^\n] stands where Python writes "." so a CR matches in both.
const KEY_VALUE_CREDENTIAL = new RegExp(
  "(password|passwd|pwd|secret|token|api_key)(\\s*=\\s*)" +
    "(?:'(?:\\\\[^\\n]|[^'\\\\])*'?|\"(?:\\\\[^\\n]|[^\"\\\\])*\"?|[^\\s'\"]+)",
  "gi",
);

/**
 * Remove credential-shaped substrings from text, keeping everything else.
 *
 * Each match is replaced by REDACTED; a URL keeps its scheme (and user, for the user:secret
 * form) and a key=value credential keeps its key. Idempotent: redacted text is unchanged by a
 * second pass.
 */
export function redact(text: string): string {
  const withoutUrlCredentials = text.replace(
    URL_CREDENTIAL,
    (_match, scheme: string, user: string) => `${scheme}${user}:${REDACTED}@`,
  );
  const withoutBearer = withoutUrlCredentials.replace(
    URL_BEARER_USERINFO,
    (_match, scheme: string) => `${scheme}${REDACTED}@`,
  );
  const withoutAssignments = withoutBearer.replace(
    KEY_VALUE_CREDENTIAL,
    (_match, key: string, assign: string) => `${key}${assign}${REDACTED}`,
  );
  return withoutAssignments.replace(SECRET_VALUE_PATTERNS, REDACTED);
}

export const UNSERIALIZABLE_DATA = "[unserializable]";

/**
 * Redact every string inside structured record data and return a plain JSON-safe copy.
 * Data that cannot be serialized (circular, throwing getters) comes back as UNSERIALIZABLE_DATA.
 */
export function redactData(data: Readonly<Record<string, unknown>>): unknown {
  try {
    return JSON.parse(JSON.stringify(data, (_key, value: unknown) => {
      if (typeof value === "string") return redact(value);
      if (typeof value === "bigint") return redact(value.toString());
      return value;
    }));
  } catch {
    return UNSERIALIZABLE_DATA;
  }
}
