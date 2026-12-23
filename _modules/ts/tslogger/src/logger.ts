/**
 * logger.ts - minimal CMTrace-compatible sibling logger (Node stdlib, tsconfig env reads, tsdates formatting).
 *   import { log, initLog } from "./logger";
 *   initLog("myapp.server");               // call once; <LOGS>/myapp.server_YYYYMMDD.log
 *   log("started", "info");
 *
 * File naming:
 *   initLog("logs/myapp.log") -> logs/myapp_20260809.log  (today's date)
 *   Before a record would take that file past 500 KB it is closed as
 *   logs/myapp_20260809_001.log and a fresh logs/myapp_20260809.log is opened.
 *   At midnight the date changes and logs/myapp_20260810.log is opened.
 *
 * Archival:
 *   Every closed log in the folder, size-rotated or from an earlier day, goes into
 *   logs/.archive/.log_archive_YYYY-MM-DD.zip by its log day, at initLog, after a
 *   rotation and after midnight.
 *
 * Level gate:
 *   The file takes info and above by default. Verbose and debug are dropped before the file
 *   unless CMLOG_LEVEL is "verbose" or "debug" in the process environment, or initLog is given
 *   { level }. Warning and error are never gated. The console and the delivery relay are separate.
 *
 * Auto-derives: timestamp, level, caller function + line (via Error().stack).
 * Dual output: colored console (ANSI) + plain single-line CMTrace file.
 * Emits the exact CMTrace line that PowerShell Write-Log produces.
 */
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import type { loadProjectPathsSync as LoadProjectPathsSync } from "../../tspaths/dist/load-project-paths.js";
// tsconfig/dist/index.js loads tslogger for its own diagnostics, so the environment reader is taken
// from its leaf module: that keeps tslogger free of an import cycle through the tsconfig entry.
import { getEnv } from "../../tsconfig/dist/env.js";
import { formatCmtraceTime, formatLocalDateStamp } from "../../tsdates/dist/index.js";
import { acquireLock, nextRotationPath, sweepLogs } from "./archive.js";
import { configuredContext, configuredTarget, deliverRecord, reportLogFailure } from "./delivery.js";
import { GATE_LEVELS, LEVEL_ALIAS, LEVEL_RANK } from "./levels.js";
import type { CanonicalLevel as Level } from "./levels.js";
import { redact } from "./redaction.js";
import type { LogLevel, LogOptions } from "./types.js";

export type { LogOptions } from "./types.js";

const TYPE: Record<Level, number> = { info: 1, success: 1, warning: 2, error: 3, verbose: 4, debug: 5 };
const RESET = "\x1b[0m";
// Console scan-line color by severity; the whole line takes it.
const COLOR: Record<Level, string> = {
  info: "\x1b[32m", success: "\x1b[32m", warning: "\x1b[33m",
  error: "\x1b[31m", verbose: "\x1b[90m", debug: "\x1b[35m",
};

// 500 KB active-file ceiling, pylogger's _SIZE_LIMIT: no file is written past it.
const SIZE_LIMIT = 512_000;
const TRUNCATED = " [truncated: entry exceeds 500 KB]";
const ARCHIVE_RETRY_MS = 60_000;

// File level gate. Mirrors pylogger: the file takes info and above by default; verbose and debug
// are written only when CMLOG_LEVEL (or the level option of initLog) switches them on. Warning and
// error are never gated. The console and the delivery relay are separate and are not gated.
const LEVEL_ENV = "CMLOG_LEVEL";
const isGateLevel = (value: string): value is (typeof GATE_LEVELS)[number] =>
  (GATE_LEVELS as readonly string[]).includes(value);

/** File threshold: an explicit level, else CMLOG_LEVEL, else info. An unrecognized CMLOG_LEVEL is ignored. */
function fileThreshold(level?: unknown): number {
  if (level !== undefined && level !== null) {
    if (typeof level !== "string" || !isGateLevel(level.toLowerCase())) {
      throw new RangeError("Unknown file log level.");
    }
    return LEVEL_RANK[level.toLowerCase() as Level];
  }
  const switched = getEnv(LEVEL_ENV, "").toLowerCase();
  return isGateLevel(switched) ? LEVEL_RANK[switched] : LEVEL_RANK.info;
}

