/**
 * cleanup.js - age-based log cleanup, sibling to logger.js.
 *   const { cleanupLogs } = require("./cleanup");
 *   cleanupLogs("/var/log/myapp");           // *.log older than 7 days go to the ZIP archive
 *   cleanupLogs("/var/log/myapp", 14);
 *   cleanupLogs("/var/log/myapp", 7, "run"); // only run*.log
 * Port of pylogger cleanup.py.
 */
const fs = require("fs");
const path = require("path");
const { formatLocalDate, formatLocalDateTime, shiftLocalDate } = require("../jsdates/dates");
const { archiveLogs } = require("./archive");
const { log } = require("./logger");

const DEFAULT_TARGET = "default";
const ARCHIVE_DAY_FOLDER = /^[0-9]{8}$/;
// A loose archived log names its day: <name>_YYYYMMDD.log, with an optional _NNN size slot and collision suffix.
const ARCHIVED_LOG_DAY = /_([0-9]{8})(?:_[0-9]+)*\.log$/;
// Startup cleanup: retention in days (CMLOG_RETENTION_DAYS overrides), and the per-folder record of each run.
const RETENTION_ENV = "CMLOG_RETENTION_DAYS";
const DEFAULT_RETENTION_DAYS = 1;
const MANIFEST_NAME = ".cleanup_manifest.jsonl";
const startedFolders = new Set();

// The oldest archive day kept, as YYYYMMDD: today minus maxAgeDays, local time.
function keepFrom(maxAgeDays) {
  return shiftLocalDate(formatLocalDate(new Date()), -maxAgeDays).replace(/-/g, "");
}

