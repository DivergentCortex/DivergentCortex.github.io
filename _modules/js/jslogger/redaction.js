// redaction.js - credential redaction, port of py/pylogger/redaction.py (and ts/tslogger
// src/redaction.ts): the same patterns and the same replacement text, so a value redacted in any
// of the three languages reads identically. Shapes: GitHub tokens (classic and fine-grained), AWS
// access key ids, Slack tokens, PEM private keys (header and body), inline bearer headers,
// credentials embedded in a URL (user:secret@host and the single-field token@host form), and
// credentials assigned as a key=value pair (password, passwd, pwd, secret, token and api_key,
// quoted or bare, with an unterminated quote still masked).
//
// KNOWN FALSE POSITIVE, accepted deliberately: the AWS rule matches the vendor's own published
// example key.
"use strict";

const REDACTED = "[REDACTED]";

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

// [^\n] stands where Python writes "." so a CR matches in both.
const KEY_VALUE_CREDENTIAL = new RegExp(
  "(password|passwd|pwd|secret|token|api_key)(\\s*=\\s*)" +
    "(?:'(?:\\\\[^\\n]|[^'\\\\])*'?|\"(?:\\\\[^\\n]|[^\"\\\\])*\"?|[^\\s'\"]+)",
  "gi",
);

// Remove credential-shaped substrings from text, keeping everything else. A URL keeps its scheme
// (and user, for the user:secret form) and a key=value credential keeps its key. Idempotent.
function redact(text) {
  return String(text)
    .replace(URL_CREDENTIAL, (_match, scheme, user) => `${scheme}${user}:${REDACTED}@`)
    .replace(URL_BEARER_USERINFO, (_match, scheme) => `${scheme}${REDACTED}@`)
    .replace(KEY_VALUE_CREDENTIAL, (_match, key, assign) => `${key}${assign}${REDACTED}`)
    .replace(SECRET_VALUE_PATTERNS, REDACTED);
}

module.exports = { REDACTED, redact };
