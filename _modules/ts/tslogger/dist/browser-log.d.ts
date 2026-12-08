import type { LogLevel, LogOptions } from "./types.js";
export declare const DEFAULT_TARGET = "default";
export declare const BROWSER_CONTEXT = "browser";
/**
 * Name a target a library logs to. A browser has no files to open, so every record is delivered
 * and the call only validates the name; it exists so code shared with Node can call it.
 */
export declare function declareTarget(targetName: string): void;
/** Every public logging function calls this directly, so the stack depth stays fixed. */
export declare function emit(rawMessage: string, level: LogLevel, options: LogOptions): void;
export declare function log(message: string, level?: LogLevel, options?: LogOptions): void;
