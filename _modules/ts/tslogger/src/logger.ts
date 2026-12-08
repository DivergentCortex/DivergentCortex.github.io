/**
 * logger.ts - minimal CMTrace-compatible sibling logger (Node stdlib, tsconfig env reads, tsdates formatting).
 *   import { log, initLog } from "./logger";
 *   initLog("/var/log/myapp/run.log");     // call once; actual file gets a date suffix
 *   log("started", "info");
 *
 * File naming:
 *   initLog("logs/myapp.log") -> logs/myapp_20260809.log  (today's date)
 *   When that file reaches 500 KB it is renamed to logs/myapp_20260809_001.log
 *   and the next write opens a fresh logs/myapp_20260809.log.
 *   At midnight the date changes and logs/myapp_20260810.log is opened.
 *
 * Startup housekeeping (inside initLog):
 *   Files matching the base name with dates older than today are moved into
 *   logs/.archives/ and removed from logs/. See archiveStale() below for why
 *   this moves loose files instead of zipping them the way pylogger does.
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
// tsconfig/dist/index.js loads tslogger for its own diagnostics, so the environment reader is taken
// from its leaf module: that keeps tslogger free of an import cycle through the tsconfig entry.
import { getEnv } from "../../tsconfig/dist/env.js";
import { formatCmtraceTime, formatLocalDateStamp } from "../../tsdates/dist/index.js";
import { configuredContext, configuredTarget, deliverRecord, reportLogFailure } from "./delivery.js";
import { GATE_LEVELS, LEVEL_ALIAS, LEVEL_RANK } from "./levels.js";
import type { CanonicalLevel as Level } from "./levels.js";
import { redact } from "./redaction.js";
import type { LogLevel, LogOptions } from "./types.js";

export type { LogOptions } from "./types.js";

const TYPE: Record<Level, number> = { info: 1, success: 1, warning: 2, error: 3, verbose: 4, debug: 5 };
const RESET = "\x1b[0m";
const GRAY = "\x1b[90m", BLUE = "\x1b[34m", CYAN = "\x1b[36m";
const CON: Record<Level, [string, string, string]> = {
  info:    [" INFO ",    "\x1b[32m", "\x1b[37m"],
  success: [" SUCCESS ", "\x1b[32m", "\x1b[32m"],
  warning: [" WARNING ", "\x1b[33m", "\x1b[33m"],
  error:   [" ERROR ",   "\x1b[31m", "\x1b[31m"],
  verbose: [" VERBOSE ", "\x1b[90m", "\x1b[90m"],
  debug:   [" DEBUG ",   "\x1b[35m", "\x1b[35m"],
};

// 500 KB active-file ceiling before size rotation kicks in. Matches
// pylogger's _SIZE_LIMIT so all three language modules rotate at the
// same threshold.
const SIZE_LIMIT = 512_000;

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
  component?: string;
  /** File threshold fixed when the target is opened; unset on the never-opened default until first write. */
  threshold?: number;
}

/** Options of initLog beyond path, console and target name. */
export interface InitLogOptions {
  /** File gate: "info" (default), "verbose" or "debug". Warning and error are never gated. Beats CMLOG_LEVEL. */
  level?: "info" | "verbose" | "debug";
}

// The default target writes only where CMLOG_PATH points. With no initLog and no CMLOG_PATH its
// template is empty: no file is written, and stderr names each caller once, so nothing lands in
// the working folder. The console and delivery sinks still receive the record.
const targets = new Map<string, LogTarget>([
  [DEFAULT_TARGET, { template: (getEnv("CMLOG_PATH") || "").trim(), consoleEnabled: false }],
]);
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

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 'logs/myapp.log' + '20260809' -> 'logs/myapp_20260809.log'
function datedPath(template: string, stamp: string): string {
  const ext = path.extname(template);
  const base = template.slice(0, template.length - ext.length);
  return `${base}_${stamp}${ext}`;
}

