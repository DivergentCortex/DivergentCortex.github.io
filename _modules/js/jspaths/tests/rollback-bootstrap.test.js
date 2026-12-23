"use strict";

const assert = require("node:assert/strict");
const { test, mock } = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const Module = require("node:module");
const { createConsumerFixture } = require("./consumer-fixture");
const { joinPath } = require("../paths");
const { registerModuleAlias } = require("../bootstrap");
const logger = require("../../jslogger");

const REGISTRATION = Symbol.for("cortex.modules.commonjs.alias.v1");

test("failed installation rolls back the native resolver, records no completion and permits retry", () => {
  const logDirectory = fs.mkdtempSync(joinPath(os.tmpdir(), "modules-alias-log-"));
  logger.initLog(joinPath(logDirectory, "tool.modules.alias.rollback.log"));
  const fixture = createConsumerFixture(false);
  const nativeResolver = Module._resolveFilename;
  const define = Object.defineProperty;
  mock.method(Object, "defineProperty", function (...args) {
    if (args[0] === Module && args[1] === REGISTRATION) throw new Error("simulated registry write failure");
    return Reflect.apply(define, this, args);
  });
  try {
    assert.throws(() => registerModuleAlias(fixture.root), /simulated registry write failure/);
    assert.equal(Module._resolveFilename, nativeResolver);
  } finally {
    mock.restoreAll();
  }
  const records = fs.readFileSync(logger.getActiveLogPath(), "utf8").split("\n");
  const root = `root=${JSON.stringify(fixture.root)}`;
  assert.ok(records.some((line) => line.includes("registration failed") && line.includes(root)
    && line.includes("simulated registry write failure")));
  assert.ok(!records.some((line) => line.includes("completed (reused=false") && line.includes(root)));
  registerModuleAlias(fixture.root);
  assert.equal(require("@modules/jsconfig").coerceInteger("42"), 42);
});
