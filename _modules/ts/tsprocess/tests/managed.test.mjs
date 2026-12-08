import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { spawnManaged } from "../dist/index.js";

const logDir = mkdtempSync(join(tmpdir(), "tsprocess-managed-tests-"));
initLog(join(logDir, "managed.log"));

const run = (script, options = {}) =>
  spawnManaged(process.execPath, ["-e", script], { env: {}, ...options });

test("exposes a real pid immediately and resolves with reason exit", async () => {
  const handle = await run('process.stdout.write("ready"); process.exitCode = 0');
  assert.equal(typeof handle.pid, "number");
  assert.ok(handle.pid > 0);
  const result = await handle.result;
  assert.deepEqual(result, { code: 0, signal: null, reason: "exit" });
});

test("streams stdout and stderr to the caller's own listeners", async () => {
  let stdout = "";
  let stderr = "";
  const handle = await run(
    'process.stdout.write("out-chunk"); process.stderr.write("err-chunk");',
    { onStdout: chunk => { stdout += chunk; }, onStderr: chunk => { stderr += chunk; } },
  );
  await handle.result;
  assert.equal(stdout, "out-chunk");
  assert.equal(stderr, "err-chunk");
});

test("env is explicit, never inherited", async () => {
  let stdout = "";
  const name = "TSPROCESS_MANAGED_AMBIENT_2761";
  const original = process.env[name];
  try {
    process.env[name] = "ambient-value";
    const handle = await run(
      `process.stdout.write(process.env.${name} ?? "absent")`,
      { onStdout: chunk => { stdout += chunk; } },
    );
    await handle.result;
    assert.equal(stdout, "absent");
  } finally {
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  }
});

test("rejects when the OS spawn itself fails", async () => {
  await assert.rejects(() => spawnManaged("missing-command-tsprocess-managed-test", [], { env: {} }));
});

test("cwd is honored", async () => {
  let stdout = "";
  const handle = await run("process.stdout.write(process.cwd())", { cwd: tmpdir(), onStdout: chunk => { stdout += chunk; } });
  await handle.result;
  assert.equal(stdout, tmpdir());
});

test("timeout terminates the process and resolves with reason timeout", { timeout: 4000 }, async () => {
  const handle = await run('setInterval(() => {}, 10)', { timeoutMs: 300, terminationGraceMs: 300 });
  const result = await handle.result;
  assert.equal(result.reason, "timeout");
  assert.notEqual(result.code, 0);
});

test("cancel terminates a running process and resolves with reason cancelled", { timeout: 4000 }, async () => {
  const handle = await run('setInterval(() => {}, 10)', { terminationGraceMs: 300 });
  const result = await handle.cancel();
  assert.equal(result.reason, "cancelled");
});

test("grace period escalates to SIGKILL for a SIGTERM-resistant process", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const handle = await run('process.on("SIGTERM", () => {}); setInterval(() => {}, 10)', { terminationGraceMs: 300 });
  const started = Date.now();
  const result = await handle.cancel();
  assert.ok(Date.now() - started >= 300);
  assert.equal(result.reason, "cancelled");
});

test("detached:false still runs to completion and terminates on request", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const handle = await run('setInterval(() => {}, 10)', { detached: false, terminationGraceMs: 300 });
  const result = await handle.cancel();
  assert.equal(result.reason, "cancelled");
});

test("ensureDead is a no-op once the process has already exited", async () => {
  const handle = await run('process.exitCode = 0');
  await handle.result;
  await handle.ensureDead();
});

test("ensureDead terminates a still-running, SIGTERM-cooperative process", { timeout: 4000 }, async () => {
  const handle = await run('setInterval(() => {}, 10)');
  await handle.ensureDead();
  const result = await handle.result;
  assert.notEqual(result.code, 0);
});

test("ensureDead escalates to SIGKILL for a SIGTERM-resistant process and confirms death", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const handle = await run('process.on("SIGTERM", () => {}); setInterval(() => {}, 10)');
  await handle.ensureDead();
  const result = await handle.result;
  assert.notEqual(result.code, 0);
});

test("result settles only after stdout is fully drained, even for a large burst written just before exit", async () => {
  let stdout = "";
  // Large enough that a parent draining the pipe via 'data' events could plausibly still be
  // behind when 'exit' fires; settling on 'close' instead (managed.ts) means this always sees
  // every byte regardless of that race.
  const size = 500_000;
  const handle = await run(
    `process.stdout.write("x".repeat(${size})); process.exitCode = 0`,
    { onStdout: chunk => { stdout += chunk; } },
  );
  const result = await handle.result;
  assert.equal(result.code, 0);
  assert.equal(stdout.length, size);
});

test("a second result await after completion returns the same settled result", async () => {
  const handle = await run('process.exitCode = 0');
  const first = await handle.result;
  const second = await handle.result;
  assert.deepEqual(first, second);
});
