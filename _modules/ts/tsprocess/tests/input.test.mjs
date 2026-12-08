import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { execFileWithInput } from "../dist/index.js";

const logDir = mkdtempSync(join(tmpdir(), "tsprocess-input-"));
initLog(join(logDir, "input.log"), false, "default", { level: "debug" });
const logs = () => readdirSync(logDir).filter(name => name.endsWith(".log"))
  .map(name => readFileSync(join(logDir, name), "utf8")).join("");
const run = (script, options = {}) => execFileWithInput(process.execPath, ["-e", script],
  { timeoutMs: 3000, stdin: "", env: {}, ...options });
const echoStdin = 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>process.stdout.write(d))';

test("delivers text and bytes on stdin exactly, then closes it", async () => {
  assert.deepEqual(await run(echoStdin, { stdin: "payload é中" }),
    { stdout: "payload é中", stderr: "", code: 0 });
  assert.deepEqual(await run(echoStdin, { stdin: new Uint8Array([104, 105]) }),
    { stdout: "hi", stderr: "", code: 0 });
});

test("environment is explicit and never inherited", async () => {
  process.env.TSPROCESS_AMBIENT_MARKER = "ambient";
  try {
    const keys = JSON.parse((await run('process.stdout.write(JSON.stringify(Object.keys(process.env).sort()))',
      { env: { EXPLICIT_ONE: "1", EXPLICIT_TWO: "2" } })).stdout);
    assert.deepEqual(keys, ["EXPLICIT_ONE", "EXPLICIT_TWO"]);
  } finally {
    delete process.env.TSPROCESS_AMBIENT_MARKER;
  }
});

test("caller env object is not mutated and values arrive intact", async () => {
  const env = { VALUE: "a b=c" };
  assert.equal((await run('process.stdout.write(process.env.VALUE)', { env })).stdout, "a b=c");
  assert.deepEqual(env, { VALUE: "a b=c" });
});

test("cwd is applied", async () => {
  const directory = realpathSync(logDir);
  assert.equal((await run("process.stdout.write(process.cwd())", { cwd: directory })).stdout, directory);
});

test("nonzero exit is preserved without a failure reason", async () => {
  assert.deepEqual(await run('process.stdout.write("partial"); process.exitCode = 7'),
    { stdout: "partial", stderr: "", code: 7 });
});

test("child that never reads a large stdin is not an error", async () => {
  const result = await run('process.stdout.write("done")', { stdin: "x".repeat(8_000_000) });
  assert.deepEqual(result, { stdout: "done", stderr: "", code: 0 });
  assert.ok(!logs().includes("stdin failed"), "an early-closed stdin pipe (EPIPE) is not logged as a failure");
});

test("timeout kills SIGTERM-resistant commands and keeps the prefix", { timeout: 4000 }, async () => {
  const result = await run('process.on("SIGTERM",()=>{}); process.stdout.write("ready"); setInterval(()=>{},10)', { timeoutMs: 400 });
  assert.deepEqual(result, { stdout: "ready", stderr: "", code: 1, failure: "timeout" });
});

test("timeout also bounds a child that stalls the stdin pipe", { timeout: 4000 }, async () => {
  const result = await run("setInterval(()=>{},10)", { timeoutMs: 400, stdin: "y".repeat(8_000_000) });
  assert.equal(result.failure, "timeout");
  assert.equal(result.code, 1);
});

test("combined output over the configured cap is an explicit failure with the bounded prefix", async () => {
  const result = await run('process.stdout.write("a".repeat(900)); process.stderr.write("b".repeat(900)); setInterval(()=>{},10)',
    { maxOutputBytes: 1000 });
  assert.equal(result.failure, "output-limit");
  assert.equal(result.code, 1);
  assert.equal(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr), 1000);
});

test("default cap is 1 MiB combined", async () => {
  const result = await run('process.stdout.write("a".repeat(700000)); process.stderr.write("b".repeat(700000)); setInterval(()=>{},10)');
  assert.equal(result.failure, "output-limit");
  assert.equal(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr), 1_048_576);
});

