"""Browser log ingestion: the receiving end of tslogger's createBeaconSink.

The tslogger browser entry posts each record as one JSON body (level, context, component,
source, line, target, message, data) with no timestamp. ingest_client_log is the framework-free
body of the endpoint that receives it: the caller owns the route, the JSON decoding and the HTTP
status; this module owns every rule about whether a record may reach a log file and what the
line looks like when it does.

The line is stamped with the server's local time by log() at the moment of ingestion (the one
place the date is converted, through pydates), so no date is converted in the browser and a
client clock is never trusted: a timestamp field in the record is not read.
"""
import json
import re
from dataclasses import dataclass

from .logger import log
from .redaction import redact
from .sanitize import scrub

__all__ = [
    "CLIENT_LOG_CROSS_ORIGIN",
    "CLIENT_LOG_INVALID_LENGTH",
    "CLIENT_LOG_INVALID_LEVEL",
    "CLIENT_LOG_INVALID_RECORD",
    "CLIENT_LOG_MAX_BODY_BYTES",
    "CLIENT_LOG_TOO_LARGE",
    "ClientLogRefusal",
    "check_client_log_request",
    "ingest_client_log",
]

CLIENT_LOG_CROSS_ORIGIN = "client_log_cross_origin"
CLIENT_LOG_TOO_LARGE = "client_log_too_large"
CLIENT_LOG_INVALID_LENGTH = "client_log_invalid_length"
CLIENT_LOG_INVALID_RECORD = "client_log_invalid_record"
CLIENT_LOG_INVALID_LEVEL = "client_log_invalid_level"

# The beacon sink never sends a body above 60000 UTF-16 code units, which is at most
# 180000 UTF-8 bytes; a smaller bound would refuse legitimate non-ASCII records.
CLIENT_LOG_MAX_BODY_BYTES = 180_000
_CONTENT_LENGTH = re.compile(r"[0-9]+")
_ORIGIN = re.compile(r"[A-Za-z][A-Za-z0-9+.\-]*://([!-~]+)")
_MAX_COMPONENT_CHARS = 64
_MAX_MESSAGE_CHARS = 1000
_MAX_DATA_CHARS = 4000
_LEVELS = frozenset({"info", "success", "warning", "error", "verbose", "debug"})
_UNSAFE_COMPONENT_CHARS = re.compile(r"[^A-Za-z0-9._-]")


@dataclass(frozen=True)
class ClientLogRefusal:
    """Why a record was not written: a stable code for the caller's status mapping, and a reason."""

    code: str
    reason: str


def _same_origin(origin: str | None, host: str | None) -> bool:
    """No Origin header (a non-browser client) passes; a present Origin must name the request's Host.

    A present Origin must be exactly scheme://authority, the only form a browser sends, with a
    printable-ASCII authority holding no path, query, fragment or userinfo; it passes when that
    authority equals the Host header (spaces and tabs trimmed), compared without ASCII case.
    """
    if not origin:
        return True
    if not host:
        return False
    match = _ORIGIN.fullmatch(origin)
    if match is None or any(char in "/?#@" for char in match[1]):
        return False
    expected = host.strip(" \t")
    return expected.isascii() and match[1].lower() == expected.lower()


def _json(value: object) -> str:
    """Compact JSON with every character outside printable ASCII escaped, the same in every language."""
    return json.dumps(value, separators=(",", ":"), ensure_ascii=True, default=str)


def _quote(text: str) -> str:
    """One field value as a JSON string literal, so a value cannot run into the next field."""
    return json.dumps(text, ensure_ascii=True)


def _field_text(value: object) -> str:
    """A record field as text: empty when falsy, a string as itself, anything else as JSON."""
    if not value:
        return ""
    return value if isinstance(value, str) else _json(value)


def _bounded(text: str, limit: int) -> str:
    """Cut text to limit characters with a marker naming the full length."""
    if len(text) <= limit:
        return text
    return f"{text[:limit]}...[truncated, {len(text)} chars total]"


def _body_text(text: str, limit: int) -> str:
    """Redact, keep the text inside its record, and bound it with a marker naming the full length."""
    return _bounded(redact(text).replace("]LOG]!>", "]LOG]!\\>"), limit)


def _component(value: object, default: str) -> str:
    """A client component name, safe inside the CMTrace component="..." attribute."""
    if value is None:
        return default
    text = value if isinstance(value, str) else _json(value)
    return _UNSAFE_COMPONENT_CHARS.sub("_", scrub(text))[:_MAX_COMPONENT_CHARS] or default


def _validated(
    record: object, origin: str | None, host: str | None, body_length: int, max_body_bytes: int,
) -> ClientLogRefusal | dict[str, object]:
    """The record as a dict when every rule passes, else the first rule it fails."""
    if not _same_origin(origin, host):
        return ClientLogRefusal(CLIENT_LOG_CROSS_ORIGIN, "client log accepts same-origin posts only")
    if body_length > max_body_bytes:
        return ClientLogRefusal(CLIENT_LOG_TOO_LARGE, "client log record exceeds the size limit")
    if not isinstance(record, dict):
        return ClientLogRefusal(CLIENT_LOG_INVALID_RECORD, "client log record must be a JSON object")
    if not isinstance(record.get("level"), str) or record["level"] not in _LEVELS:
        return ClientLogRefusal(CLIENT_LOG_INVALID_LEVEL, "client log record level is not recognized")
    return record


