#!/usr/bin/env bash
# redaction.sh - credential redaction applied to every log message.
#
# Port of py/pylogger/redaction.py: the same patterns and the same replacement text,
# so a line redacted in any language logger reads identically. Shapes: GitHub tokens
# (classic and fine-grained), AWS access key ids, Slack tokens, PEM private keys (header
# and body), inline bearer headers, credentials embedded in a URL
# (user:secret@host and the single-field token@host form), and credentials assigned as a
# key=value pair (password, passwd, pwd, secret, token and api_key, bare or quoted, keys
# matched without case, an unterminated quote still masked, the key kept).
#
# KNOWN FALSE POSITIVE, accepted deliberately: the AWS rule matches the vendor's own
# published example key.
#
# Needs GNU sed (-z treats the whole message, newlines included, as one record, which
# the PEM body needs). LC_ALL=C keeps the character classes byte-exact.
#
# Cost: GNU sed compiles the PEM branch's {0,4096} bound into 4096 states, about 0.7 s per
# sed process, while every other expression compiles in about 1.5 ms. redact() therefore
# (1) returns a message that holds no credential trigger without starting sed, and (2) adds
# the PEM branch only when the message holds a private key header. The program a message
# meets is the original alternation minus branches that cannot match it, so the output is
# the same as running the full program.

CMLOG_REDACTED="[REDACTED]"

_CMLOG_RE_TOKENS='gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}'
_CMLOG_RE_PEM='-----BEGIN[ A-Z]*PRIVATE KEY(-----[^-]{0,4096})?'
_CMLOG_RE_BEARER='Bearer[[:space:]]+[A-Za-z0-9._~+/-]{20,}'
# key=value credential: key, separator, then a single-quoted, double-quoted or bare value. The
# first character of the value picks exactly one branch, so POSIX leftmost-longest matching
# gives the same span as Python's leftmost-first. [^\n] stands where Python writes ".".
_CMLOG_RE_KEY_VALUE="(password|passwd|pwd|secret|token|api_key)([[:space:]]*=[[:space:]]*)('(\\\\[^\\n]|[^'\\\\])*'?|\"(\\\\[^\\n]|[^\"\\\\])*\"?|[^[:space:]'\"]+)"

# redact TEXT - print TEXT with credential-shaped substrings replaced by [REDACTED].
# A URL keeps its scheme (and user, for the user:secret form). Idempotent. Trailing
# newlines are preserved.
redact() {
  local LC_ALL=C
  local text="$1" out alternation
  # Each trigger is the literal every redaction rule needs in order to match, so a message
  # holding none of them is returned unchanged. LC_ALL=C makes the globs byte-exact.
  case "$text" in
    *://*|*gh[pousr]_*|*github_pat_*|*AKIA*|*xox[baprs]-*|*-----BEGIN*PRIVATE\ KEY*|*Bearer*|*=*) ;;
    *) printf '%s' "$text"; return 0 ;;
  esac
  alternation="$_CMLOG_RE_TOKENS|$_CMLOG_RE_BEARER"
  if [[ "$text" == *-----BEGIN*PRIVATE\ KEY* ]]; then
    alternation="$_CMLOG_RE_TOKENS|$_CMLOG_RE_PEM|$_CMLOG_RE_BEARER"
  fi
  out="$(printf '%s' "$text" | LC_ALL=C sed -E -z \
    -e 's#([a-zA-Z][a-zA-Z0-9+.-]{0,31}://)([^/[:space:]:@]+):([^/[:space:]@]+)@#\1\2:[REDACTED]@#g' \
    -e 's#([a-zA-Z][a-zA-Z0-9+.-]{0,31}://)[^/[:space:]:@]{20,}@#\1[REDACTED]@#g' \
    -e "s#${_CMLOG_RE_KEY_VALUE}#\\1\\2[REDACTED]#gI" \
    -e "s#(${alternation})#[REDACTED]#g"
    printf x)"
  printf '%s' "${out%x}"
}
