/**
 * Browser log ingestion: the receiving end of createBeaconSink, port of py/pylogger/client_log.py.
 *
 * ingestClientLog is the framework-free body of the endpoint that receives a beacon record:
 * the caller owns the route, the JSON decoding and the HTTP status; this module owns every rule
 * about whether a record may reach a log file and what the line looks like when it does.
 * checkClientLogRequest applies the origin and size rules to the request headers before any of
 * the body is read. Both write the same text pylogger writes for the same input; the shared
 * cases in tests/client_log_cases.json hold all three languages to it.
 *
 * The line is stamped with the server's local time by log() at ingestion; a timestamp field in
 * the record is never read, so a client clock is never trusted.
 */
import { isTargetKnown, log } from "./logger.js";
import { redact } from "./redaction.js";
import { boundText, scrub } from "./sanitize.js";

export const CLIENT_LOG_CROSS_ORIGIN = "client_log_cross_origin";
export const CLIENT_LOG_TOO_LARGE = "client_log_too_large";
export const CLIENT_LOG_INVALID_LENGTH = "client_log_invalid_length";
export const CLIENT_LOG_INVALID_RECORD = "client_log_invalid_record";
export const CLIENT_LOG_INVALID_LEVEL = "client_log_invalid_level";

// The beacon sink never sends a body above 60000 UTF-16 code units, which is at most
// 180000 UTF-8 bytes; a smaller bound would refuse legitimate non-ASCII records.
export const CLIENT_LOG_MAX_BODY_BYTES = 180_000;

const MAX_COMPONENT_CHARS = 64;
const MAX_MESSAGE_CHARS = 1000;
const MAX_DATA_CHARS = 4000;
const LEVELS = new Set(["info", "success", "warning", "error", "verbose", "debug"]);
const UNSAFE_COMPONENT_CHARS = /[^A-Za-z0-9._-]/gu;
const ORIGIN = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/([!-~]+)$/;
const CONTENT_LENGTH = /^[0-9]+$/;
const NON_PRINTABLE_ASCII = /[\u007f-￿]/g;

/** Why a record was not written: a stable code for the caller's status mapping, and a reason. */
export interface ClientLogRefusal {
  readonly code: string;
  readonly reason: string;
}

export interface ClientLogRequest {
  /** Origin header, null or undefined when absent. */
  origin?: string | null;
  /** Host header, null or undefined when absent. */
  host?: string | null;
  /** Log target the refusal or record is written to; it must be opened or declared. */
  target: string;
  /** Size limit in bytes; CLIENT_LOG_MAX_BODY_BYTES when omitted. */
  maxBodyBytes?: number;
}

export interface ClientLogCheck extends ClientLogRequest {
  /** Raw Content-Length header, null or undefined when absent. */
  contentLength?: string | null;
}

export interface ClientLogIngest extends ClientLogRequest {
  /** Raw body size in bytes, or the bytes read when a bounded read stopped past the limit. */
  bodyLength: number;
  /** Component written when the record names none or only unsafe characters. */
  defaultComponent: string;
}

function refusal(code: string, reason: string): ClientLogRefusal {
  return Object.freeze({ code, reason });
}

const CROSS_ORIGIN = () => refusal(CLIENT_LOG_CROSS_ORIGIN, "client log accepts same-origin posts only");
const TOO_LARGE = () => refusal(CLIENT_LOG_TOO_LARGE, "client log record exceeds the size limit");

/** Compact JSON with every character outside printable ASCII escaped, as pylogger writes it. */
function asciiJson(value: unknown): string {
  return JSON.stringify(value).replace(
    NON_PRINTABLE_ASCII, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Python truthiness of a decoded JSON value: null, false, 0, "", [] and {} are falsy. */
function isFalsy(value: unknown): boolean {
  if (value === null || value === undefined || value === false || value === 0 || value === "") return true;
  if (Array.isArray(value)) return value.length === 0;
  return isRecord(value) && Object.keys(value).length === 0;
}

/** A record field as text: empty when falsy, a string as itself, anything else as JSON. */
function fieldText(value: unknown): string {
  if (isFalsy(value)) return "";
  return typeof value === "string" ? value : asciiJson(value);
}

function bodyText(text: string, limit: number): string {
  return boundText(redact(text).replace(/\]LOG\]!>/g, "]LOG]!\\>"), limit);
}

function componentName(value: unknown, fallback: string): string {
  if (value === null || value === undefined) return fallback;
  const text = typeof value === "string" ? value : asciiJson(value);
  return scrub(text).replace(UNSAFE_COMPONENT_CHARS, "_").slice(0, MAX_COMPONENT_CHARS) || fallback;
}

function trimSpacesAndTabs(text: string): string {
  return text.replace(/^[ \t]+|[ \t]+$/g, "");
}

/**
 * No Origin header (a non-browser client) passes. A present Origin must be exactly
 * scheme://authority with a printable-ASCII authority holding no path, query, fragment or
 * userinfo, equal to the Host header (spaces and tabs trimmed) without ASCII case.
 */
