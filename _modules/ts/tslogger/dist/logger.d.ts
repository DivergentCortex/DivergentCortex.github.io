import { formatCmtraceTime } from "../../tsdates/dist/index.js";
import type { CanonicalLevel as Level } from "./levels.js";
import type { LogLevel, LogOptions } from "./types.js";
export type { LogOptions } from "./types.js";
/** Options of initLog beyond path, console and target name. */
export interface InitLogOptions {
    /** File gate: "info" (default), "verbose" or "debug". Warning and error are never gated. Beats CMLOG_LEVEL. */
    level?: "info" | "verbose" | "debug";
    /** Console echo threshold; unset echoes every record. File output follows level. */
    consoleLevel?: Level;
    /** File whose project supplies LOGS for a log name; defaults to the calling file. */
    start?: string;
}
/**
 * Name a target a library logs to, without opening a file.
 *
 * A library module that logs to its own target cannot open it: opening a log file belongs to
 * the host process's startup path. The library calls declareTarget(name) once at import (it only
 * records the name) and logs with log(..., "info", { target: name }). Until a host calls
 * initLog(path, false, name) those records are dropped; once it does, they are written.
 * Port of pylogger declare_target.
 */
export declare function declareTarget(targetName: string): void;
/** Release one registered target, or every target when no name is given. Port of pylogger close_log. */
export declare function closeLog(targetName?: string): void;
/**
 * True when targetName was opened by initLog, declared by declareTarget, or named by the delivery
 * configuration. A caller that must not have its records rerouted (client log ingestion) checks
 * this and refuses an unknown name, as pylogger does, instead of taking the default fallback.
 */
export declare function isTargetKnown(targetName: string): boolean;
export declare function initLog(p: string, enableConsole?: boolean, targetName?: string, options?: InitLogOptions): void;
/** Public name of the CMTrace local time and date fields; tsdates formatCmtraceTime owns the conversion. */
export declare const _cmtraceTime: typeof formatCmtraceTime;
export declare function log(rawMessage: string, level?: LogLevel, options?: LogOptions): void;
export declare const declare_target: typeof declareTarget;
export declare const init_log: typeof initLog;
export declare const close_log: typeof closeLog;
export declare const writeLog: typeof log;
export declare const write_log: typeof log;
export declare const writeLogFinal: typeof log;
export declare const write_log_final: typeof log;
export interface CMTraceFormatOptions {
    component?: string;
    context?: string;
    thread?: number | string;
    file?: string;
    now?: Date;
}
export declare function formatCMTrace(message: string, levelOrType?: LogLevel | number | string, optionsOrDate?: CMTraceFormatOptions | Date, legacyDate?: Date): string;
export declare function getDatedLogPath(templateOrDir: string, componentOrDate?: string | Date, maybeDate?: Date): string;
export declare const getDatedStartupLogPath: (logDirOrNow?: string | Date, maybeNow?: Date) => string;
export interface EarlyLogOptions extends LogOptions {
    now?: Date;
    file?: string;
    thread?: number | string;
}
export declare function logEarly(logPathOrTemplate: string, message: string, level?: LogLevel, options?: EarlyLogOptions): string;
export declare const earlyLog: typeof logEarly;
export declare const writeEarlyLog: typeof logEarly;
export declare const write_early_log: typeof logEarly;
