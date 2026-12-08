import assert from "node:assert/strict";
import { test } from "node:test";
import { AsyncLocalStorage } from "node:async_hooks";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { configureLogging, initLog, log } from "../dist/index.js";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-concurrency-"));
initLog(path.join(root, "concurrency.log"));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const readLogs = () => fs.readdirSync(root).filter(name => name.endsWith(".log"))
  .map(name => fs.readFileSync(path.join(root, name), "utf8")).join("");

function captureStderr() {
  const original = process.stderr.write;
  let text = "";
  process.stderr.write = chunk => { text += String(chunk); return true; };
  return { text: () => text, restore: () => { process.stderr.write = original; } };
}

test("overlapping host requests keep their own context and failure isolation across an await", async () => {
  const requests = new AsyncLocalStorage();
  const relayed = [];
  configureLogging({
    context: () => requests.getStore()?.name,
    sinks: [async record => {
      const before = requests.getStore()?.name;
      await delay(5);
      const after = requests.getStore()?.name;
      relayed.push({ message: record.message, context: record.context, before, after });
      if (requests.getStore()?.failRelay) throw new Error("relay unavailable");
    }],
  });
  const stderr = captureStderr();
  let outcomes;
  try {
    const request = (name, failRelay, pause) => requests.run({ name, failRelay }, async () => {
      log(`${name}-start`);
      await delay(pause);
      log(`${name}-finish`);
      return name;
    });
    outcomes = await Promise.all([request("request-a", false, 20), request("request-b", true, 5), request("request-c", false, 10)]);
    await delay(60);
  } finally {
    stderr.restore();
    configureLogging({});
  }
  assert.deepEqual(outcomes, ["request-a", "request-b", "request-c"]);
  assert.equal(relayed.length, 6);
  for (const entry of relayed) {
    const owner = entry.message.slice(0, "request-x".length);
    assert.equal(entry.context, owner, `record ${entry.message} carries its own request context`);
    assert.equal(entry.before, owner, `sink read ${owner} before its await`);
    assert.equal(entry.after, owner, `sink read ${owner} after its await`);
  }
  const failures = stderr.text().split("\n").filter(line => line.includes("failed"));
  assert.equal(failures.length, 2, "only request-b's relay failed, once per record");
  assert.ok(readLogs().includes("request-a-finish") && readLogs().includes("request-c-finish"));
});

test("a sink failure names the failing sink by position and never carries the record or the error", async () => {
  const detail = "sensitive-detail-7731";
  configureLogging({ sinks: [
    () => { throw new Error(detail); },
    async () => { throw new Error(detail); },
    () => {},
  ] });
  const stderr = captureStderr();
  try {
    log(`record-body-${detail}`);
    await delay(20);
  } finally {
    stderr.restore();
    configureLogging({});
  }
  const lines = stderr.text().split("\n").filter(Boolean).sort();
  assert.deepEqual(lines, ["[tslogger] sink[0] failed", "[tslogger] sink[1] failed"]);
  assert.ok(!stderr.text().includes(detail));
});
