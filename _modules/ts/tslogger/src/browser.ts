/**
 * browser.ts - the browser-safe entry of tslogger.
 *
 *   import { log, initBrowserLog, installWindowErrorHandlers } from "@modules/tslogger";
 *
 * The package exports map points the "browser" condition here, so a web bundle that imports the
 * bare name reaches this file and never the Node entry. Nothing it imports loads fs, path, os or
 * process. Same log(message, level, options) call and levels as the Node entry; the file concepts
 * (initLog, cleanupLogs, formatCMTrace, logEarly, getDatedLogPath) are not part of a browser.
 */
export { configureLogging } from "./delivery-browser.js";
export { REDACTED, redact } from "./redaction.js";
export { declareTarget, log } from "./browser-log.js";
export { createBeaconSink, createConsoleSink, initBrowserLog } from "./browser-sink.js";
export type { BeaconSinkOptions, BeaconTransport, BrowserLogOptions } from "./browser-sink.js";
export { installWindowErrorHandlers, logBoundaryError, logError } from "./browser-errors.js";
export type { BoundaryErrorInfo, ErrorEventTarget, LogErrorOptions } from "./browser-errors.js";
export type { LazyLogTarget, LogLevel, LogOptions, LogRecord, LogSink, LoggingConfiguration } from "./types.js";
