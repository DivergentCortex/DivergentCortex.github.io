import assert from "node:assert/strict";
import { test, mock } from "node:test";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog, cleanupLogs } from "../../tslogger/dist/index.js";
import { execFileNoThrow } from "../dist/index.js";

const root = fs.mkdtempSync(join(tmpdir(), "tsprocess-diagnostics-"));
initLog(join(root, "diagnostics.log"), false, "default", { level: "debug" });
const logs = () => fs.readdirSync(root).filter(name => name.endsWith(".log"))
  .map(name => fs.readFileSync(join(root, name), "utf8")).join("");
const run = (script, timeout = 1000) => execFileNoThrow(process.execPath, ["-e", script], timeout);

test("launch failures retain category and safe native code, not command text", async () => {
  await execFileNoThrow("test-sensitive-launch-2712", [], 500);
  await execFileNoThrow("test-sensitive-argument\u0000", [], 500);
  assert.match(logs(), /category=launch, code=ENOENT/);
  assert.match(logs(), /category=launch-argument, code=ERR_INVALID_ARG_VALUE/);
  assert.ok(!logs().includes("test-sensitive-"));
});

test("timeout and output-limit diagnostics report inspected signal outcomes", async () => {
  assert.equal((await run("setInterval(() => {}, 10)", 100)).code, 1);
  assert.equal((await run('process.stdout.write("x".repeat(1200000)); setInterval(() => {}, 10)')).code, 1);
  assert.match(logs(), /Command termination signal: reason=timeout, delivered=true/);
  assert.match(logs(), /Command termination signal: reason=output-limit, delivered=true/);
});

test("group signal failure reports native code and direct-child fallback", async () => {
  if (process.platform === "win32") return;
  const patched = mock.method(process, "kill", () => {
    const error = new Error("test-sensitive-kill-message");
    error.code = "EPERM";
    throw error;
  });
  try {
    assert.equal((await run("setInterval(() => {}, 10)", 100)).code, 1);
  } finally {
    patched.mock.restore();
  }
  assert.match(logs(), /termination failed: reason=timeout, code=EPERM/);
  assert.match(logs(), /Direct-child termination fallback: delivered=true/);
  assert.ok(!logs().includes("test-sensitive-kill-message"));
});

test("cleanup discovery, metadata and deletion failures preserve documented outcomes", () => {
  const directory = join(root, "cleanup");
  fs.mkdirSync(directory);
  const expired = join(directory, "old.log");
  fs.writeFileSync(expired, "fixture");
  fs.utimesSync(expired, new Date("2000-01-01T00:00:00Z"), new Date("2000-01-01T00:00:00Z"));
  const originalStat = fs.statSync;
  const originalList = fs.readdirSync;
  const originalUnlink = fs.unlinkSync;
  let failure = "directory-stat";
  const error = new Error("test-sensitive-cleanup-message");
  error.code = "EACCES";
  const stat = mock.method(fs, "statSync", (...args) => {
    if ((failure === "directory-stat" && args[0] === directory)
        || (failure === "file-stat" && args[0] === expired)) throw error;
    return originalStat(...args);
  });
  const list = mock.method(fs, "readdirSync", (...args) => {
    if (failure === "list" && args[0] === directory) throw error;
    return originalList(...args);
  });
  const unlink = mock.method(fs, "unlinkSync", (...args) => {
    if (failure === "delete" && args[0] === expired) throw error;
    return originalUnlink(...args);
  });
  syncBuiltinESMExports();
  try {
    assert.throws(() => cleanupLogs(directory), caught => caught === error);
    failure = "list";
    assert.throws(() => cleanupLogs(directory), caught => caught === error);
    failure = "file-stat";
    assert.equal(cleanupLogs(directory), 0);
    failure = "delete";
    assert.equal(cleanupLogs(directory), 0);
    assert.ok(fs.existsSync(expired));
  } finally {
    stat.mock.restore(); list.mock.restore(); unlink.mock.restore();
    syncBuiltinESMExports();
  }
  assert.match(logs(), /Log discovery failed: .*code=EACCES/);
  assert.match(logs(), /Log metadata read failed: file=old.log, code=EACCES/);
  assert.match(logs(), /Log deletion failed: file=old.log, code=EACCES/);
  assert.ok(!logs().includes("test-sensitive-cleanup-message"));
});
