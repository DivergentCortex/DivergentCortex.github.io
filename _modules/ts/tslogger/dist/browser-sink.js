/**
 * browser-sink.ts - the browser sinks: post records to a log endpoint, or echo them to the console.
 *
 * Each is an ordinary LogSink registered through configureLogging, the same mechanism the Node
 * relay uses. The payload holds no timestamp: the endpoint stamps local time when it ingests.
 */
import { configureLogging, reportLogFailure } from "./delivery-browser.js";
import { BROWSER_CONTEXT } from "./browser-log.js";
import { GATE_LEVELS, LEVEL_ALIAS, LEVEL_RANK } from "./levels.js";
import { redactData } from "./redaction.js";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_BODY_LENGTH = 60_000;
function defaultTransport(endpoint, body) {
    const scope = globalThis;
    if (scope.navigator?.sendBeacon && scope.Blob) {
        if (scope.navigator.sendBeacon(endpoint, new scope.Blob([body], { type: "application/json" })))
            return true;
    }
    if (scope.fetch) {
        void scope.fetch(endpoint, {
            method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body,
        }).catch(() => reportLogFailure("beacon fetch"));
        return true;
    }
    return false;
}
function threshold(level) {
    if (level === undefined)
        return LEVEL_RANK.info;
    if (!GATE_LEVELS.includes(level))
        throw new RangeError("Unknown sink log level.");
    return LEVEL_RANK[level];
}
function serialize(record, canonical) {
    const base = {
        level: canonical,
        context: record.context,
        component: record.component,
        source: record.source,
        line: record.line,
        target: record.target,
        message: record.message.slice(0, MAX_MESSAGE_LENGTH),
    };
    if (record.data) {
        // Data is redacted like the message; unserializable data goes as a marker, an oversized
        // body goes without its data.
        const withData = JSON.stringify({ ...base, data: redactData(record.data) });
        if (withData.length <= MAX_BODY_LENGTH)
            return withData;
    }
    return JSON.stringify(base);
}
/**
 * A LogSink that posts each record at or above the level gate to a log endpoint. The payload
 * carries level (canonical), context, component, source, line, target, message and data.
 */
export function createBeaconSink(options) {
    if (typeof options.endpoint !== "string" || !options.endpoint) {
        throw new TypeError("endpoint must be a non-empty string.");
    }
    const gate = threshold(options.level);
    const transport = options.transport ?? defaultTransport;
    return (record) => {
        const canonical = LEVEL_ALIAS[record.level];
        if (LEVEL_RANK[canonical] < gate)
            return;
        if (transport(options.endpoint, serialize(record, canonical)) === false) {
            reportLogFailure("beacon transport");
        }
    };
}
const CONSOLE_METHOD = {
    info: "info", success: "info", warning: "warn", error: "error", verbose: "debug", debug: "debug",
};
/** A LogSink that echoes each record to the browser console. */
export function createConsoleSink() {
    return (record) => {
        const canonical = LEVEL_ALIAS[record.level];
        console[CONSOLE_METHOD[canonical]](`[${record.component}] ${canonical.toUpperCase()}: ${record.message}`);
    };
}
/** Register the beacon sink (and optionally the console sink) and the fixed context, once. */
export function initBrowserLog(options) {
    const sinks = [createBeaconSink({ endpoint: options.endpoint, level: options.level })];
    if (options.console)
        sinks.push(createConsoleSink());
    const context = options.context || BROWSER_CONTEXT;
    configureLogging({ context: () => context, sinks });
}
