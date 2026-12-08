import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { initLog, log, _cmtraceTime, formatCMTrace, getDatedLogPath, getDatedStartupLogPath, logEarly } from "../logger.js";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "modules-ts-tslogger-"));
const logFile = path.join(tmpDir, "logger-smoke.log");

initLog(logFile);
log("logger smoke test");

const files: string[] = fs.readdirSync(tmpDir);
const datedFile = files.find((f: string) => /^logger-smoke_\d{8}\.log$/.test(f));
if (!datedFile) {
  throw new Error("initLog did not produce a dated file, e.g. logger-smoke_20260809.log");
}
if (fs.existsSync(logFile)) {
  throw new Error("a plain (non-dated) file was created when only the dated file should exist");
}

const content = fs.readFileSync(path.join(tmpDir, datedFile), "utf8");
if (!content.includes("logger smoke test")) {
  throw new Error("logger smoke test was not written");
}
if (!content.includes("component=")) {
  throw new Error("component field was not written");
}
if (!content.includes('type="1"')) {
  throw new Error("type field was not written as info");
}

// Force a non-local process clock region to prove the time field never
// re-attaches an offset suffix, regardless of the machine's own region.
const originalTz = process.env.TZ;
process.env.TZ = "Pacific/Kiritimati";
try {
  const [time] = _cmtraceTime(new Date(2026, 6, 2, 13, 9, 51, 747));
  if (!/^\d{2}:\d{2}:\d{2}\.\d{3}$/.test(time)) {
    throw new Error(`cmtraceTime() emitted an offset suffix: ${time}`);
  }
} finally {
  if (originalTz !== undefined) {
    process.env.TZ = originalTz;
  } else {
    delete process.env.TZ;
  }
}

// Size rotation: exceed the 500 KB ceiling and confirm a _001 sequence file appears in .archives/YYYYMMDD/.
// log() echoes to console unconditionally, so the oversized write is silenced here
// to keep the test runner's captured output from ballooning.
const stampMatch = datedFile.match(/^logger-smoke_(\d{8})\.log$/);
if (!stampMatch) {
  throw new Error("could not extract date stamp from dated filename");
}
const stamp = stampMatch[1];
const originalWrite = process.stdout.write.bind(process.stdout);
process.stdout.write = (() => true) as typeof process.stdout.write;
log("x".repeat(520000));
log("after rotation");
process.stdout.write = originalWrite;
const seqFile = path.join(tmpDir, ".archives", stamp, `logger-smoke_${stamp}_001.log`);
if (!fs.existsSync(seqFile)) {
  throw new Error("size rotation did not produce a _001 sequence file in .archives/YYYYMMDD/");
}

// Archival: a stale dated file gets moved into .archives/YYYYMMDD/ on the next initLog.
const staleFile = path.join(tmpDir, "logger-smoke_20200101.log");
fs.writeFileSync(staleFile, "stale\n");
initLog(logFile);
if (!fs.existsSync(path.join(tmpDir, ".archives", "20200101", "logger-smoke_20200101.log"))) {
  throw new Error("stale dated file was not archived to .archives/YYYYMMDD/");
}
if (fs.existsSync(staleFile)) {
  throw new Error("stale file was not removed from the log dir");
}

// Task J verification: startup failure / early logging without prior initLog
const datedPath = getDatedLogPath(tmpDir, "srv.log");
const expectedDatedPath = path.join(tmpDir, `srv_${stamp}.log`);
if (datedPath !== expectedDatedPath) {
  throw new Error(`getDatedLogPath mismatch: expected ${expectedDatedPath}, got ${datedPath}`);
}

const startupPath = getDatedStartupLogPath(tmpDir);
if (startupPath !== expectedDatedPath) {
  throw new Error(`getDatedStartupLogPath mismatch: expected ${expectedDatedPath}, got ${startupPath}`);
}

const cmtraceLine = formatCMTrace("STARTUP RECOVERED / pid 123", "1", { component: "srv", file: "startup-failure.ts" });
if (!cmtraceLine.includes('<![LOG[STARTUP RECOVERED / pid 123]LOG]!>') || !cmtraceLine.includes('component="srv"') || !cmtraceLine.includes('type="1"')) {
  throw new Error(`formatCMTrace emitted malformed line: ${cmtraceLine}`);
}

const earlyOutPath = path.join(tmpDir, "early.log");
logEarly(earlyOutPath, "early bootstrap message", "error", { component: "srv", file: "startup-failure.ts" });
const earlyDatedExpected = path.join(tmpDir, `early_${stamp}.log`);
if (!fs.existsSync(earlyDatedExpected)) {
  throw new Error(`logEarly did not create dated file ${earlyDatedExpected}`);
}
const earlyContent = fs.readFileSync(earlyDatedExpected, "utf8");
if (!earlyContent.includes("early bootstrap message") || !earlyContent.includes('type="3"')) {
  throw new Error(`logEarly content mismatch: ${earlyContent}`);
}

console.log("ts/tslogger smoke test passed");
