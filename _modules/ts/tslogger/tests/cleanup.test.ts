import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import AdmZip from "adm-zip";
import { sweepLogs } from "../dist/archive.js";
import { cleanupLogs, cleanup_logs } from "../cleanup.js";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "modules-ts-tslogger-cleanup-"));

// Fixed, non-computed timestamps: clearly old vs. clearly fresh relative to
// any maxAgeDays used below. No relative-duration math, just two mtimes.
const LONG_AGO = new Date("2000-01-01T00:00:00Z");

function touchAt(filePath: string, mtime: Date): void {
  fs.writeFileSync(filePath, "log line\n");
  fs.utimesSync(filePath, mtime, mtime);
}

// Non-existent directory: no throw, returns 0.
const missingDirResult = cleanupLogs(path.join(tmpDir, "does-not-exist"));
if (missingDirResult !== 0) {
  throw new Error("cleanupLogs on a missing directory should return 0");
}

// Empty directory: no throw, returns 0.
const emptyDir = path.join(tmpDir, "empty");
fs.mkdirSync(emptyDir);
if (cleanupLogs(emptyDir) !== 0) {
  throw new Error("cleanupLogs on an empty directory should return 0");
}

// Age-based archival: files older than maxAgeDays move into the ZIP archive, newer ones stay.
const ageDir = path.join(tmpDir, "age");
fs.mkdirSync(ageDir);
const staleFile = path.join(ageDir, "old.log");
const freshFile = path.join(ageDir, "new.log");
touchAt(staleFile, LONG_AGO);
touchAt(freshFile, new Date());

const archived = cleanupLogs(ageDir, 7);
if (archived !== 1) {
  throw new Error(`expected 1 file archived, got ${archived}`);
}
if (fs.existsSync(staleFile)) {
  throw new Error("stale log file was not moved out of the folder");
}
const zips = fs.readdirSync(path.join(ageDir, ".archive"));
if (zips.length !== 1 || !new AdmZip(path.join(ageDir, ".archive", zips[0])).getEntry("old.log")) {
  throw new Error(`stale log file is not in the ZIP archive: ${zips.join(", ")}`);
}
if (!fs.existsSync(freshFile)) {
  throw new Error("fresh log file should not have been archived");
}

// Non-.log files are left alone regardless of age.
const nonLogDir = path.join(tmpDir, "nonlog");
fs.mkdirSync(nonLogDir);
const nonLogFile = path.join(nonLogDir, "old.txt");
touchAt(nonLogFile, LONG_AGO);
cleanupLogs(nonLogDir, 7);
if (!fs.existsSync(nonLogFile)) {
  throw new Error("non-.log file should never be deleted by cleanupLogs");
}

// namePrefix restricts which files are considered.
const prefixDir = path.join(tmpDir, "prefix");
fs.mkdirSync(prefixDir);
const matchingFile = path.join(prefixDir, "run_old.log");
const otherFile = path.join(prefixDir, "indexer_old.log");
touchAt(matchingFile, LONG_AGO);
touchAt(otherFile, LONG_AGO);
cleanupLogs(prefixDir, 7, "run");
if (fs.existsSync(matchingFile)) {
  throw new Error("file matching namePrefix should have been archived");
}
if (!fs.existsSync(otherFile)) {
  throw new Error("file not matching namePrefix should have been left alone");
}

// snake_case alias points at the same function.
if (cleanup_logs !== cleanupLogs) {
  throw new Error("cleanup_logs must be an alias for cleanupLogs");
}

// Retiring .archives preserves pre-existing .archive/.cleanup_manifest.jsonl entries.
const mergeDir = path.join(tmpDir, "merge-manifest");
const legacyRoot = path.join(mergeDir, ".archives");
const legacyDay = path.join(legacyRoot, "20200101");
const zipRoot = path.join(mergeDir, ".archive");
fs.mkdirSync(legacyDay, { recursive: true });
fs.mkdirSync(zipRoot, { recursive: true });
touchAt(path.join(legacyDay, "api_20200101.log"), LONG_AGO);
fs.writeFileSync(path.join(legacyRoot, ".cleanup_manifest.jsonl"), '{"day":"2020-01-01"}\n{"day":"2020-01-02"}\n');
fs.writeFileSync(path.join(zipRoot, ".cleanup_manifest.jsonl"), '{"day":"2020-01-01"}\n{"day":"2020-01-03"}\n');
sweepLogs(mergeDir, "20200102");
if (fs.existsSync(legacyRoot)) {
  throw new Error(".archives should be removed after merging cleanup manifests");
}
const mergedLines = fs.readFileSync(path.join(zipRoot, ".cleanup_manifest.jsonl"), "utf8").trim().split("\n");
if (
  !mergedLines.includes('{"day":"2020-01-01"}') ||
  !mergedLines.includes('{"day":"2020-01-02"}') ||
  !mergedLines.includes('{"day":"2020-01-03"}') ||
  mergedLines.length !== 3
) {
  throw new Error(`unexpected merged manifest contents: ${mergedLines.join(" | ")}`);
}

console.log("ts/tslogger cleanup smoke test passed");
