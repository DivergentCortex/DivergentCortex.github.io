import assert from "node:assert/strict";
import { test } from "node:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { configureLogging, initLog, log } from "../index.js";
import type { LogRecord, LogSink } from "../index.js";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-delivery-"));
initLog(path.join(root, "maintenance.log"));
const readLogs = (directory: string): string => fs.readdirSync(directory)
  .filter(name => name.endsWith(".log")).map(name => fs.readFileSync(path.join(directory, name), "utf8")).join("");
const tick = (): Promise<void> => new Promise(resolve => setImmediate(resolve));

test("lazy targets, cached identity, structured data and true caller attribution", () => {
  let cachedName = "cached-agent";
  let resolutions = 0;
  const records: LogRecord[] = [];
  const directory = path.join(root, "lazy");
  configureLogging({
    context: () => cachedName,
    target: name => { resolutions++; return { path: path.join(directory, name + ".log"), component: "axon-" + name }; },
    sinks: [record => { records.push(record); }],
  });
  assert.equal(fs.existsSync(directory), false);
  function consumerOperation(): void {
    log("first-direct-event", "info", { target: "filesystem", data: { relay_only: "not-file-content" } });
  }
  consumerOperation();
  cachedName = "updated-cached-agent";
  log("second-event", "notice", { target: "filesystem" });
  assert.equal(resolutions, 1);
  assert.equal(records.length, 2);
  assert.equal(records[0].context, "cached-agent");
  assert.equal(records[1].context, "updated-cached-agent");
  assert.match(records[0].source, /consumerOperation/);
  assert.ok(records[0].line > 0);
  assert.equal(records[0].component, "axon-filesystem");
  assert.deepEqual(records[0].data, { relay_only: "not-file-content" });
  assert.ok(Object.isFrozen(records[0]));
  const content = readLogs(directory);
  assert.match(content, /file="delivery\.test\.js:\d+"/);
  assert.ok(content.includes('context="cached-agent"'));
  assert.ok(!content.includes("not-file-content"));
});

test("error aliases mirror to stderr while stdout remains untouched", () => {
  let stderr = "";
  let stdout = "";
  const originalErr = process.stderr.write;
  const originalOut = process.stdout.write;
  process.stderr.write = ((chunk: string | Uint8Array) => { stderr += String(chunk); return true; }) as typeof process.stderr.write;
  process.stdout.write = ((chunk: string | Uint8Array) => { stdout += String(chunk); return true; }) as typeof process.stdout.write;
  try {
    configureLogging({ stderrLevels: ["error", "critical", "alert", "emergency"] });
    for (const level of ["error", "critical", "alert", "emergency"] as const) log("mirror-" + level, level);
    log("ordinary-record", "info");
  } finally {
    process.stderr.write = originalErr;
    process.stdout.write = originalOut;
  }
  assert.equal(stdout, "");
  assert.equal(stderr.split("\n").filter(Boolean).length, 4);
  assert.ok(stderr.includes("CRITICAL: mirror-critical"));
  assert.ok(!stderr.includes("ordinary-record"));
  assert.match(readLogs(root), /LOG\[mirror-critical\].*type="3"/);
});

test("sink failures never break the primary write or another sink", async () => {
  let received = 0;
  const relay: LogSink = record => {
    assert.ok(readLogs(root).includes(record.message));
    received++;
  };
  configureLogging({ sinks: [() => { throw new Error("sync sink"); }, async () => { throw new Error("async sink"); }, relay, relay] });
  assert.doesNotThrow(() => log("sink-failure-event"));
  await tick();
  assert.equal(received, 1);
  assert.ok(readLogs(root).includes("sink-failure-event"));
});

test("an unavailable relay does not hold the host operation open", () => {
  configureLogging({ sinks: [() => new Promise<void>(() => {})] });
  assert.equal(log("nonblocking-relay"), undefined);
});

test("async relay diagnostics do not recursively feed sinks", async () => {
  let received = 0;
  configureLogging({ sinks: [async () => {
    received++;
    await Promise.resolve();
    log("relay-own-diagnostic");
  }] });
  log("relay-origin");
  await tick();
  assert.equal(received, 1);
  assert.ok(readLogs(root).includes("relay-own-diagnostic"));
});

test("metadata getters cannot escape after the primary file write", () => {
  configureLogging({});
  const data = { get failing(): string { throw new Error("metadata getter"); } };
  assert.doesNotThrow(() => log("metadata-failure", "info", { data }));
  assert.ok(readLogs(root).includes("metadata-failure"));
});

test("provider and file failures preserve relay and host outcomes", () => {
  let received = 0;
  configureLogging({
    context: () => { throw new Error("cached reader unavailable"); },
    target: () => { throw new Error("target unavailable"); },
    stderrLevels: ["error"],
    sinks: [() => { received++; }],
  });
  assert.doesNotThrow(() => log("provider-failure", "error", { target: "unknown-target" }));
  assert.ok(readLogs(root).includes("provider-failure"));
  configureLogging({ sinks: [() => { received++; }], stderrLevels: ["error"] });
  const existing = fs.readdirSync(root).find(name => /^maintenance_\d{8}\.log$/.test(name));
  assert.ok(existing);
  const stamp = existing.match(/_(\d{8})\.log$/)?.[1];
  initLog(path.join(root, "unwritable.log"), false, "unwritable");
  fs.rmSync(path.join(root, "unwritable_" + stamp + ".log"));
  fs.mkdirSync(path.join(root, "unwritable_" + stamp + ".log"));
  assert.doesNotThrow(() => log("file-failure", "error", { target: "unwritable" }));
  assert.equal(received, 2);
  configureLogging({});
});