test("output exactly at the cap succeeds", async () => {
  assert.deepEqual(await run('process.stdout.write("a".repeat(100))', { maxOutputBytes: 100 }),
    { stdout: "a".repeat(100), stderr: "", code: 0 });
});

test("POSIX deadline kills descendants holding captured pipes", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const result = await run('require("node:child_process").spawn(process.execPath,["-e","setInterval(()=>{},10)"],{stdio:["ignore",1,2]})', { timeoutMs: 400 });
  assert.equal(result.failure, "timeout");
});

test("launch failure and bad arguments resolve code 1 with a reason and never reject", async () => {
  const base = { timeoutMs: 500, stdin: "", env: {} };
  assert.deepEqual(await execFileWithInput("missing-command-tsprocess-input", [], base),
    { stdout: "", stderr: "", code: 1, failure: "launch", nativeCode: "ENOENT" });
  const nulCommand = await execFileWithInput("invalid\u0000command", [], base);
  assert.equal(nulCommand.failure, "launch");
  assert.equal(nulCommand.nativeCode, "ERR_INVALID_ARG_VALUE");
  const invalid = [
    ["", [], base], [process.execPath, "-e", base], [process.execPath, [1], base],
    [process.execPath, [], undefined], [process.execPath, [], { ...base, env: undefined }],
    [process.execPath, [], { ...base, env: { A: 1 } }], [process.execPath, [], { ...base, stdin: 5 }],
    [process.execPath, [], { ...base, timeoutMs: 0 }], [process.execPath, [], { ...base, timeoutMs: 2_147_483_648 }],
    [process.execPath, [], { ...base, timeoutMs: NaN }], [process.execPath, [], { ...base, maxOutputBytes: 0 }],
    [process.execPath, [], { ...base, maxOutputBytes: 1.5 }], [process.execPath, [], { ...base, cwd: "" }],
  ];
  for (const [cmd, args, options] of invalid) {
    assert.deepEqual(await execFileWithInput(cmd, args, options), { stdout: "", stderr: "", code: 1, failure: "invalid-argument" });
  }
});

test("a child ended by an outside SIGTERM reports the signal with code 1 and no failure", { timeout: 4000 }, async () => {
  if (process.platform === "win32") return;
  const result = await run('process.stdout.write("partial"); process.kill(process.pid, "SIGTERM"); setInterval(()=>{},10)');
  assert.deepEqual(result, { stdout: "partial", stderr: "", code: 1, signal: "SIGTERM" });
});

test("signal and nativeCode stay absent on exits, timeouts, overflow and bad arguments", { timeout: 4000 }, async () => {
  const exited = await run("process.exitCode = 3");
  assert.deepEqual(exited, { stdout: "", stderr: "", code: 3 });
  const timedOut = await run("setInterval(()=>{},10)", { timeoutMs: 300 });
  assert.equal(timedOut.failure, "timeout");
  assert.ok(!("signal" in timedOut) && !("nativeCode" in timedOut));
  const overflowed = await run('process.stdout.write("a".repeat(50)); setInterval(()=>{},10)', { maxOutputBytes: 10 });
  assert.equal(overflowed.failure, "output-limit");
  assert.ok(!("signal" in overflowed) && !("nativeCode" in overflowed));
  const refused = await execFileWithInput("", [], { timeoutMs: 500, stdin: "", env: {} });
  assert.deepEqual(refused, { stdout: "", stderr: "", code: 1, failure: "invalid-argument" });
});

test("stdin, env values, argv and output never reach logs", async () => {
  const marker = "test-sensitive-marker-2761";
  const result = await execFileWithInput(process.execPath,
    ["-e", `process.stdout.write(process.argv[1] + process.env.SECRET)`, marker + "-argv"],
    { timeoutMs: 3000, stdin: marker + "-stdin", env: { SECRET: marker + "-env" } });
  assert.equal(result.stdout, `${marker}-argv${marker}-env`);
  await execFileWithInput(marker + "-missing", [], { timeoutMs: 500, stdin: marker + "-stdin", env: { SECRET: marker + "-env" } });
  const text = logs();
  assert.ok(text.includes("Starting bounded command with input"));
  assert.ok(text.includes("Command with input completed"));
  assert.ok(!text.includes(marker));
});
