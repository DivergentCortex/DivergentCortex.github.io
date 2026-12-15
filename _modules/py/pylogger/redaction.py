"""Credential redaction applied to every log record before it is written.

Every project that logs through pylogger gets the patterns and the replacement text
with no caller opt-in.
Shapes covered: GitHub tokens (classic and fine-grained), AWS access key ids, Slack
tokens, PEM private keys (header and body), inline bearer headers, credentials
embedded in a URL (user:secret@host and the single-field token@host form), and
credentials assigned as a key=value pair (password, passwd, pwd, secret, token and
api_key, quoted or bare, with an unterminated quote still masked).

KNOWN FALSE POSITIVE, accepted deliberately: the AWS rule matches the vendor's own
published example key. A log line holding it shows [REDACTED] in its place.
"""

import re

__all__ = ["REDACTED", "redact"]

REDACTED = "[REDACTED]"

# Redact on the shape of the value, whatever key or sentence carried it.
_SECRET_VALUE_PATTERNS = re.compile(
    r"""(
        gh[pousr]_[A-Za-z0-9]{16,}      # classic GitHub tokens: ghp_, gho_, ghu_, ghs_, ghr_
      | github_pat_[A-Za-z0-9_]{20,}    # fine-grained GitHub PATs
      | AKIA[0-9A-Z]{16}                # AWS access key id
      | xox[baprs]-[A-Za-z0-9-]{10,}    # Slack tokens
      | -----BEGIN[ A-Z]*PRIVATE\ KEY(?:-----[^-]{0,4096})?   # PEM private key: header AND body (up to the next dash)
      | Bearer\s+[A-Za-z0-9._~+/-]{20,} # inline bearer headers
    )""",
    re.VERBOSE,
)

# Credentials embedded in a remote URL, "https://user:TOKEN@host/repo". The scheme is
# bounded (a letter and at most _SCHEME_TAIL_MAX more characters) so matching stays
# linear: unbounded, a long unbroken alphanumeric run retried the scheme from every
# position (redact("a" * 80_000) took seconds). A scheme longer than the bound still
# matches on its last 32 characters, and the substitution puts the text before them
# back as it was.
_SCHEME_TAIL_MAX = 31
_SCHEME = r"[a-zA-Z][a-zA-Z0-9+.\-]{0," + str(_SCHEME_TAIL_MAX) + r"}://"
_URL_CREDENTIAL = re.compile(
    r"(?P<scheme>" + _SCHEME + r")(?P<user>[^/\s:@]+):(?P<secret>[^/\s@]+)@"
)

# The single-field form, "https://<token>@host", with no colon. It cannot match any
# userinfo ("https://username@github.com/x" carries no secret); length is the
# discriminator. A heuristic, wrong at the margins in both directions, applied because
# a live credential in a log costs more than a long username rendered unreadable.
_MIN_USERINFO_SECRET_CHARS = 20
_URL_BEARER_USERINFO = re.compile(
    r"(?P<scheme>" + _SCHEME + r")(?P<secret>[^/\s:@]{" + str(_MIN_USERINFO_SECRET_CHARS) + r",})@"
)

# Credentials assigned as a key=value pair whose value has no credential shape of its
# own: the libpq conninfo form ("password=..."), DSN and assignment forms, with the value
# bare or single- or double-quoted. The key and separator stay so the line remains
# diagnosable; only the value is masked. Keys match case-insensitively so PASSWORD= and
# Password= are caught too. The closing quote is optional, so a quoted value truncated
# upstream is still masked rather than leaking because its quote never arrived.
_KEY_VALUE_CREDENTIAL = re.compile(
    r"""(?i)
    (?P<key>password|passwd|pwd|secret|token|api_key)
    (?P<assign>\s*=\s*)
    (?:
        '(?P<single>(?:\\.|[^'\\])*)'?
      | "(?P<double>(?:\\.|[^"\\])*)"?
      | (?P<bare>[^\s'"]+)
    )
    """,
    re.VERBOSE,
)


def _mask_key_value(match: re.Match[str]) -> str:
    return f"{match.group('key')}{match.group('assign')}{REDACTED}"


def redact(text: str) -> str:
    """Remove credential-shaped substrings from text, keeping everything else.

    Each match is replaced by REDACTED. A URL keeps its scheme (and user, for the
    user:secret form) and a key=value credential keeps its key, so the line stays
    diagnosable. Idempotent: redacted text is unchanged by a second pass.
    """
    without_url_creds = _URL_CREDENTIAL.sub(
        lambda match: f"{match.group('scheme')}{match.group('user')}:{REDACTED}@", text
    )
    without_bearer = _URL_BEARER_USERINFO.sub(
        lambda match: f"{match.group('scheme')}{REDACTED}@", without_url_creds
    )
    without_assignments = _KEY_VALUE_CREDENTIAL.sub(_mask_key_value, without_bearer)
    return _SECRET_VALUE_PATTERNS.sub(REDACTED, without_assignments)
