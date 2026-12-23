"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { initLog, log, declareTarget, closeLog, isTargetKnown, getActiveLogPath } = require("../logger.js");

function folder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "modules-js-jslogger-targets-"));
  t.after(() => {
    closeLog();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}

test("records for a declared target are dropped until a host opens it", (t) => {
  const dir = folder(t);
  initLog(path.join(dir, "host.log"));
  declareTarget("library.declared");
  assert.equal(isTargetKnown("library.declared"), true);
  log("before open", "info", { target: "library.declared" });
  assert.equal(getActiveLogPath("library.declared"), null);
  assert.doesNotMatch(fs.readFileSync(getActiveLogPath(), "utf8"), /before open/);
  initLog(path.join(dir, "library.log"), false, "library.declared");
  log("after open", "info", { target: "library.declared" });
  assert.match(fs.readFileSync(getActiveLogPath("library.declared"), "utf8"), /after open/);
});

test("declareTarget refuses a blank name", () => {
  for (const name of ["", "  ", null, 7]) assert.throws(() => declareTarget(name), TypeError);
});

test("closeLog releases one target or every target", (t) => {
  const dir = folder(t);
  initLog(path.join(dir, "one.log"), false, "one");
  initLog(path.join(dir, "two.log"), false, "two");
  closeLog("one");
  assert.equal(isTargetKnown("one"), false);
  assert.equal(isTargetKnown("two"), true);
  closeLog();
  assert.equal(isTargetKnown("two"), false);
  assert.equal(isTargetKnown("default"), true);
});

test("consoleLevel filters the console only", (t) => {
  const dir = folder(t);
  initLog(path.join(dir, "console.log"), true, "console", { consoleLevel: "WARNING" });
  const write = t.mock.method(process.stdout, "write", () => true);
  log("quiet record", "info", { target: "console" });
  log("loud record", "error", { target: "console" });
  const echoed = write.mock.calls.map((call) => String(call.arguments[0])).join("");
  write.mock.restore();
  assert.doesNotMatch(echoed, /quiet record/);
  assert.match(echoed, /loud record/);
  assert.match(fs.readFileSync(getActiveLogPath("console"), "utf8"), /quiet record/);
});

test("an unknown consoleLevel is refused before a file exists", (t) => {
  const dir = path.join(folder(t), "absent");
  assert.throws(
    () => initLog(path.join(dir, "bad.log"), true, "bad", { consoleLevel: "loud" }),
    { name: "RangeError", message: "Unknown console log level." },
  );
  assert.equal(fs.existsSync(dir), false);
});
