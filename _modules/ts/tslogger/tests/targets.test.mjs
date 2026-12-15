import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { initLog, log, closeLog, isTargetKnown } from "../dist/index.js";

function folder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "modules-ts-tslogger-targets-"));
  t.after(() => {
    closeLog();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}

const read = (dir, name) => fs.readFileSync(
  path.join(dir, fs.readdirSync(dir).find((file) => file.startsWith(`${name}_`))), "utf8",
);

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
  initLog(path.join(dir, "console.log"), true, "console", { consoleLevel: "warning" });
  const write = t.mock.method(process.stdout, "write", () => true);
  log("quiet record", "info", { target: "console" });
  log("loud record", "error", { target: "console" });
  const echoed = write.mock.calls.map((call) => String(call.arguments[0])).join("");
  write.mock.restore();
  assert.doesNotMatch(echoed, /quiet record/);
  assert.match(echoed, /loud record/);
  assert.match(read(dir, "console"), /quiet record/);
});

test("an unknown consoleLevel is refused before a file exists", (t) => {
  const dir = path.join(folder(t), "absent");
  assert.throws(
    () => initLog(path.join(dir, "bad.log"), true, "bad", { consoleLevel: "loud" }),
    { name: "RangeError", message: "Unknown console log level." },
  );
  assert.equal(fs.existsSync(dir), false);
});
