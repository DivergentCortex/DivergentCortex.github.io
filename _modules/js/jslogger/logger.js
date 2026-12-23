// =============================================================================
// DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.
// This module was authored and is maintained in-house. There is no upstream
// project to sync from and no external license to honor -- it is ours.
// Copies of this file living inside other projects are local copies of OUR
// code, not dependencies. Edit here, then re-copy outward. Never edit a
// downstream copy: it diverges silently from every other project using it.
// =============================================================================
// logger.js - CMTrace-compatible sibling logger (Node stdlib only).
//   const { log, initLog } = require("./logger");
//   initLog("myapp.server");               // call once; <LOGS>/myapp.server_YYYYMMDD.log
//   log("started", "info");
//
// Human-readable body (what you scan in console):
//   [timestamp]::[component]::[message]::[source:line]
// Timestamp is local HH:mm:ss.fff. Component is the calling function. Source is the script name.
//
// File naming:
//   initLog("logs/myapp.log") -> logs/myapp_20260809.log  (today's date)
//   Before a record would take that file past 500 KB it is closed as
//   logs/myapp_20260809_001.log and a fresh logs/myapp_20260809.log is opened.
//   At midnight the date changes and logs/myapp_20260810.log is opened.
//
// Archival:
//   Every closed log in the folder, size-rotated or from an earlier day, goes into
//   logs/.archive/.log_archive_YYYY-MM-DD.zip by its log day, at initLog, after a
//   rotation and after midnight.
//
// Level gate:
//   The file takes info and above by default. Verbose and debug are dropped before the file
//   unless CMLOG_LEVEL is "verbose" or "debug" in the process environment, or initLog is given
//   a fourth argument { level: "info" | "verbose" | "debug" }. An unknown level throws RangeError
//   before any file opens. An unrecognized CMLOG_LEVEL is ignored. Warning and error are never
//   gated. The console is separate and is not gated.
"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");
const { fileURLToPath } = require("url");

const { acquireLock, nextRotationPath, sweepLogs } = require("./archive");
const { redact } = require("./redaction");

const LEVELS = {
  info: 1,
  success: 1,
  warning: 2,
  error: 3,
  verbose: 4,
  debug: 5,
};

const COLORS = {
  reset: "\x1b[0m",
  info: "\x1b[32m",
  success: "\x1b[32m",
  warning: "\x1b[33m",
  error: "\x1b[31m",
  verbose: "\x1b[90m",
  debug: "\x1b[35m",
};

// 500 KB active-file ceiling, pylogger's _SIZE_LIMIT: no file is written past it.
const SIZE_LIMIT = 512000;
const TRUNCATED = " [truncated: entry exceeds 500 KB]";
const ARCHIVE_RETRY_MS = 60000;
// The default target writes only where CMLOG_PATH points. With no initLog and no CMLOG_PATH there is
// no file: a record is dropped and stderr names the caller once, so nothing lands in the working folder.
const CONFIGURED_PATH = String(process.env.CMLOG_PATH || "").trim() || null;
const DEFAULT_TARGET = "default";
const unconfiguredCallers = new Set();

// File level gate, the same as pylogger: the file takes info and above by default; verbose and
// debug are written only when CMLOG_LEVEL (or the level option of initLog) switches them on.
// Warning and error are never gated. The console is separate and is not gated.
const LEVEL_NO = { debug: 10, verbose: 15, info: 20, success: 25, warning: 30, error: 40 };
const LEVEL_ENV = "CMLOG_LEVEL";
const FILE_LEVELS = ["debug", "verbose", "info"];

// File threshold: an explicit level, else CMLOG_LEVEL, else info. An unrecognized CMLOG_LEVEL is ignored.
function fileThreshold(level) {
  if (level !== undefined && level !== null) {
    if (typeof level !== "string" || !FILE_LEVELS.includes(level.toLowerCase())) {
      throw new RangeError("Unknown file log level.");
    }
    return LEVEL_NO[level.toLowerCase()];
  }
  const switched = String(process.env[LEVEL_ENV] || "").trim().toLowerCase();
  return FILE_LEVELS.includes(switched) ? LEVEL_NO[switched] : LEVEL_NO.info;
}

const unopenedDefault = () => ({
  template: CONFIGURED_PATH ? path.resolve(CONFIGURED_PATH) : null,
  consoleEnabled: false,
});
const targets = new Map([[DEFAULT_TARGET, unopenedDefault()]]);
// Target names a library has declared with declareTarget() but no host has opened yet.
const declaredTargets = new Set();