function isDirectory(candidate) {
  try {
    return fs.statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

function isFile(candidate) {
  try {
    return fs.statSync(candidate).isFile();
  } catch {
    return false;
  }
}

// Delete archived logs whose day is older than maxAgeDays under <logDir>/.archives/.
// Day folders (.archives/YYYYMMDD/) and loose dated files directly in .archives/ are both covered. Only
// *.log files matching namePrefix are deleted; an emptied day folder is removed, and a folder that still
// holds anything else is kept. A file that cannot be deleted is recorded and the rest continue.
function pruneArchiveDays(logDir, maxAgeDays, namePrefix, target = DEFAULT_TARGET) {
  const archiveRoot = path.join(logDir, ".archives");
  if (!isDirectory(archiveRoot)) return 0;
  const keptFrom = keepFrom(maxAgeDays);
  const matchesPrefix = (name) => !namePrefix || name.startsWith(namePrefix);
  const aged = [];
  const dayFolders = [];
  for (const entry of fs.readdirSync(archiveRoot).sort()) {
    const entryPath = path.join(archiveRoot, entry);
    if (ARCHIVE_DAY_FOLDER.test(entry) && isDirectory(entryPath)) {
      if (entry < keptFrom) {
        dayFolders.push(entryPath);
        for (const name of fs.readdirSync(entryPath).sort()) {
          if (name.endsWith(".log") && matchesPrefix(name)) aged.push(path.join(entryPath, name));
        }
      }
      continue;
    }
    const day = entry.match(ARCHIVED_LOG_DAY);
    if (day && day[1] < keptFrom && matchesPrefix(entry) && isFile(entryPath)) aged.push(entryPath);
  }
  if (aged.length === 0) {
    log(`No aged archive days (directory=${archiveRoot}, keep_days=${maxAgeDays}, prefix=${namePrefix})`, "verbose", { target });
    return 0;
  }

  let deleted = 0;
  for (const file of aged) {
    try {
      fs.unlinkSync(file);
      deleted++;
    } catch (error) {
      if (error.code === "ENOENT") continue;
      log(`Archived log deletion failed (file=${file}, error_type=${error.code || error.name}, error=${error.message})`, "warning", { target });
    }
  }
  let removedFolders = 0;
  for (const folder of dayFolders) {
    try {
      fs.rmdirSync(folder);
      removedFolders++;
    } catch {
      // still holds files outside this prefix or that are not logs; kept by design
    }
  }
  log(
    `Archived logs pruned (directory=${archiveRoot}, deleted=${deleted}, candidates=${aged.length}, ` +
      `day_folders_removed=${removedFolders}, kept_from=${keptFrom}, keep_days=${maxAgeDays}, prefix=${namePrefix})`,
    "success",
    { target },
  );
  return deleted;
}

// CMLOG_RETENTION_DAYS when it is a whole number of days, 0 or more; otherwise the default.
function retentionDays() {
  const raw = String(process.env[RETENTION_ENV] || "").trim();
  return /^[0-9]+$/.test(raw) ? Number.parseInt(raw, 10) : DEFAULT_RETENTION_DAYS;
}

// The local day (YYYY-MM-DD) of the manifest's last recorded run, or null when there is none.
function lastRunDay(manifest) {
  let lines;
  try {
    lines = fs.readFileSync(manifest, "utf8").split(/\r?\n/).filter((line) => line.trim());
  } catch {
    return null; // missing or unreadable: run, and the run appends a fresh entry (creating the file if needed)
  }
  if (lines.length === 0) return null;
  try {
    const entry = JSON.parse(lines[lines.length - 1]);
    return entry && typeof entry === "object" ? entry.day || null : null;
  } catch {
    return null; // an unreadable last entry means the next run records a fresh one
  }
}

// Prune aged archive days in logDir once per local day, recording each run in its manifest.
// Called by initLog. Each log folder is handled once per process; the manifest at
// <logDir>/.archives/.cleanup_manifest.jsonl records every run, and a run is skipped when its last
// entry is today, so processes that start every few seconds pay one small file read. Failures are
// recorded as warnings and never stop the caller's startup.
function startupCleanup(logDir, target = DEFAULT_TARGET) {
  let folder;
  try {
    folder = fs.realpathSync(logDir);
  } catch {
    folder = path.resolve(logDir);
  }
  if (startedFolders.has(folder)) return;
  startedFolders.add(folder);
  const archiveRoot = path.join(folder, ".archives");
  if (!isDirectory(archiveRoot)) return;
  const manifest = path.join(archiveRoot, MANIFEST_NAME);
  const now = new Date();
  const today = formatLocalDate(now);
  try {
    if (lastRunDay(manifest) === today) return;
    const days = retentionDays();
    const deleted = pruneArchiveDays(folder, days, undefined, target);
    const entry = {
      day: today,
      ran_at: formatLocalDateTime(now),
      retention_days: days,
      kept_from: keepFrom(days),
      deleted,
      pid: process.pid,
    };
    fs.appendFileSync(manifest, `${JSON.stringify(entry)}\n`, "utf8");
  } catch (error) {
    // a cleanup failure must never stop the caller's logger from starting
    try {
      log(`Startup log cleanup failed (directory=${archiveRoot}, error_type=${error.code || error.name}, error=${error.message})`, "warning", { target });
    } catch {
      // the logger itself could not write; startup continues
    }
  }
}

function cleanupLogs(logDir, maxAgeDays = 7, namePrefix) {
  log(`Starting log cleanup in: ${logDir} (keep last ${maxAgeDays} days)`, "debug");

  if (!fs.existsSync(logDir) || !fs.statSync(logDir).isDirectory()) {
    log(`No log files found in ${logDir}`, "verbose");
    return 0;
  }
  const pruned = pruneArchiveDays(logDir, maxAgeDays, namePrefix);

  let files = fs.readdirSync(logDir).filter((f) => !f.startsWith(".") && f.endsWith(".log"));
  if (namePrefix) {
    files = files.filter((f) => f.startsWith(namePrefix));
    if (files.length === 0) {
      log(`No log files matched filter: ${namePrefix}`, "verbose");
      return pruned;
    }
  }
  if (files.length === 0) {
    log(`No log files found in ${logDir}`, "verbose");
    return pruned;
  }

  const cutoff = Date.now() - maxAgeDays * 86400 * 1000;
  const expired = [];
  for (const name of files) {
    const file = path.join(logDir, name);
    try {
      if (fs.statSync(file).mtimeMs < cutoff) expired.push(file);
    } catch (error) {
      log(`Log inspection failed (file=${file}, error_type=${error.code || error.name}, error=${error.message})`, "warning");
    }
  }

  if (expired.length === 0) {
    log(`No expired logs (directory=${logDir}, keep_days=${maxAgeDays})`, "verbose");
    return pruned;
  }

  log(`Archiving expired logs (directory=${logDir}, files=${expired.length}, keep_days=${maxAgeDays})`, "info");
  let archived = 0;
  for (const file of expired) {
    try {
      archived += archiveLogs([file], logDir);
    } catch (error) {
      log(`Log archival failed (file=${file}, error_type=${error.code || error.name}, error=${error.message})`, "warning");
    }
  }
  log(
    `Log cleanup completed (directory=${logDir}, archived=${archived}, candidates=${expired.length}, ` +
      `archive_days_pruned=${pruned})`,
    "success",
  );
  return archived + pruned;
}

module.exports = {
  cleanupLogs,
  startupCleanup,
  cleanup_logs: cleanupLogs,
  startup_cleanup: startupCleanup,
};
