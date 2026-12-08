export declare const CLIENT_LOG_CROSS_ORIGIN = "client_log_cross_origin";
export declare const CLIENT_LOG_TOO_LARGE = "client_log_too_large";
export declare const CLIENT_LOG_INVALID_LENGTH = "client_log_invalid_length";
export declare const CLIENT_LOG_INVALID_RECORD = "client_log_invalid_record";
export declare const CLIENT_LOG_INVALID_LEVEL = "client_log_invalid_level";
export declare const CLIENT_LOG_MAX_BODY_BYTES = 180000;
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
/**
 * Refuse a client log request from its headers, before any of the body is read.
 *
 * Rules, in order: same-origin, a present Content-Length must be a plain decimal byte count, and
 * that count must not exceed maxBodyBytes. A refusal is logged at warning on target and returned;
 * null means the caller may read the body. A request without Content-Length passes; the caller
 * then reads at most maxBodyBytes + 1 bytes and, when the stream runs past the limit, calls
 * ingestClientLog(null, { bodyLength: bytesRead, ... }), whose size rule refuses it.
 */
export declare function checkClientLogRequest(request: ClientLogCheck): ClientLogRefusal | null;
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
export declare function ingestClientLog(record: unknown, request: ClientLogIngest): ClientLogRefusal | null;
export declare const check_client_log_request: typeof checkClientLogRequest;
export declare const ingest_client_log: typeof ingestClientLog;