function sameOrigin(origin: string | null | undefined, host: string | null | undefined): boolean {
  if (!origin) return true;
  if (!host) return false;
  const match = ORIGIN.exec(origin);
  if (match === null || /[/?#@]/.test(match[1])) return false;
  const expected = trimSpacesAndTabs(host);
  return /^[\x00-\x7f]*$/.test(expected) && match[1].toLowerCase() === expected.toLowerCase();
}

function requireTarget(target: string): void {
  if (!isTargetKnown(target)) {
    throw new Error(
      `Unknown log target "${target}". Call initLog(path, false, "${target}") or declareTarget("${target}") ` +
        "before ingesting client logs.",
    );
  }
}

function refused(
  result: ClientLogRefusal, origin: string | null | undefined, length: string, target: string,
): ClientLogRefusal {
  requireTarget(target);
  log(
    `client log record refused code=${result.code} reason=${result.reason} ` +
      `origin=${asciiJson(scrub(origin || ""))} body_length=${length}`,
    "warning", { target },
  );
  return result;
}

/**
 * Refuse a client log request from its headers, before any of the body is read.
 *
 * Rules, in order: same-origin, a present Content-Length must be a plain decimal byte count, and
 * that count must not exceed maxBodyBytes. A refusal is logged at warning on target and returned;
 * null means the caller may read the body. A request without Content-Length passes; the caller
 * then reads at most maxBodyBytes + 1 bytes and, when the stream runs past the limit, calls
 * ingestClientLog(null, { bodyLength: bytesRead, ... }), whose size rule refuses it.
 */
export function checkClientLogRequest(request: ClientLogCheck): ClientLogRefusal | null {
  const { origin, host, contentLength, target, maxBodyBytes = CLIENT_LOG_MAX_BODY_BYTES } = request;
  let result: ClientLogRefusal;
  if (!sameOrigin(origin, host)) {
    result = CROSS_ORIGIN();
  } else if (contentLength === null || contentLength === undefined) {
    return null;
  } else if (!CONTENT_LENGTH.test(trimSpacesAndTabs(contentLength))) {
    result = refusal(CLIENT_LOG_INVALID_LENGTH, "client log Content-Length is not a byte count");
  } else if (Number(trimSpacesAndTabs(contentLength)) > maxBodyBytes) {
    result = TOO_LARGE();
  } else {
    return null;
  }
  return refused(result, origin, asciiJson(scrub(contentLength ?? "")), target);
}

/**
 * Write one decoded browser record to the log target, or refuse it.
 *
 * Rules, in order: same-origin, size, JSON object, known level. A refusal is logged at warning on
 * target, naming the code and the scrubbed Origin and never the record's content. An accepted
 * record is redacted, kept inside its own record, bounded and written with the client's component
 * (letters, digits, dot, underscore and hyphen, else defaultComponent). Context, source, line and
 * target ride in the message as JSON string literals with every character outside printable
 * ASCII escaped; a whole-number line rides bare. The file's level gate still applies.
 *
 * A target never opened or declared throws, as pylogger raises, instead of the logger's default
 * fallback. Decoding the body is the caller's: a body that is not JSON is refused by the caller.
 */
export function ingestClientLog(record: unknown, request: ClientLogIngest): ClientLogRefusal | null {
  const { origin, host, bodyLength, target, defaultComponent, maxBodyBytes = CLIENT_LOG_MAX_BODY_BYTES } = request;
  if (!sameOrigin(origin, host)) return refused(CROSS_ORIGIN(), origin, String(bodyLength), target);
  if (bodyLength > maxBodyBytes) return refused(TOO_LARGE(), origin, String(bodyLength), target);
  if (!isRecord(record)) {
    return refused(
      refusal(CLIENT_LOG_INVALID_RECORD, "client log record must be a JSON object"), origin, String(bodyLength), target,
    );
  }
  const field = (name: string): unknown => (Object.hasOwn(record, name) ? record[name] : undefined);
  const level = field("level");
  if (typeof level !== "string" || !LEVELS.has(level)) {
    return refused(
      refusal(CLIENT_LOG_INVALID_LEVEL, "client log record level is not recognized"), origin, String(bodyLength), target,
    );
  }
  requireTarget(target);
  const message = field("message");
  const messageText =
    message === null || message === undefined ? "" : typeof message === "string" ? message : asciiJson(message);
  const line = field("line");
  const lineText =
    typeof line === "number" && Number.isInteger(line) ? String(line) : asciiJson(scrub(fieldText(line)));
  const data = field("data");
  const dataText = isFalsy(data) ? "" : bodyText(asciiJson(data), MAX_DATA_CHARS);
  log(
    `client log record context=${asciiJson(scrub(fieldText(field("context"))))} ` +
      `source=${asciiJson(scrub(fieldText(field("source"))))}:${lineText} ` +
      `client_target=${asciiJson(scrub(fieldText(field("target"))))} ` +
      `message=${asciiJson(bodyText(messageText, MAX_MESSAGE_CHARS))}` +
      (dataText ? ` data=${dataText}` : ""),
    level as "info" | "success" | "warning" | "error" | "verbose" | "debug",
    { target, component: componentName(field("component"), defaultComponent) },
  );
  return null;
}

export const check_client_log_request = checkClientLogRequest;
export const ingest_client_log = ingestClientLog;