// Name a target a library logs to, without opening a file: opening a log file belongs to the host's
// startup path. Records for it are dropped until a host calls initLog(path, false, name).
function declareTarget(targetName) {
  if (typeof targetName !== "string" || !targetName.trim()) {
    throw new TypeError("targetName must be a non-empty string.");
  }
  declaredTargets.add(targetName);
}

// Release one registered target, or every target when no name is given.
function closeLog(targetName) {
  if (targetName === undefined || targetName === null) targets.clear();
  else targets.delete(targetName);
  if (!targets.has(DEFAULT_TARGET)) targets.set(DEFAULT_TARGET, unopenedDefault());
}

// The registered target, else the default. A declared name no host has opened gives undefined:
// its records are dropped, never routed elsewhere.
function getTarget(name) {
  const existing = targets.get(name || DEFAULT_TARGET);
  if (existing) return existing;
  return declaredTargets.has(name) ? undefined : targets.get(DEFAULT_TARGET);
}

// True when targetName was opened by initLog or declared by declareTarget. A caller that must not
// have its records rerouted (client log ingestion) checks this and refuses an unknown name, as
// pylogger does, instead of taking the default fallback getTarget applies.
function isTargetKnown(targetName) {
  return targets.has(targetName) || declaredTargets.has(targetName);
}

// Console threshold: null passes every record. File output follows level, not this.
function consoleThreshold(consoleLevel) {
  if (consoleLevel === undefined || consoleLevel === null) return 0;
  const name = typeof consoleLevel === "string" ? consoleLevel.toLowerCase() : "";
  if (!Object.prototype.hasOwnProperty.call(LEVEL_NO, name)) {
    throw new RangeError("Unknown console log level.");
  }
  return LEVEL_NO[name];
}

function pad(value, width = 2) {
  return String(value).padStart(width, "0");
}

