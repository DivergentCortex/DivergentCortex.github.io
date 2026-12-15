import assert from "node:assert/strict";
import { test, mock } from "node:test";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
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