// Named log targets. Mirrors jslogger's registry so both modules behave
// identically.
//
// A single-log caller never touches this: initLog(path) and log(msg) route
// through DEFAULT_TARGET exactly as they always have. A service with several
// subsystems -- an MCP server keeping separate identity, filesystem, and
// process logs -- registers one target per subsystem and names it per call.
// Doctrine requires that segmentation ("each subsystem in an MCP server gets
// its own log file, not one combined dump"), and before this the module could
// not express it, so downstream projects hand-rolled their own multi-file
// writers instead.
//
// Each target carries its own template and console setting, so rotation and
// archival are computed per target and never bleed between subsystems.
const DEFAULT_TARGET = "default";

interface LogTarget {
  template: string;
  consoleEnabled: boolean;
  consoleMinimum?: number;
  component?: string;
  /** File threshold fixed when the target is opened; unset on the never-opened default until first write. */
  threshold?: number;
  /** Local day (YYYYMMDD) of the active file; a change means closed logs are waiting. */
  stamp?: string;
  archivePending?: boolean;
  /** Epoch milliseconds before which a failed publication is not tried again. */
  retryAfter?: number;
}

/** Options of initLog beyond path, console and target name. */
export interface InitLogOptions {
  /** File gate: "info" (default), "verbose" or "debug". Warning and error are never gated. Beats CMLOG_LEVEL. */
  level?: "info" | "verbose" | "debug";
  /** Console echo threshold; unset echoes every record. File output follows level. */
  consoleLevel?: Level;
  /** File whose project supplies LOGS for a log name; defaults to the calling file. */
  start?: string;
}

/** Console threshold: unset passes every record. */
function consoleThreshold(consoleLevel?: unknown): number {
  if (consoleLevel === undefined || consoleLevel === null) return 0;
  const name = typeof consoleLevel === "string" ? consoleLevel.toLowerCase() : "";
  if (!Object.hasOwn(LEVEL_RANK, name)) throw new RangeError("Unknown console log level.");
  return LEVEL_RANK[name as Level];
}

// The default target writes only where CMLOG_PATH points. With no initLog and no CMLOG_PATH its
// template is empty: no file is written, and stderr names each caller once, so nothing lands in
// the working folder. The console and delivery sinks still receive the record.
const unopenedDefault = (): LogTarget => ({ template: (getEnv("CMLOG_PATH") || "").trim(), consoleEnabled: false });
const targets = new Map<string, LogTarget>([[DEFAULT_TARGET, unopenedDefault()]]);
const unconfiguredCallers = new Set<string>();

// Target names a library has declared with declareTarget() but no host has opened yet.
const declaredTargets = new Set<string>();

/**
 * Name a target a library logs to, without opening a file.
 *
 * A library module that logs to its own target cannot open it: opening a log file belongs to
 * the host process's startup path. The library calls declareTarget(name) once at import (it only
 * records the name) and logs with log(..., "info", { target: name }). Until a host calls
 * initLog(path, false, name) those records are dropped; once it does, they are written.
 * Port of pylogger declare_target.
 */
export function declareTarget(targetName: string): void {
  if (typeof targetName !== "string" || !targetName.trim()) {
    throw new TypeError("targetName must be a non-empty string.");
  }
  declaredTargets.add(targetName);
}

/** Release one registered target, or every target when no name is given. Port of pylogger close_log. */
export function closeLog(targetName?: string): void {
  if (targetName === undefined) targets.clear();
  else targets.delete(targetName);
  if (!targets.has(DEFAULT_TARGET)) targets.set(DEFAULT_TARGET, unopenedDefault());
}

/**
 * True when targetName was opened by initLog, declared by declareTarget, or named by the delivery
 * configuration. A caller that must not have its records rerouted (client log ingestion) checks
 * this and refuses an unknown name, as pylogger does, instead of taking the default fallback.
 */
