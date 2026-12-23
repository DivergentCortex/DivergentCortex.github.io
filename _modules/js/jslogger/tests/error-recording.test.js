"use strict";

// Safe error recording uses the real CMTrace sink, the same cases as pylogger's test_error_recording.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { closeLog, initLog, log, logError } = require("..");

const read = (directory, prefix) => fs.readFileSync(
  path.join(directory, fs.readdirSync(directory).find((name) => name.startsWith(prefix))), "utf-8");

test("the record has frames and field names but no secret values", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-errors-"));
  initLog(path.join(directory, "safe.log"), false, "safe-error");
  initLog(path.join(directory, "other.log"), false, "other-error");
  log("unrelated", "info", { target: "other-error" });
  const secret = "private-canary-value";
  class UnprintableError extends Error {}
  function raiseIt() {
    throw new UnprintableError(secret, { cause: new Error(secret) });
  }
  function recordFailure() {
    try {
      raiseIt();
    } catch (error) {
      logError(error, { target: "safe-error", context: { password: secret, "<ké>": error } });
    }
  }
  recordFailure();
  const content = read(directory, "safe_");
  assert.ok(!content.includes(secret));
  assert.ok(content.includes('"password": "[omitted]"'));
  assert.ok(content.includes('"\\u003ck\\u00e9\\u003e": "[omitted]"'));
  assert.ok(content.includes('"exception_type": "UnprintableError"'));
  assert.ok(content.includes('"code": "internal_error", "exception_type"'));
  assert.ok(content.includes('"frames": [{"filename":'));
  assert.ok(content.includes('component="recordFailure"'));
  assert.match(content, /file="error-recording\.test\.js:\d+"/);
  assert.ok(content.includes('type="3"'));
  assert.equal(content.trimEnd().split("\n").length, 1);
  assert.ok(!read(directory, "other_").includes("Operation failed"));
  closeLog("safe-error");
  closeLog("other-error");
});

test("requiring jslogger and logging ordinary messages leaves jserrors unloaded", () => {
  const { execFileSync } = require("node:child_process");
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-lazy-"));
  const indexPath = path.resolve(__dirname, "..", "index.js");
  const script = `
    const path = require("node:path");
    const { closeLog, initLog, log } = require(${JSON.stringify(indexPath)});
    initLog(path.join(${JSON.stringify(directory)}, "app.log"), false);
    log("ordinary message");
    closeLog();
    console.log(JSON.stringify(Object.keys(require.cache)));
  `;
  const stdout = execFileSync(process.execPath, ["-e", script], { encoding: "utf8" });
  const loaded = JSON.parse(stdout);
  assert.equal(loaded.some((p) => p.includes("jserrors")), false);
});
