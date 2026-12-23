"use strict";

// Archive retention of jslogger: cleanupLogs prunes aged archive days, and initLog runs the startup
// cleanup once per day per log folder, recorded in .archives/.cleanup_manifest.jsonl.
// Mirrors pylogger tests/test_cleanup.py (archive pruning and startup cleanup cases).

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { afterEach, beforeEach, describe, it } = require("node:test");

const { formatLocalDate, shiftLocalDate } = require("../../jsdates/dates.js");
const logger = require("../logger.js");
const { cleanupLogs } = require("../cleanup.js");

const MANIFEST = ".cleanup_manifest.jsonl";
let tmp;
let logDir;
let savedRetention;
let counter = 0;

// The local day daysAgo days before today, as YYYYMMDD.
function day(daysAgo) {
  return shiftLocalDate(formatLocalDate(new Date()), -daysAgo).replace(/-/g, "");
}

// Write logs/.archives/<folder>/<name> (folder null writes directly in .archives) and return its path.
function archived(folder, name, text = "x") {
  const dir = folder ? path.join(logDir, ".archives", folder) : path.join(logDir, ".archives");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, name);
  fs.writeFileSync(file, text);
  return file;
}

function manifestEntries() {
  const file = path.join(logDir, ".archives", MANIFEST);
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
}

function openLog() {
  const name = `startup${++counter}`;
  logger.initLog(path.join(logDir, `${name}.log`), false, name);
  return name;
}

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-retention-"));
  logDir = path.join(tmp, "logs");
  fs.mkdirSync(logDir);
  // cleanupLogs writes to the default target; keep it inside the temporary folder.
  logger.initLog(path.join(tmp, "test.log"));
  savedRetention = process.env.CMLOG_RETENTION_DAYS;
  delete process.env.CMLOG_RETENTION_DAYS;
});

afterEach(() => {
  if (savedRetention === undefined) delete process.env.CMLOG_RETENTION_DAYS;
  else process.env.CMLOG_RETENTION_DAYS = savedRetention;
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe("cleanupLogs archive pruning", () => {
  it("deletes archive days older than the retention and keeps recent ones", () => {
    const old = archived(day(10), `svc_${day(10)}.log`);
    const recent = archived(day(1), `svc_${day(1)}.log`);
    const today = archived(day(0), `svc_${day(0)}.log`);
    assert.equal(cleanupLogs(logDir, 7), 1);
    assert.equal(fs.existsSync(old), false);
    assert.equal(fs.existsSync(path.join(logDir, ".archives", day(10))), false);
    assert.equal(fs.existsSync(recent), true);
    assert.equal(fs.existsSync(today), true);
  });

  it("deletes only archived logs matching the name prefix", () => {
    const mine = archived(day(10), `svc.api_${day(10)}.log`);
    const other = archived(day(10), `other_${day(10)}.log`);
    assert.equal(cleanupLogs(logDir, 7, "svc."), 1);
    assert.equal(fs.existsSync(mine), false);
    assert.equal(fs.existsSync(other), true);
  });

  it("keeps files that are not logs and the day folder that holds them", () => {
    const log = archived(day(10), `svc_${day(10)}.log`);
    const note = archived(day(10), "notes.txt");
    assert.equal(cleanupLogs(logDir, 7), 1);
    assert.equal(fs.existsSync(log), false);
    assert.equal(fs.existsSync(note), true);
  });

  it("deletes loose dated logs directly in .archives", () => {
    const loose = archived(null, `svc_${day(10)}_001.log`);
    const kept = archived(null, `svc_${day(1)}.log`);
    assert.equal(cleanupLogs(logDir, 7), 1);
    assert.equal(fs.existsSync(loose), false);
    assert.equal(fs.existsSync(kept), true);
  });

  it("returns 0 when there is no .archives folder", () => {
    assert.equal(cleanupLogs(logDir, 7), 0);
  });
});

describe("initLog startup cleanup", () => {
  it("prunes by the default one-day retention and records the run", () => {
    const old = archived(day(2), `svc_${day(2)}.log`);
    const kept = archived(day(1), `svc_${day(1)}.log`);
    openLog();
    assert.equal(fs.existsSync(old), false);
    assert.equal(fs.existsSync(kept), true);
    const entries = manifestEntries();
    assert.equal(entries.length, 1);
    assert.equal(entries[0].day, formatLocalDate(new Date()));
    assert.equal(entries[0].retention_days, 1);
    assert.equal(entries[0].kept_from, day(1));
    assert.equal(entries[0].deleted, 1);
    assert.equal(entries[0].pid, process.pid);
  });

  it("skips the run when the manifest already records today", () => {
    const old = archived(day(5), `svc_${day(5)}.log`);
    fs.writeFileSync(
      path.join(logDir, ".archives", MANIFEST),
      `${JSON.stringify({ day: formatLocalDate(new Date()), deleted: 0 })}\n`,
    );
    openLog();
    assert.equal(fs.existsSync(old), true);
    assert.equal(manifestEntries().length, 1);
  });

  it("takes the retention from CMLOG_RETENTION_DAYS", () => {
    process.env.CMLOG_RETENTION_DAYS = "3";
    const kept = archived(day(3), `svc_${day(3)}.log`);
    const old = archived(day(4), `svc_${day(4)}.log`);
    openLog();
    assert.equal(fs.existsSync(kept), true);
    assert.equal(fs.existsSync(old), false);
    assert.equal(manifestEntries()[0].retention_days, 3);
  });

  it("runs and appends a fresh entry when the manifest is unreadable", () => {
    const old = archived(day(5), `svc_${day(5)}.log`);
    fs.writeFileSync(path.join(logDir, ".archives", MANIFEST), "not json\n");
    openLog();
    assert.equal(fs.existsSync(old), false);
    const lines = fs.readFileSync(path.join(logDir, ".archives", MANIFEST), "utf8").split("\n").filter(Boolean);
    assert.equal(lines.length, 2);
    assert.equal(JSON.parse(lines[1]).deleted, 1);
  });

  it("writes no manifest when there is no .archives folder", () => {
    openLog();
    assert.equal(fs.existsSync(path.join(logDir, ".archives")), false);
  });
});