export function isTargetKnown(targetName: string): boolean {
  return targets.has(targetName) || declaredTargets.has(targetName) || configuredTarget(targetName) !== undefined;
}

// Unregistered target names fall back to the default rather than throwing: a
// logging call must never crash its host over a typo in a target name. A name a
// library declared and no host has opened yet is dropped, never routed elsewhere.
function getTarget(name = DEFAULT_TARGET): LogTarget | undefined {
  const existing = targets.get(name);
  if (existing) return existing;
  const configured = configuredTarget(name);
  if (!configured) {
    if (declaredTargets.has(name)) return undefined;
    return targets.get(DEFAULT_TARGET)!;
  }
  initLog(configured.path, false, name);
  const target = targets.get(name)!;
  target.component = configured.component;
  return target;
}

// A missing path is an expected outcome here (a file not created yet, or already moved by a
// concurrent writer). Any other failure is reported, so an unwritable or unreadable log
// directory shows up instead of letting a file grow past the rotation ceiling in silence.
function reportUnlessMissing(stage: string, error: unknown): void {
  if (error instanceof Error && "code" in error && error.code === "ENOENT") return;
  reportLogFailure(stage);
}

// 'logs/myapp.log' + '20260809' -> 'logs/myapp_20260809.log'
function datedPath(template: string, stamp: string): string {
  const ext = path.extname(template);
  const base = template.slice(0, template.length - ext.length);
  return `${base}_${stamp}${ext}`;
}

function fileSize(file: string): number {
  try {
    return fs.statSync(file).size;
  } catch (error: unknown) {
    reportUnlessMissing("rotation size check", error);
    return 0;
  }
}

/** Close the active file under the template's rotation lock when incoming bytes would pass the ceiling. */
function rotate(target: LogTarget, activePath: string, stamp: string, incoming: number): void {
  const lockDir = `${path.resolve(target.template)}.rotating`;
  try {
    acquireLock(lockDir);
    try {
      const size = fileSize(activePath); // a peer may have rotated while this writer waited
      if (size > 0 && size + incoming > SIZE_LIMIT) {
        fs.renameSync(activePath, nextRotationPath(target.template, stamp));
        target.archivePending = true;
      }
    } finally {
      fs.rmdirSync(lockDir);
    }
  } catch (error: unknown) {
    // A file a peer already renamed (ENOENT) is a lost race, not an error.
    reportUnlessMissing("rotation move", error);
  }
}

interface FileRecord {
  message: string;
  component: string;
  context: string;
  type: number;
  source: string;
}

/** One CMTrace line with its newline; the message is cut so the line fits under the ceiling. */
function cmtraceLine(record: FileRecord): Buffer {
  const [time, date] = formatCmtraceTime(new Date());
  const render = (message: string): Buffer => Buffer.from(
    `<![LOG[${message}]LOG]!><time="${time}" date="${date}" component="${record.component}" ` +
    `context="${record.context}" type="${record.type}" thread="${process.pid}" file="${record.source}">\n`,
    "utf-8",
  );
  const full = render(record.message);
  if (full.length <= SIZE_LIMIT) return full;
  const characters = Array.from(record.message);
  let lower = 0;
  let upper = characters.length;
  let fitted: Buffer | undefined;
  while (lower <= upper) {
    const middle = Math.floor((lower + upper) / 2);
    const candidate = render(characters.slice(0, middle).join("") + TRUNCATED);
    if (candidate.length <= SIZE_LIMIT) {
      fitted = candidate;
      lower = middle + 1;
    } else {
      upper = middle - 1;
    }
  }
  const line = fitted ?? render(TRUNCATED.trim());
  if (line.length > SIZE_LIMIT) throw new RangeError("Formatted log metadata exceeds the 500 KB ceiling");
  return line;
}

