import type { GateLevel } from "./levels.js";
import type { LogSink } from "./types.js";
/** Sends one serialized record. Returns false when the transport refused it. */
export type BeaconTransport = (endpoint: string, body: string) => boolean | void;
export interface BeaconSinkOptions {
    /** URL that receives one JSON record per POST. */
    readonly endpoint: string;
    /** Lowest level sent: "info" (default), "verbose" or "debug". Warning and error always go. */
    readonly level?: GateLevel;
    /** Replaces navigator.sendBeacon with a fetch keepalive fallback as the transport. */
    readonly transport?: BeaconTransport;
}
/**
 * A LogSink that posts each record at or above the level gate to a log endpoint. The payload
 * carries level (canonical), context, component, source, line, target, message and data.
 */
export declare function createBeaconSink(options: BeaconSinkOptions): LogSink;
/** A LogSink that echoes each record to the browser console. */
export declare function createConsoleSink(): LogSink;
export interface BrowserLogOptions {
    /** URL that receives one JSON record per POST. */
    readonly endpoint: string;
    /** The context of every record: the app or session name. Default "browser". */
    readonly context?: string;
    /** Lowest level the endpoint receives. Default "info". */
    readonly level?: GateLevel;
    /** Also echo records to the browser console. Default false. */
    readonly console?: boolean;
}
/** Register the beacon sink (and optionally the console sink) and the fixed context, once. */
export declare function initBrowserLog(options: BrowserLogOptions): void;