// Next free sequence slot for a size-rotated file: myapp_20260809_001.log, _002, ...
function nextSequenceInfo(template: string, stamp: string): { dir: string; archiveDir: string; fileName: string; archivePath: string } {
  const ext = path.extname(template) || ".log";
  const base = template.slice(0, template.length - ext.length);
  const dir = path.dirname(path.resolve(template));
  const baseName = path.basename(base);
  const prefix = `${baseName}_${stamp}_`;
  const archiveDir = path.join(dir, ".archives", stamp);

  let existing: string[] = [];
  try {
    existing = fs.readdirSync(dir).filter(
      (name: string) => name.startsWith(prefix) && name.endsWith(ext)
    );
  } catch (error: unknown) {
    reportUnlessMissing("rotation directory scan", error);
  }
  if (fs.existsSync(archiveDir)) {
    try {
      const archFiles = fs.readdirSync(archiveDir).filter(
        (name: string) => name.startsWith(prefix) && name.endsWith(ext)
      );
      existing.push(...archFiles);
    } catch (error: unknown) {
      reportUnlessMissing("rotation archive scan", error);
    }
  }

  let highest = 0;
  for (const name of existing) {
    const match = name.match(/_(\d{3,})(?:_\d+)?\.[^.]+$/);
    if (match) {
      const seq = parseInt(match[1], 10);
      if (!Number.isNaN(seq) && seq > highest) {
        highest = seq;
      }
    }
  }

  const nextSeq = String(highest + 1).padStart(3, "0");
  const fileName = `${baseName}_${stamp}_${nextSeq}${ext}`;
  const archivePath = path.join(archiveDir, fileName);
  return { dir, archiveDir, fileName, archivePath };
}

function nextSequencePath(template: string, stamp: string): string {
  return nextSequenceInfo(template, stamp).archivePath;
}

// Move dated log files older than today into logDir/.archives/YYYYMMDD/ as loose files.
function archiveStale(logDir: string, baseName: string, todayStamp: string): void {
  let entries: string[] = [];
  try {
    entries = fs.readdirSync(logDir);
  } catch (error: unknown) {
    reportUnlessMissing("archive directory scan", error);
    return;
  }

  const pattern = new RegExp(`^${escapeRegex(baseName)}_(\\d{8})(?:_\\d{3,})?\\.log$`);
  const stale = entries.filter((name: string) => {
    const match = name.match(pattern);
    return match !== null && match[1] < todayStamp;
  });
  if (stale.length === 0) {
    return;
  }

  for (const name of stale) {
    const match = name.match(pattern);
    const dayFolder = match ? match[1] : todayStamp;
    const archiveDir = path.join(logDir, ".archives", dayFolder);
    try {
      fs.mkdirSync(archiveDir, { recursive: true });
    } catch {
      reportLogFailure("archive directory create");
    }
    const src = path.join(logDir, name);
    let dest = path.join(archiveDir, name);
    if (fs.existsSync(dest)) {
      try {
        const mtimeMs = Math.floor(fs.statSync(src).mtimeMs);
        const ext = path.extname(name);
        const base = name.slice(0, name.length - ext.length);
        dest = path.join(archiveDir, `${base}_${mtimeMs}${ext}`);
      } catch (error: unknown) {
        reportUnlessMissing("archive collision rename", error);
      }
    }
    try {
      fs.renameSync(src, dest);
    } catch (error: unknown) {
      // A concurrent startup that already archived this file (ENOENT) is a lost race, not an error.
      reportUnlessMissing("archive move", error);
    }
  }
}

function activeLogPath(template: string): { path: string; stamp: string } {
  const stamp = formatLocalDateStamp(new Date());
  return { path: datedPath(template, stamp), stamp };
}

