"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { runCommand, waitFor, ProcessError, ProcessTimeout, ProcessOutputLimit } = require("../index");

const NODE = process.execPath;
const env = process.env;
const run = (code, options) => runCommand([NODE, "-e", code], Object.assign({ timeoutMs: 10000, env }, options || {}));

test("runCommand returns stdout, stderr and the exit code, and a nonzero exit is returned, not thrown", async () => {
  const ok = await run("process.stdout.write('out'); process.stderr.write('err');");
  assert.deepEqual(ok, { returncode: 0, stdout: "out", stderr: "err", signal: null });
  const bad = await run("process.stderr.write('nope'); process.exit(3);");
  assert.deepEqual([bad.returncode, bad.stderr], [3, "nope"]);
});

test("runCommand passes arguments untouched, runs in cwd and uses only the environment it is given", async () => {
  const result = await runCommand([NODE, "-e", "process.stdout.write(process.argv[1] + '|' + process.cwd() + '|' + (process.env.ONLY || ''))", "a b;c"],
    { timeoutMs: 10000, env: { ONLY: "yes" }, cwd: "/tmp" });
  assert.equal(result.stdout, "a b;c|/tmp|yes");
});

test("runCommand writes stdin then closes it, and a command that ignores its input is not an error", async () => {
  const echoed = await run("let s=''; process.stdin.on('data',d=>s+=d); process.stdin.on('end',()=>process.stdout.write(s.toUpperCase()));", { stdin: "hello" });
  assert.equal(echoed.stdout, "HELLO");
  const ignored = await run("process.exit(0);", { stdin: "x".repeat(1000000) });
  assert.equal(ignored.returncode, 0);
  const closed = await run("process.stdin.on('data',()=>{}); process.stdin.on('end',()=>process.stdout.write('closed'));");
  assert.equal(closed.stdout, "closed");
});

test("a command past its deadline is killed with its whole process group", async () => {
  const began = Date.now();
  await assert.rejects(run("require('child_process').spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'inherit'}); setInterval(()=>{},1000);", { timeoutMs: 300 }),
    (e) => e instanceof ProcessTimeout && e.message === "Command exceeded its configured deadline.");
  assert.ok(Date.now() - began < 5000);
});

test("output past the limit fails with the fixed limit message and kills the command", async () => {
  await assert.rejects(run("process.stdout.write('x'.repeat(5000)); setInterval(()=>{},1000);", { maxOutputBytes: 1000 }),
    (e) => e instanceof ProcessOutputLimit && e.message === "Command exceeded its configured output limit.");
  const within = await run("process.stdout.write('x'.repeat(900));", { maxOutputBytes: 1000 });
  assert.equal(within.stdout.length, 900);
});

test("a command that cannot start fails with a fixed message that omits the command, and keeps the OS code", async () => {
  await assert.rejects(runCommand(["/nonexistent/secret-binary-name", "--token=abc"], { timeoutMs: 1000, env }),
    (e) => e instanceof ProcessError && e.code === "ENOENT" && e.message === "Command could not be started."
      && !e.message.includes("secret") && !e.message.includes("abc"));
});

test("runCommand refuses a shell string, a missing deadline, a missing environment and bad limits", async () => {
  await assert.rejects(runCommand("echo hi", { timeoutMs: 1000, env }), TypeError);
  await assert.rejects(runCommand([], { timeoutMs: 1000, env }), TypeError);
  await assert.rejects(runCommand([NODE], { env }), RangeError);
  await assert.rejects(runCommand([NODE], { timeoutMs: 0, env }), RangeError);
  await assert.rejects(runCommand([NODE], { timeoutMs: 1000 }), TypeError);
  await assert.rejects(runCommand([NODE], { timeoutMs: 1000, env, maxOutputBytes: 1.5 }), RangeError);
  await assert.rejects(runCommand([NODE], { timeoutMs: 1000, env, stdin: 5 }), TypeError);
});

test("waitFor returns the first truthy probe result, tries again on a falsy one and times out", async () => {
  let calls = 0;
  const value = await waitFor(async () => (++calls < 3 ? null : "ready"), { timeoutMs: 2000, intervalMs: 5 });
  assert.deepEqual([value, calls], ["ready", 3]);
  await assert.rejects(waitFor(() => false, { timeoutMs: 80, intervalMs: 10 }),
    (e) => e instanceof ProcessTimeout && e.message === "Readiness probe exceeded its configured deadline.");
  await assert.rejects(waitFor(() => { throw new Error("probe broke"); }, { timeoutMs: 1000 }), /probe broke/);
  await assert.rejects(waitFor(() => true, { timeoutMs: -1 }), RangeError);
});