function appendRecord(target: LogTarget, record: FileRecord): void {
  const payload = cmtraceLine(record);
  const stamp = formatLocalDateStamp(new Date());
  if (target.stamp !== stamp) {
    target.stamp = stamp;
    target.archivePending = true;
  }
  const activePath = datedPath(target.template, stamp);
  const size = fileSize(activePath);
  if (size > 0 && size + payload.length > SIZE_LIMIT) rotate(target, activePath, stamp, payload.length);
  fs.appendFileSync(activePath, payload);
}

/** Move the folder's closed logs into the ZIP archive. A failure keeps every file and is recorded. */
function archiveClosed(target: LogTarget): void {
  if (!target.archivePending || !target.stamp || Date.now() < (target.retryAfter ?? 0)) return;
  target.archivePending = false;
  const folder = path.dirname(path.resolve(target.template));
  try {
    sweepLogs(folder, target.stamp);
  } catch (error: unknown) {
    target.retryAfter = Date.now() + ARCHIVE_RETRY_MS;
    const type = error instanceof Error ? error.constructor.name : "unknown";
    const detail = error instanceof Error ? error.message : String(error);
    try {
      appendRecord(target, {
        message: redact(`Log archival failed (directory=${folder}, error_type=${type}, error=${detail})`),
        component: "archiveClosed", context: fileContext(), type: TYPE.warning, source: "logger.ts:0",
      });
    } catch {
      reportLogFailure("archive");
    }
    target.archivePending = true;
  }
}

function fileContext(configured?: string): string {
  if (configured) return configured;
  try {
    return os.userInfo().username;
  } catch {
    return "unknown";
  }
}

/** A log name has no separator and no .log suffix: "connexon.server". */
function isLogName(candidate: string): boolean {
  return Boolean(candidate) && !candidate.includes("/") && !candidate.includes(path.sep)
    && !candidate.endsWith(".log");
}

/** The file of the nearest frame outside this module, when that frame has one. */
function callingFile(): string | undefined {
  const thisFile = fileURLToPath(import.meta.url);
  for (const frame of (new Error().stack ?? "").split("\n").slice(1)) {
    const location = /(?:\(|\s)((?:file:\/\/|\/|[A-Za-z]:\\)[^()]*?):\d+:\d+\)?$/.exec(frame)?.[1];
    if (location === undefined) continue;
    const file = location.startsWith("file:") ? fileURLToPath(location) : location;
    if (file !== thisFile) return file;
  }
  return undefined;
}

/** Join a log name onto the LOGS folder of the project that contains the calling file. */
const requireModule = createRequire(import.meta.url);

function namedLogPath(name: string, start: string | undefined): string {
  if (!start) throw new Error(`Log name '${name}' needs a calling file to find its project's LOGS folder.`);
  const { loadProjectPathsSync } = requireModule("../../tspaths/dist/load-project-paths.js") as {
    loadProjectPathsSync: typeof LoadProjectPathsSync;
  };
  const { LOGS } = loadProjectPathsSync<{ LOGS?: unknown }>(start);
  if (typeof LOGS !== "string" || !LOGS) {
    throw new Error(`The path script of the project containing '${start}' exports no LOGS folder.`);
  }
  return path.join(LOGS, `${name}.log`);
}

// initLog("connexon.server")               -> <LOGS>/connexon.server_YYYYMMDD.log, default target
// initLog(path, true)                      -> default target, console echo on
// initLog(path, false, "identity")         -> registers a named target alongside it
//
// A name has no separator and no .log suffix; its folder is LOGS of the path script of the project
// that contains the calling file (or options.start). Anything else is a path template.
// Call once per target. Registering a name that already exists replaces it.
export function initLog(
  p: string, enableConsole = false, targetName: string = DEFAULT_TARGET, options: InitLogOptions = {},
): void {
  // An unknown level is refused before any directory or file is touched.
  const consoleMinimum = consoleThreshold(options.consoleLevel);
  const threshold = fileThreshold(options.level);
  if (isLogName(p)) p = namedLogPath(p, options.start ?? callingFile());
  const logDir = path.dirname(path.resolve(p));
  fs.mkdirSync(logDir, { recursive: true });

  const stamp = formatLocalDateStamp(new Date());
  const target: LogTarget = {
    template: p, consoleEnabled: enableConsole, consoleMinimum, threshold, stamp, archivePending: true,
  };
  fs.appendFileSync(datedPath(p, stamp), "");
  targets.set(targetName, target);
  archiveClosed(target);
}

