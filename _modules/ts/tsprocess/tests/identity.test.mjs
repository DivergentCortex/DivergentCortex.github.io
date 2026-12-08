import assert from "node:assert/strict";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { inspectProcess, ProcessInspectionError, ProcessNotRunning } from "../dist/index.js";

initLog(join(mkdtempSync(join(tmpdir(), "tsprocess-identity-")), "identity.log"));
const posix = process.platform === "linux";

test("reports this process instance consistently", { skip: !posix }, () => {
  const first = inspectProcess(process.pid);
  assert.equal(first.pid, process.pid);
  assert.equal(first.ppid, process.ppid);
  assert.equal(first.realUid, process.getuid());
  assert.equal(first.effectiveUid, process.geteuid());
  assert.ok(first.startTicks > 0 && first.bootId.length > 0 && first.pidNamespace.startsWith("pid:"));
  assert.deepEqual(inspectProcess(process.pid), first);
});

test("distinct live processes have distinct pid and start evidence", { skip: !posix }, async () => {
  const child = spawn(process.execPath, ["-e", "setInterval(()=>{},50)"], { stdio: "ignore" });
  try {
    const mine = inspectProcess(process.pid);
    const theirs = inspectProcess(child.pid);
    assert.equal(theirs.ppid, process.pid);
    assert.notEqual(theirs.pid, mine.pid);
    assert.equal(theirs.bootId, mine.bootId);
  } finally {
    child.kill("SIGKILL");
    await new Promise(resolve => child.once("close", resolve));
  }
});

test("an exited process is not running", { skip: !posix }, async () => {
  const child = spawn(process.execPath, ["-e", ""], { stdio: "ignore" });
  const pid = child.pid;
  await new Promise(resolve => child.once("close", resolve));
  assert.throws(() => inspectProcess(pid), error => error instanceof ProcessNotRunning && error instanceof ProcessInspectionError);
});

test("invalid process ids are rejected before any procfs read", () => {
  for (const pid of [0, -1, 1.5, NaN, "1", undefined]) assert.throws(() => inspectProcess(pid), RangeError);
});
