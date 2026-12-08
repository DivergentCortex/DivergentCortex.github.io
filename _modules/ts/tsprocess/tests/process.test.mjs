import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { execFileNoThrow } from "../dist/index.js";

const logDir = mkdtempSync(join(tmpdir(), "tsprocess-tests-"));
initLog(join(logDir, "process.log"), false, "default", { level: "debug" });
const run = (script, timeoutMs = 2000) => execFileNoThrow(process.execPath, ["-e", script], timeoutMs);

test("captures success streams and preserves numeric exits", async () => {
  assert.deepEqual(await run('process.stdout.write("ok"); process.stderr.write("diagnostic")'),
    { stdout: "ok", stderr: "diagnostic", code: 0 });
  assert.deepEqual(await run('process.stdout.write("partial"); process.exitCode = 7'),
    { stdout: "partial", stderr: "", code: 7 });
});

test("maps launch, synchronous argument and signal failures to code1", async () => {
  assert.deepEqual(await execFileNoThrow("missing-command-tsprocess-test", [], 500), { stdout: "", stderr: "", code: 1 });
  assert.deepEqual(await execFileNoThrow("invalid\u0000command", [], 500), { stdout: "", stderr: "", code: 1 });
  if (process.platform !== "win32") assert.equal((await run('process.kill(process.pid, "SIGTERM")')).code, 1);
});

test("required deadline resolves code1 on invalid input", async () => {
  for (const timeout of [undefined, NaN, Infinity, 0, -1, 2_147_483_648]) {
    assert.deepEqual(await execFileNoThrow(process.execPath, [], timeout), { stdout: "", stderr: "", code: 1 });
  }
});

test("argv metacharacters are literal", async () => {
  const literal = "$(printf injected); echo injected & *";
  assert.deepEqual(await execFileNoThrow(process.execPath, ["-e", "process.stdout.write(process.argv[1])", literal], 2000),
    { stdout: literal, stderr: "", code: 0 });
});

test("timeout kills SIGTERM-resistant commands and preserves output", { timeout: 3000 }, async () => {
  assert.deepEqual(await run('process.on("SIGTERM", () => {}); process.stdout.write("ready"); setInterval(() => {}, 10)', 500),
    { stdout: "ready", stderr: "", code: 1 });
});

test("combined output is bounded", async () => {
  const result = await run('process.stdout.write("a".repeat(700000)); process.stderr.write("b".repeat(700000)); setInterval(() => {}, 10)');
  assert.equal(result.code, 1);
  assert.equal(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr), 1_048_576);
});

test("POSIX deadline kills descendants holding captured pipes", { timeout: 3000 }, async () => {
  if (process.platform === "win32") return;
  const result = await run('require("node:child_process").spawn(process.execPath, ["-e", "setInterval(() => {}, 10)"], {stdio: ["ignore", 1, 2]})', 500);
  assert.equal(result.code, 1);
});

test("diagnostics exclude argv and captured output", async () => {
  const secret = "test-sensitive-marker-2712";
  assert.equal((await execFileNoThrow(process.execPath, ["-e", "process.stdout.write(process.argv[1])", secret], 2000)).stdout, secret);
  const logs = readdirSync(logDir).map(name => readFileSync(join(logDir, name), "utf8")).join("");
  assert.ok(logs.includes("Starting bounded command"));
  assert.ok(logs.includes("Command completed:"));
  assert.ok(!logs.includes(secret));
});

test("file logger failure cannot prevent execution", async () => {
  initLog(join(logDir, "blocked", "process.log"));
  rmSync(join(logDir, "blocked"), { recursive: true });
  assert.deepEqual(await run('process.stdout.write("still-ran")'), { stdout: "still-ran", stderr: "", code: 0 });
  initLog(join(logDir, "process.log"), false, "default", { level: "debug" });
});
