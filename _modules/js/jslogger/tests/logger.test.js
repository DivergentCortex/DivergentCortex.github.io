"use strict";

const assert = require("assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const AdmZip = require("adm-zip");

// The logger reads CMLOG_PATH when it loads, and a host such as the Axon runner exports it,
// so the default-fallback assertion below needs it unset before the require.
delete process.env.CMLOG_PATH;
const logger = require("../logger.js");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "modules-js-jslogger-"));
const logFile = path.join(tmpDir, "logger-smoke.log");

logger.initLog(logFile);
logger.log("logger smoke test");

const files = fs.readdirSync(tmpDir);
const datedFile = files.find((f) => /^logger-smoke_\d{8}\.log$/.test(f));
assert.ok(datedFile, "initLog produced a dated file, e.g. logger-smoke_20260809.log");
assert.ok(!fs.existsSync(logFile), "no plain (non-dated) file was created");

const content = fs.readFileSync(path.join(tmpDir, datedFile), "utf8");
assert.match(content, /logger smoke test/);
assert.match(content, /<!\[LOG\[logger smoke test\]LOG\]!>/);
assert.match(content, /component=/);
assert.match(content, /type="1"/);
assert.doesNotMatch(content, /\{[^}]*"logger smoke test"/);

logger.log("with source", "info");
const withSource = fs.readFileSync(path.join(tmpDir, datedFile), "utf8");
assert.match(withSource, /<!\[LOG\[with source\]LOG\]!>/);

const timeMatch = content.match(/time="(\d{2}:\d{2}:\d{2}\.\d{3})"/);
assert.ok(timeMatch, "CMTrace time field is local HH:mm:ss.fff with no UTC offset suffix (logger-doctrine)");

// Size rotation: an entry over the 500 KB ceiling is truncated, the file it would not fit is closed
// with a sequence number, and closed files move into today's ZIP.
const stamp = datedFile.match(/^logger-smoke_(\d{8})\.log$/)[1];
const today = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6)}`;
const zipFor = (day) => new AdmZip(path.join(tmpDir, ".archive", `.log_archive_${day}.zip`));
logger.log("x".repeat(520000));
logger.log("after rotation");
assert.deepEqual(
  zipFor(today).getEntries().map((entry) => entry.entryName).sort(),
  [`logger-smoke_${stamp}_001.log`, `logger-smoke_${stamp}_002.log`],
);
const truncated = zipFor(today).readAsText(`logger-smoke_${stamp}_002.log`);
assert.match(truncated, /\[truncated: entry exceeds 500 KB\]/);
assert.ok(Buffer.byteLength(truncated) <= 512000, "no file passes the ceiling");

logger.log("first line\r\nsecond line");
assert.match(fs.readFileSync(path.join(tmpDir, datedFile), "utf8"), /first line\\r\\nsecond line/);

// Archival: a log of an earlier day goes into that day's ZIP on the next initLog.
const staleFile = path.join(tmpDir, "logger-smoke_20200101.log");
fs.writeFileSync(staleFile, "stale\n");
logger.initLog(logFile);
assert.equal(zipFor("2020-01-01").readAsText("logger-smoke_20200101.log"), "stale\n");
assert.ok(!fs.existsSync(staleFile), "stale file removed from the log dir");

// No fallback file: with no path and CMLOG_PATH unset (as on the test host) there is no log path,
// so a log() before initLog() writes nothing into the working folder.
assert.equal(logger.resolveLogPath(), null, "no path and no CMLOG_PATH resolves to no file");

(async () => {
  async function runFullIndex() {
    await Promise.resolve();
    logger.log("async caller");
  }
  await runFullIndex();
  const afterAsync = fs.readFileSync(logger.getActiveLogPath(), "utf8");
  assert.match(afterAsync, /<!\[LOG\[async caller\]LOG\]!>/);
  assert.match(afterAsync, /component="runFullIndex"/);
  assert.doesNotMatch(afterAsync, /component="async /);

  const chunks = [];
  const origWrite = process.stdout.write.bind(process.stdout);
  process.stdout.write = (chunk) => {
    chunks.push(String(chunk));
    return true;
  };
  try {
    logger.initLog(logFile, true);
    logger.log("console scan");
  } finally {
    process.stdout.write = origWrite;
  }
  const consoleOut = chunks.join("");
  assert.match(
    consoleOut,
    /\[\d{2}:\d{2}:\d{2}\.\d{3}\]::\[[^\]]+\]::\[console scan\]::\[logger\.test\.js:\d+\]\x1b\[0m\n$/,
  );
  assert.doesNotMatch(consoleOut, /\[ INFO \]/);

  console.log("js/jslogger smoke test passed");
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