/** Parse one frame out of Error().stack. Fragile by nature - falls back safely. */
function caller(extraDepth = 0): { func: string; file: string; line: number } {
  const stack = new Error().stack;
  if (!stack) return { func: "Unknown", file: "Unknown", line: 0 };
  const lines = stack.split("\n");
  // [0]="Error", [1]=caller(), [2]=log(), [3]=consumer  -> index 3
  // extraDepth is the internal provenance control carried by LogOptions.depth.
  const frame = lines[3 + extraDepth] || lines[lines.length - 1] || "";
  const m = frame.match(/at\s+(?:(.+?)\s+\()?(.*?):(\d+):\d+\)?$/);
  if (!m) return { func: "Unknown", file: "Unknown", line: 0 };
  return {
    func: (m[1] || "anonymous").replace(/^\s*async\s+/, "").trim(),
    file: path.basename(m[2].replace(/^\s*async\s+/, "")) || "Unknown",
    line: parseInt(m[3], 10) || 0,
  };
}

/** Public name of the CMTrace local time and date fields; tsdates formatCmtraceTime owns the conversion. */
export const _cmtraceTime = formatCmtraceTime;

// log(message)
// log(message, "error")
// log(message, "info", { target: "identity" })
// log(message, "info", { component: "axon-identity", context: "heimdall" })
export function log(rawMessage: string, level: LogLevel = "info", options: LogOptions = {}): void {
  // Every message is redacted before any sink sees it (file, console, delivered record).
  const message = redact(rawMessage);
  // The file and console take one physical line per record.
  const singleLine = String(message).replace(/\r/g, "\\r").replace(/\n/g, "\\n");
  const { func, file, line } = caller(options.depth ?? 0);
  const canonicalLevel = LEVEL_ALIAS[level];
  const user = fileContext(options.context || configuredContext());
  let target: LogTarget | undefined = targets.get(DEFAULT_TARGET)!;
  try {
    target = getTarget(options.target);
  } catch {
    reportLogFailure("target initialization");
  }
  if (!target) return; // declared by a library, not opened by a host: dropped by design
  const fileTarget = target;
  const { template, consoleEnabled } = target;
  const component = options.component || target.component || func;
  if (target.threshold === undefined) target.threshold = fileThreshold();
  if (!template) {
    const site = `${func}:${line}`;
    if (!unconfiguredCallers.has(site)) {
      unconfiguredCallers.add(site);
      process.stderr.write(`tslogger: log() before initLog() from ${site}; no log file is written\n`);
    }
  } else if (LEVEL_RANK[canonicalLevel] >= target.threshold) {
    // Records below the file threshold skip the file only; the console and the relay still get them.
    try {
      appendRecord(fileTarget, {
        message: singleLine, component, context: user, type: TYPE[canonicalLevel], source: `${file}:${line}`,
      });
    } catch {
      reportLogFailure("file write");
    }
    archiveClosed(fileTarget);
  }

  try {
    deliverRecord(Object.freeze({
      message, level, target: options.target ?? DEFAULT_TARGET, component,
      context: user, source: func, line,
      ...(options.data ? { data: Object.freeze({ ...options.data }) } : {}),
    }));
  } catch {
    reportLogFailure("record delivery");
  }

  if (!consoleEnabled || LEVEL_RANK[canonicalLevel] < (fileTarget.consoleMinimum ?? 0)) return;
  try {
    const [time] = formatCmtraceTime(new Date());
    process.stdout.write(
      `${COLOR[canonicalLevel]}[${time}]::[${component}]::[${singleLine}]::[${file}:${line}]${RESET}\n`,
    );
  } catch {
    reportLogFailure("console write");
  }
}