function toLocalStamp(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

function toCmtraceTime(date) {
  return toLocalStamp(date);
}

function toLocalDate(date) {
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${date.getFullYear()}`;
}

function dateStamp(date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function normalizeLevel(level) {
  const candidate = String(level || "info").toLowerCase();
  return Object.prototype.hasOwnProperty.call(LEVELS, candidate) ? candidate : "info";
}

function ensureLogDir(filePath) {
  const dir = path.dirname(path.resolve(filePath));
  if (dir && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// The given path, else CMLOG_PATH, else null (no file).
function resolveLogPath(candidate) {
  const chosen = candidate && String(candidate).trim() ? candidate : CONFIGURED_PATH;
  return chosen ? path.resolve(chosen) : null;
}

function datedPath(template, stamp) {
  const ext = path.extname(template);
  const base = template.slice(0, template.length - ext.length);
  return `${base}_${stamp}${ext}`;
}

function activeLogPath(template) {
  const stamp = dateStamp(new Date());
  return { path: datedPath(template, stamp), stamp };
}

// A logging call never throws into its caller; a sink that fails is named on stderr.
function reportLogFailure(stage, error) {
  process.stderr.write(`jslogger: ${stage} failed (${error.code || error.name}: ${error.message})\n`);
}

function fileSize(file) {
  try {
    return fs.statSync(file).size;
  } catch (error) {
    // Missing is expected: not created yet, or already moved by a concurrent writer.
    if (error.code !== "ENOENT") reportLogFailure("rotation size check", error);
    return 0;
  }
}

// Close the active file under the template's rotation lock when incoming bytes would pass the ceiling.
function rotate(target, activePath, stamp, incoming) {
  const lockDir = `${target.template}.rotating`;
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
  } catch (error) {
    // A file a peer already renamed (ENOENT) is a lost race, not an error.
    if (error.code !== "ENOENT") reportLogFailure("rotation move", error);
  }
}

// One CMTrace line with its newline; the message is cut so the line fits under the ceiling.
function cmtraceLine(message, level, meta, now, options) {
  const render = (text) => Buffer.from(`${formatCmtraceLine(text, level, meta, now, options)}\n`, "utf8");
  const full = render(message);
  if (full.length <= SIZE_LIMIT) return full;
  const characters = Array.from(message);
  let lower = 0;
  let upper = characters.length;
  let fitted;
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
  const line = fitted || render(TRUNCATED.trim());
  if (line.length > SIZE_LIMIT) throw new RangeError("Formatted log metadata exceeds the 500 KB ceiling");
  return line;
}

function appendRecord(target, payload) {
  const { path: activePath, stamp } = activeLogPath(target.template);
  if (target.stamp !== stamp) {
    target.stamp = stamp;
    target.archivePending = true;
  }
  ensureLogDir(activePath);
  const size = fileSize(activePath);
  if (size > 0 && size + payload.length > SIZE_LIMIT) rotate(target, activePath, stamp, payload.length);
  fs.appendFileSync(activePath, payload);
}

// Move the folder's closed logs into the ZIP archive. A failure keeps every file and is recorded.
function archiveClosed(target) {
  if (!target.archivePending || !target.stamp || Date.now() < (target.retryAfter || 0)) return;
  target.archivePending = false;
  const folder = path.dirname(target.template);
  try {
    sweepLogs(folder, target.stamp);
  } catch (error) {
    target.retryAfter = Date.now() + ARCHIVE_RETRY_MS;
    const message = redact(
      `Log archival failed (directory=${folder}, error_type=${error.code || error.name}, error=${error.message})`,
    );
    const meta = { functionName: "archiveClosed", scriptName: "logger.js", lineNumber: 0 };
    try {
      appendRecord(target, cmtraceLine(message, "warning", meta, new Date(), {}));
    } catch (writeError) {
      reportLogFailure("archive warning write", writeError);
    }
    target.archivePending = true;
  }
}

// A log name has no separator and no .log suffix: "connexon.server".
function isLogName(candidate) {
  return typeof candidate === "string" && candidate !== "" && !candidate.includes("/")
    && !candidate.includes(path.sep) && !candidate.endsWith(".log");
}

// The file of the nearest frame outside this module, when that frame has one.
function callingFile() {
  const { fileName } = callerFrame();
  const file = fileName.startsWith("file:") ? fileURLToPath(fileName) : fileName;
  return path.isAbsolute(file) ? file : undefined;
}

// Join a log name onto the LOGS folder of the project that contains the calling file.
function namedLogPath(name, start) {
  if (!start) throw new Error(`Log name '${name}' needs a calling file to find its project's LOGS folder.`);
  // Loaded here, not at the top: only a named log needs a project's path script.
  const { LOGS } = require("../jspaths/load-project-paths").loadProjectPaths(start);
  if (typeof LOGS !== "string" || !LOGS) {
    throw new Error(`The path script of the project containing '${start}' exports no LOGS folder.`);
  }
  return path.join(LOGS, `${name}.log`);
}

// filePath is a log name ("connexon.server") or a path template. A name is joined onto LOGS of the
// path script of the project that contains the calling file, or options.start.
function initLog(filePath, enableConsole = false, targetName = DEFAULT_TARGET, options = {}) {
  // An unknown level is refused before any directory or file is touched.
  const consoleMinimum = consoleThreshold((options || {}).consoleLevel);
  const threshold = fileThreshold((options || {}).level);
  if (isLogName(filePath)) filePath = namedLogPath(filePath, (options || {}).start || callingFile());
  const template = resolveLogPath(filePath);
  if (!template) {
    targets.set(targetName, { template, consoleEnabled: enableConsole, consoleMinimum, threshold });
    return null;
  }
  ensureLogDir(template);

  const stamp = dateStamp(new Date());
  const target = { template, consoleEnabled: enableConsole, consoleMinimum, threshold, stamp, archivePending: true };
  // An active file that cannot be created is refused here, not at the first record.
  fs.appendFileSync(datedPath(template, stamp), "");
  targets.set(targetName, target);
  archiveClosed(target);
  // Loaded here, not at the top: cleanup.js requires this module for log().
  require("./cleanup").startupCleanup(path.dirname(template), targetName);

  return template;
}

// Prune aged archives and expired top-level logs; the implementation lives in cleanup.js.
function cleanupLogs(logDir, maxAgeDays = 7, namePrefix) {
  return require("./cleanup").cleanupLogs(logDir, maxAgeDays, namePrefix);
}

// skip is the number of frames outside this module to pass over, for a helper that logs on behalf
// of its own caller.
function callerFrame(skip = 0) {
  const error = new Error();
  const stack = error.stack ? String(error.stack).split("\n") : [];
  let remaining = skip;

  for (const frame of stack.slice(1)) {
    const match = frame.match(/at\s+(?:(.*?)\s+\()?(.*?):(\d+):(\d+)\)?$/);
    if (!match) continue;

    let fnName = (match[1] || "").trim();
    if (fnName.startsWith("async ")) {
      fnName = fnName.slice(6).trim();
    }

    const fileName = match[2] || "";
    const lineNumber = Number.parseInt(match[3], 10) || 0;
    const baseName = path.basename(fileName);

    // Compared by path: a caller's own file may also be named logger.js.
    if (fileName === __filename) {
      continue;
    }
    if (remaining > 0) {
      remaining -= 1;
      continue;
    }

    const scriptBase = baseName ? baseName.replace(/\.[^.]+$/, "") : "Unknown";
    const dirBase = path.basename(path.dirname(fileName));
    const autoComponent = (scriptBase && scriptBase !== "index")
      ? scriptBase
      : (dirBase && dirBase !== "." ? dirBase : "Unknown");

    const isAnonymous = !fnName || fnName === "anonymous" || fnName.includes("<anonymous>");
    const inferredFn = isAnonymous ? autoComponent : fnName;

    return {
      functionName: inferredFn,
      componentName: autoComponent,
      scriptName: baseName || "Unknown",
      lineNumber,
      fileName,
    };
  }

  return {
    functionName: "Unknown",
    componentName: "Unknown",
    scriptName: "Unknown",
    lineNumber: 0,
    fileName: "Unknown",
  };
}

// Canonical human scan line:
// [timestamp]::[component]::[message]::[source:line]
function formatDisplayMessage(message, meta, now, options = {}) {
  const timestamp = toLocalStamp(now || new Date());
  const component = options.component || meta.functionName || "Unknown";
  const script = meta.scriptName !== "Unknown" ? meta.scriptName : meta.fileName;
  return `[${timestamp}]::[${component}]::[${message}]::[${script}:${meta.lineNumber}]`;
}

// Canonical CMTrace line:
function formatCmtraceLine(message, level, meta, now, options = {}) {
  const defaultContext =
    (os.userInfo && os.userInfo().username) || process.env.USER || process.env.USERNAME || "unknown";
  const context = options.context || defaultContext;
  const component = options.component || meta.functionName || "Unknown";
  const type = LEVELS[level] || 1;
  const sourceFile = meta.scriptName !== "Unknown" ? meta.scriptName : meta.fileName;

  return `<![LOG[${message}]LOG]!><time="${toLocalStamp(now)}" date="${toLocalDate(now)}" component="${component}" context="${context}" type="${type}" thread="${process.pid}" file="${sourceFile}:${meta.lineNumber}">`;
}

function writeConsole(displayMessage, level) {
  const color = COLORS[level] || COLORS.info;
  process.stdout.write(`${color}${displayMessage}${COLORS.reset}\n`);
}

function writeLog(rawMessage, level = "info", options = {}) {
  // Every message is redacted before any output sees it (file and console), as pylogger and
  // tslogger do.
  // The file and console take one physical line per record.
  const message = String(redact(rawMessage)).replace(/\r/g, "\\r").replace(/\n/g, "\\n");
  const normalizedLevel = normalizeLevel(level);
  const now = new Date();
  const meta = callerFrame(options.depth);
  const target = getTarget(options.target);
  if (!target) return; // declared by a library, not opened by a host: dropped by design
  const { template, consoleEnabled, consoleMinimum = 0 } = target;
  if (target.threshold === undefined) target.threshold = fileThreshold();

  const display = formatDisplayMessage(message, meta, now, options);

  if (!template) {
    const caller = `${meta.fileName}:${meta.lineNumber}`;
    if (!unconfiguredCallers.has(caller)) {
      unconfiguredCallers.add(caller);
      process.stderr.write(`jslogger: log() before initLog() from ${caller}; no log file is written\n`);
    }
  } else if (LEVEL_NO[normalizedLevel] >= target.threshold) {
    // Records below the file threshold skip the file only; the console still gets them.
    try {
      appendRecord(target, cmtraceLine(message, normalizedLevel, meta, now, options));
    } catch (error) {
      reportLogFailure("file write", error);
    }
    archiveClosed(target);
  }

  if (consoleEnabled && LEVEL_NO[normalizedLevel] >= consoleMinimum) {
    writeConsole(display, normalizedLevel);
  }
}

function writeLogFinal(message, level = "info", options = {}) {
  writeLog(message, level, options);
}

function getActiveLogPath(targetName = DEFAULT_TARGET) {
  const { template } = getTarget(targetName) || {};
  if (!template) return null;
  const { path: activePath } = activeLogPath(template);
  return activePath;
}

function getRecentLogs(targetName = DEFAULT_TARGET, limit = 100) {
  const activePath = getActiveLogPath(targetName);
  if (!activePath || !fs.existsSync(activePath)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(activePath, "utf8");
    const lines = raw.split("\n").filter(Boolean);
    return lines.slice(-Math.max(1, limit));
  } catch {
    return [];
  }
}

module.exports = {
  initLog,
  writeLog,
  writeLogFinal,
  resolveLogPath,
  getActiveLogPath,
  getRecentLogs,
  cleanupLogs,
  isTargetKnown,
  declareTarget,
  closeLog,
  log: writeLog,
  init_log: initLog,
  declare_target: declareTarget,
  close_log: closeLog,
  cleanup_logs: cleanupLogs,
  write_log: writeLog,
  write_log_final: writeLogFinal,
  get_active_log_path: getActiveLogPath,
  get_recent_logs: getRecentLogs,
};