def _refused(refusal: ClientLogRefusal, origin: str | None, length: str, target: str) -> ClientLogRefusal:
    """Log a refusal at warning on target, naming the code and the scrubbed Origin, never the content."""
    log(
        f"client log record refused code={refusal.code} reason={refusal.reason} "
        f"origin={_quote(scrub(origin or ''))} body_length={length}",
        "warning", target=target,
    )
    return refusal


def check_client_log_request(
    *,
    origin: str | None,
    host: str | None,
    content_length: str | None,
    target: str,
    max_body_bytes: int = CLIENT_LOG_MAX_BODY_BYTES,
) -> ClientLogRefusal | None:
    """Refuse a client log request from its headers, before any of the body is read.

    origin, host and content_length are the request's raw Origin, Host and Content-Length
    headers (None when absent). Rules, checked in this order: same-origin, a Content-Length
    that is present must be a plain decimal byte count, and that count must not exceed
    max_body_bytes. A refusal is logged at warning on target in the same line shape as
    ingest_client_log and returned; None means the caller may read the body.

    A request without Content-Length (a chunked body) passes this check. The caller then reads
    at most max_body_bytes + 1 bytes; when the stream runs past the limit it stops reading and
    calls ingest_client_log(None, ..., body_length=bytes_read), whose size rule refuses the
    request before the record rule is reached.
    """
    if not _same_origin(origin, host):
        refusal = ClientLogRefusal(CLIENT_LOG_CROSS_ORIGIN, "client log accepts same-origin posts only")
    elif content_length is None:
        return None
    elif not _CONTENT_LENGTH.fullmatch(content_length.strip(" \t")):
        refusal = ClientLogRefusal(CLIENT_LOG_INVALID_LENGTH, "client log Content-Length is not a byte count")
    elif int(content_length.strip(" \t")) > max_body_bytes:
        refusal = ClientLogRefusal(CLIENT_LOG_TOO_LARGE, "client log record exceeds the size limit")
    else:
        return None
    return _refused(refusal, origin, _quote(scrub(content_length or "")), target)


def ingest_client_log(
    record: object,
    *,
    origin: str | None,
    host: str | None,
    body_length: int,
    target: str,
    default_component: str,
    max_body_bytes: int = CLIENT_LOG_MAX_BODY_BYTES,
) -> ClientLogRefusal | None:
    """Write one decoded browser record to the log target, or refuse it.

    record is the decoded JSON body; origin and host are the request's Origin and Host headers
    (None when absent); body_length is the raw body size in bytes. Returns None when the record
    was handed to the target, else a ClientLogRefusal whose code the caller maps to a status.
    Rules, checked in this order: same-origin, size, JSON object, known level. A refusal is
    itself logged at warning on target, naming the code and the scrubbed Origin and never the
    record's content.

    An accepted record is redacted, kept inside its own record (CR, LF and the CMTrace
    terminator are escaped), bounded and written with the client's component (restricted to
    letters, digits, dot, underscore and hyphen, else default_component). The client's context,
    source, line and target ride in the message, each as a JSON string literal with every
    character outside printable ASCII escaped (a whole-number line rides bare), so tslogger and
    jslogger write the same text for the same record. The file's level gate still applies: an
    accepted verbose or debug record is dropped unless troubleshooting enabled those levels.

    target must be initialized (or declared) before the call; an unknown target raises
    RuntimeError from log(). Decoding the body is the caller's: a body that is not JSON is
    refused by the caller before this function is reached. A caller that stopped reading a
    body past max_body_bytes passes record=None with the bytes read; the size rule refuses it.
    Callers run check_client_log_request on the headers first, so an oversize or cross-origin
    request is refused before its body is read.
    """
    checked = _validated(record, origin, host, body_length, max_body_bytes)
    if isinstance(checked, ClientLogRefusal):
        return _refused(checked, origin, str(body_length), target)
    message = checked.get("message")
    message_text = "" if message is None else message if isinstance(message, str) else _json(message)
    line = checked.get("line")
    line_text = str(line) if isinstance(line, int) and not isinstance(line, bool) else _quote(
        scrub(_field_text(line)))
    data = checked.get("data")
    data_text = _body_text(_json(data), _MAX_DATA_CHARS) if data else ""
    log(
        f"client log record context={_quote(scrub(_field_text(checked.get('context'))))} "
        f"source={_quote(scrub(_field_text(checked.get('source'))))}:{line_text} "
        f"client_target={_quote(scrub(_field_text(checked.get('target'))))} "
        f"message={_quote(_body_text(message_text, _MAX_MESSAGE_CHARS))}"
        + (f" data={data_text}" if data_text else ""),
        str(checked["level"]), target=target, component=_component(checked.get("component"), default_component),
    )
    return None
