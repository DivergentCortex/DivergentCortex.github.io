import assert from "node:assert/strict";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { ensureProcessGroupDead, isProcessGroupAlive, terminateProcessGroup } from "../dist/index.js";

const logDir = mkdtempSync(join(tmpdir(), "tsprocess-group-tests-"));
initLog(join(logDir, "group.log"));

const spawnChild = (script, options = {}) =>
  spawn(process.execPath, ["-e", script], { stdio: ["ignore", "pipe", "pipe"], detached: true, ...options });

test("isProcessGroupAlive is true for a running process and false once it exits", async () => {
  const child = spawnChild("setInterval(() => {}, 10)");
  await new Promise(resolve => child.once("spawn", resolve));
  assert.equal(isProcessGroupAlive(child.pid), true);
  child.kill("SIGKILL");
  await new Promise(resolve => child.once("exit", resolve));
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(isProcessGroupAlive(child.pid), false);
});

test("isProcessGroupAlive with scope:child checks the pid directly, not a process group", async () => {
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 10)"], { stdio: ["ignore", "pipe", "pipe"] });
  await new Promise(resolve => child.once("spawn", resolve));
  assert.equal(isProcessGroupAlive(child.pid, "child"), true);
  child.kill("SIGKILL");
  await new Promise(resolve => child.once("exit", resolve));
  assert.equal(isProcessGroupAlive(child.pid, "child"), false);
});

test("terminateProcessGroup sends SIGTERM and the process exits without needing escalation", { timeout: 4000 }, async () => {
  const child = spawnChild("setInterval(() => {}, 10)");
  await new Promise(resolve => child.once("spawn", resolve));
  const exited = new Promise(resolve => child.once("exit", (code, signal) => resolve(signal)));
  terminateProcessGroup(child.pid, { graceMs: 300 });
  const signal = await exited;
  assert.equal(signal, "SIGTERM");
});

test("terminateProcessGroup escalates to SIGKILL after graceMs for a SIGTERM-resistant process", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const child = spawnChild('process.on("SIGTERM", () => {}); setInterval(() => {}, 10)');
  await new Promise(resolve => child.once("spawn", resolve));
  // The spawn event fires once the OS has forked the process, before its own JS has run far
  // enough to register the SIGTERM handler above; without this, a signal sent immediately can
  // race the handler and the default SIGTERM action still kills it, defeating the scenario.
  await new Promise(resolve => setTimeout(resolve, 100));
  const exited = new Promise(resolve => child.once("exit", (code, signal) => resolve(signal)));
  const started = Date.now();
  terminateProcessGroup(child.pid, { graceMs: 300 });
  const signal = await exited;
  assert.ok(Date.now() - started >= 300);
  assert.equal(signal, "SIGKILL");
});

test("ensureProcessGroupDead is a no-op for an already-dead pid", async () => {
  const child = spawnChild("process.exitCode = 0");
  await new Promise(resolve => child.once("exit", resolve));
  await new Promise(resolve => setTimeout(resolve, 50));
  await ensureProcessGroupDead(child.pid);
});

test("ensureProcessGroupDead is a no-op when pid is falsy", async () => {
  await ensureProcessGroupDead(undefined);
  await ensureProcessGroupDead(0);
});

test("ensureProcessGroupDead terminates and confirms death for a still-running process", { timeout: 4000 }, async () => {
  const child = spawnChild("setInterval(() => {}, 10)");
  await new Promise(resolve => child.once("spawn", resolve));
  await ensureProcessGroupDead(child.pid);
  assert.equal(isProcessGroupAlive(child.pid), false);
});

test("ensureProcessGroupDead escalates to SIGKILL and confirms death for a SIGTERM-resistant process", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const child = spawnChild('process.on("SIGTERM", () => {}); setInterval(() => {}, 10)');
  await new Promise(resolve => child.once("spawn", resolve));
  await new Promise(resolve => setTimeout(resolve, 100));
  await ensureProcessGroupDead(child.pid);
  assert.equal(isProcessGroupAlive(child.pid), false);
});
