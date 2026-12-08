// declareTarget: a target a library declared and no host opened drops its records; an undeclared,
// unopened name still falls back to the default target (tslogger's existing behavior, which
// pylogger does not share). Port of pylogger test_declare_target.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { declareTarget, declare_target, initLog, log } from "../dist/index.js";

function written(dir, prefix) {
  return readdirSync(dir)
    .filter((name) => name.startsWith(prefix) && name.endsWith(".log"))
    .map((name) => readFileSync(join(dir, name), "utf8"))
    .join("");
}

test("a declared target drops records until initLog opens it", () => {
  const dir = mkdtempSync(join(tmpdir(), "tslogger-declare-"));
  initLog(join(dir, "default.log"));
  assert.equal(declare_target, declareTarget);

  declareTarget("lib.declared");
  log("before the host opens it", "info", { target: "lib.declared" });
  assert.equal(written(dir, "lib.declared"), "");
  assert.equal(written(dir, "default"), "");

  initLog(join(dir, "lib.declared.log"), false, "lib.declared");
  log("after the host opens it", "info", { target: "lib.declared" });
  assert.match(written(dir, "lib.declared"), /after the host opens it/);
  assert.doesNotMatch(written(dir, "lib.declared"), /before the host opens it/);
  assert.equal(written(dir, "default"), "");
});

test("an undeclared, unopened target still falls back to the default target", () => {
  const dir = mkdtempSync(join(tmpdir(), "tslogger-undeclared-"));
  initLog(join(dir, "default.log"));
  log("typo target", "info", { target: "never.declared" });
  assert.match(written(dir, "default"), /typo target/);
});

test("declareTarget rejects an empty or non-string name", () => {
  assert.throws(() => declareTarget(""), TypeError);
  assert.throws(() => declareTarget("   "), TypeError);
  assert.throws(() => declareTarget(42), TypeError);
});
