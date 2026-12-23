// Safe error recording uses the real CMTrace sink, the same cases as pylogger's test_error_recording.
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { test } from "node:test";
import { closeLog, initLog, log, logError } from "../dist/index.js";

const read = (directory, prefix) => fs.readFileSync(
  path.join(directory, fs.readdirSync(directory).find((name) => name.startsWith(prefix))), "utf-8");

test("the record has frames and field names but no secret values", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-errors-"));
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
  assert.match(content, /file="error-recording\.test\.mjs:\d+"/);
  assert.ok(content.includes('type="3"'));
  assert.equal(content.trimEnd().split("\n").length, 1);
  assert.ok(!read(directory, "other_").includes("Operation failed"));
  closeLog("safe-error");
  closeLog("other-error");
});

test("importing tslogger and path-based initLog leaves tserrors and tspaths unloaded", async () => {
  const { execFileSync } = await import("node:child_process");
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-lazy-"));
  const distIndex = new URL("../dist/index.js", import.meta.url).href;
  const script = `
    import { createRequire } from "node:module";
    import * as path from "node:path";
    import { closeLog, initLog, log } from ${JSON.stringify(distIndex)};
    const req = createRequire(import.meta.url);
    initLog(path.join(${JSON.stringify(directory)}, "app.log"), false);
    log("ordinary message");
    closeLog();
    console.log(JSON.stringify(Object.keys(req.cache)));
  `;
  const stdout = execFileSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" });
  const loaded = JSON.parse(stdout);
  assert.equal(loaded.some((p) => p.includes("tserrors")), false);
  assert.equal(loaded.some((p) => p.includes("tspaths")), false);
});