function rotateIfNeeded(activePath: string, stamp: string, template: string): void {
  let size: number;
  try {
    size = fs.statSync(activePath).size;
  } catch (error: unknown) {
    // The active file not existing yet on this date means nothing to rotate.
    reportUnlessMissing("rotation size check", error);
    return;
  }
  if (size >= SIZE_LIMIT) {
    const { archiveDir, archivePath } = nextSequenceInfo(template, stamp);
    try {
      fs.mkdirSync(archiveDir, { recursive: true });
    } catch {
      reportLogFailure("rotation archive directory create");
    }
    let dest = archivePath;
    if (fs.existsSync(dest)) {
      try {
        const mtimeMs = Math.floor(fs.statSync(activePath).mtimeMs);
        const ext = path.extname(dest);
        const base = dest.slice(0, dest.length - ext.length);
        dest = `${base}_${mtimeMs}${ext}`;
      } catch (error: unknown) {
        reportUnlessMissing("rotation collision rename", error);
      }
    }
    try {
      fs.renameSync(activePath, dest);
    } catch (error: unknown) {
      // A concurrent writer that already rotated this file (ENOENT) is a lost race, not an error.
      reportUnlessMissing("rotation move", error);
    }
  }
}

// initLog(path)                            -> configures the default target (original behavior)
// initLog(path, true)                      -> default target, console echo on
// initLog(path, false, "identity")         -> registers a named target alongside it
//
// Call once per target. Registering a name that already exists replaces it.
export function initLog(
  p: string, enableConsole = false, targetName: string = DEFAULT_TARGET, options: InitLogOptions = {},
): void {
  // An unknown level is refused before any directory or file is touched.
  const threshold = fileThreshold(options.level);
  const logDir = path.dirname(path.resolve(p));
  fs.mkdirSync(logDir, { recursive: true });

  const baseName = path.basename(p, path.extname(p));
  archiveStale(logDir, baseName, formatLocalDateStamp(new Date()));
  targets.set(targetName, { template: p, consoleEnabled: enableConsole, threshold });
}

/** Parse one frame out of Error().stack. Fragile by nature - falls back safely. */
function caller(extraDepth = 0): { func: string; line: number } {
  const stack = new Error().stack;
  if (!stack) return { func: "Unknown", line: 0 };
  const lines = stack.split("\n");
  // [0]="Error", [1]=caller(), [2]=log(), [3]=consumer  -> index 3
  // extraDepth is the internal provenance control carried by LogOptions.depth.
  const frame = lines[3 + extraDepth] || lines[lines.length - 1] || "";
  const m = frame.match(/at\s+(?:(.+?)\s+\()?(?:.*?):(\d+):\d+\)?/);
  if (!m) return { func: "Unknown", line: 0 };
  return { func: (m[1] || "anonymous").trim(), line: parseInt(m[2], 10) || 0 };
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
  const { func, line } = caller(options.depth ?? 0);
  const canonicalLevel = LEVEL_ALIAS[level];
  let user = options.context || configuredContext();
  if (!user) {
    try { user = os.userInfo().username; } catch { user = "unknown"; }
  }
  let target: LogTarget | undefined = targets.get(DEFAULT_TARGET)!;
  try {
    target = getTarget(options.target);
  } catch {
    reportLogFailure("target initialization");
  }
  if (!target) return; // declared by a library, not opened by a host: dropped by design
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
      const [time, date] = _cmtraceTime(new Date());
      const logDir = path.dirname(path.resolve(template));
      const baseName = path.basename(template, path.extname(template));
      const { path: activePath, stamp } = activeLogPath(template);
      archiveStale(logDir, baseName, stamp);
      rotateIfNeeded(activePath, stamp, template);
      const fileLine =
        `<![LOG[${message}]LOG]!>` +
        `<time="${time}" date="${date}" component="${component}" context="${user}" ` +
        `type="${TYPE[canonicalLevel]}" thread="${process.pid}" file="${func}:${line}">\n`;
      fs.appendFileSync(activePath, fileLine, "utf-8");
    } catch {
      reportLogFailure("file write");
    }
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

  if (!consoleEnabled) return;
  try {
    const [label, lc, mc] = CON[canonicalLevel];
    const comp = component.length > 12 ? component.slice(0, 10) + ".." : component;
    process.stdout.write(
      `${GRAY}[${RESET}${lc}${label}${RESET}${GRAY}] [${RESET}${BLUE}${comp}${RESET}` +
      `${GRAY}] [${RESET}${CYAN}${line}${RESET}${GRAY}]${RESET}: ${mc}${message}${RESET}\n`
    );
  } catch {
    reportLogFailure("console write");
  }
}

export const declare_target = declareTarget;
export const init_log = initLog;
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