export const declare_target = declareTarget;
export const init_log = initLog;
export const close_log = closeLog;
export const writeLog = log;
export const write_log = log;
export const writeLogFinal = log;
export const write_log_final = log;

export interface CMTraceFormatOptions {
  component?: string;
  context?: string;
  thread?: number | string;
  file?: string;
  now?: Date;
}

export function formatCMTrace(
  message: string,
  levelOrType: LogLevel | number | string = "info",
  optionsOrDate?: CMTraceFormatOptions | Date,
  legacyDate?: Date
): string {
  let opts: CMTraceFormatOptions = {};
  let d = new Date();
  if (optionsOrDate instanceof Date) {
    d = optionsOrDate;
  } else if (optionsOrDate && typeof optionsOrDate === "object") {
    opts = optionsOrDate;
    if (opts.now instanceof Date) {
      d = opts.now;
    }
  }
  if (legacyDate instanceof Date) {
    d = legacyDate;
  }

  let typeCode = 1;
  if (typeof levelOrType === "number") {
    typeCode = levelOrType;
  } else if (typeof levelOrType === "string") {
    const trimmed = levelOrType.trim().toLowerCase();
    if (/^\d+$/.test(trimmed)) {
      typeCode = parseInt(trimmed, 10);
    } else if (trimmed in TYPE) {
      typeCode = TYPE[trimmed as Level];
    } else if (trimmed in LEVEL_ALIAS) {
      typeCode = TYPE[LEVEL_ALIAS[trimmed as LogLevel]];
    }
  }

  const [time, date] = _cmtraceTime(d);
  const component = opts.component ?? "srv";
  const context = opts.context ?? "";
  const thread = opts.thread ?? process.pid;
  const file = opts.file ?? "startup-failure.ts";

  return `<![LOG[${redact(message)}]LOG]!><time="${time}" date="${date}" component="${component}" context="${context}" type="${typeCode}" thread="${thread}" file="${file}">\n`;
}

export function getDatedLogPath(
  templateOrDir: string,
  componentOrDate?: string | Date,
  maybeDate?: Date
): string {
  let template = templateOrDir;
  let d = new Date();
  if (componentOrDate instanceof Date) {
    d = componentOrDate;
  } else if (typeof componentOrDate === "string") {
    const ext = path.extname(componentOrDate);
    const base = ext ? componentOrDate : `${componentOrDate}.log`;
    template = path.join(templateOrDir, base);
  }
  if (maybeDate instanceof Date) {
    d = maybeDate;
  }
  const ext = path.extname(template) || ".log";
  const base = template.endsWith(ext) ? template.slice(0, template.length - ext.length) : template;
  const stamp = formatLocalDateStamp(d);
  return `${base}_${stamp}${ext}`;
}

export const getDatedStartupLogPath = (logDirOrNow?: string | Date, maybeNow?: Date): string => {
  if (typeof logDirOrNow === "string") {
    return getDatedLogPath(logDirOrNow, "srv.log", maybeNow);
  }
  return getDatedLogPath("logs/srv.log", logDirOrNow ?? maybeNow);
};

export interface EarlyLogOptions extends LogOptions {
  now?: Date;
  file?: string;
  thread?: number | string;
}

export function logEarly(
  logPathOrTemplate: string,
  message: string,
  level: LogLevel = "info",
  options: EarlyLogOptions = {}
): string {
  const d = options.now ?? new Date();
  const targetPath = getDatedLogPath(logPathOrTemplate, d);
  const dir = path.dirname(path.resolve(targetPath));
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    reportLogFailure("early log directory create");
  }
  const line = formatCMTrace(message, level, {
    component: options.component,
    context: options.context,
    file: options.file,
    thread: options.thread,
    now: d,
  });
  try {
    fs.appendFileSync(targetPath, line, "utf-8");
  } catch {
    reportLogFailure("early log file write");
  }
  return line;
}

export const earlyLog = logEarly;
export const writeEarlyLog = logEarly;
export const write_early_log = logEarly;

