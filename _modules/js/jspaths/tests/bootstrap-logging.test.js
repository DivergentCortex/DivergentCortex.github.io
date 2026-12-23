"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const { test, mock } = require("node:test");
const { createConsumerFixture } = require("./consumer-fixture");
const { registerModuleAlias, joinPath } = require("../index");
const logger = require("../../jslogger");

test("bootstrap and fixture diagnostics identify inputs, outcomes and failure causes", () => {
  const logDirectory = fs.mkdtempSync(joinPath(os.tmpdir(), "modules-alias-log-"));
  logger.initLog(joinPath(logDirectory, "tool.modules.alias.fixture.log"), false, "default", { level: "debug" });
  const failure = new Error("fixture probe\nsecond line");
  failure.code = "EACCES";
  mock.method(fs, "mkdtempSync", () => { throw failure; });
  try {
    assert.throws(() => createConsumerFixture(true), (error) => error === failure);
  } finally {
    mock.restoreAll();
  }
  assert.throws(() => registerModuleAlias("relative\nroot"), TypeError);
  assert.throws(() => registerModuleAlias(Object.create(null)), TypeError);
  const fixture = createConsumerFixture(false);
  const packaged = createConsumerFixture(true);
  registerModuleAlias(fixture.root);
  registerModuleAlias(fixture.root);
  require.resolve("@modules/jsconfig");
  assert.throws(() => require("@modules/not-installed"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/bad\nname"), { code: "MODULE_NOT_FOUND" });
  const conflict = joinPath(fixture.root, "different");
  assert.throws(() => registerModuleAlias(conflict), { code: "ERR_MODULE_ALIAS_CONFLICT" });

  const records = fs.readFileSync(logger.getActiveLogPath(), "utf8").split("\n");
  const bridge = JSON.stringify(joinPath(fixture.root, "_modules", "js"));
  const requested = records.find((line) => line.includes("registration requested")
    && line.includes(`root=${JSON.stringify(fixture.root)}`));
  assert.ok(requested);
  for (const reused of ["true", "false"]) {
    assert.ok(records.some((line) => line.includes(`completed (reused=${reused},`)
      && line.includes(`bridge=${bridge}`)));
  }
  const resolved = records.find((line) => line.includes("module resolution completed")
    && line.includes('request="@modules/jsconfig"') && line.includes(`bridge=${bridge}`));
  assert.ok(resolved);
  assert.ok(resolved.includes(`filename=${JSON.stringify(require.resolve("../../jsconfig"))}`));
  const missing = records.find((line) => line.includes("module resolution failed")
    && line.includes('request="@modules/not-installed"') && line.includes(`bridge=${bridge}`));
  assert.ok(missing);
  assert.ok(missing.includes('error_type="Error", error_code="MODULE_NOT_FOUND"'));
  assert.ok(missing.includes("Cannot find module"));
  const rejectedRoot = records.find((line) => line.includes("registration failed")
    && line.includes(`root=${JSON.stringify(conflict)}`));
  assert.ok(rejectedRoot);
  assert.ok(rejectedRoot.includes(`active_bridge=${bridge}`));
  assert.ok(rejectedRoot.includes('error_code="ERR_MODULE_ALIAS_CONFLICT"'));
  assert.ok(rejectedRoot.includes("installed resolver"));
  assert.ok(records.some((line) => line.includes('root="relative\\nroot"')
    && line.includes('error_type="TypeError"')));
  assert.ok(records.some((line) => line.includes('request="@modules/bad\\nname"')
    && line.includes('error="Invalid canonical module alias."')));
  const fixtureFailure = records.find((line) => line.includes("fixture creation failed")
    && line.includes('error="fixture probe\\nsecond line"'));
  assert.ok(fixtureFailure);
  assert.ok(fixtureFailure.includes('packaged=true, source='));
  assert.ok(fixtureFailure.includes('destination='));
  assert.ok(fixtureFailure.includes('error_type="Error", error_code="EACCES"'));
  assert.ok(records.some((line) => line.includes("fixture creation completed (packaged=false,")
    && line.includes(`root=${JSON.stringify(fixture.root)}`)));
  assert.ok(records.some((line) => line.includes("fixture creation completed (packaged=true,")
    && line.includes(`root=${JSON.stringify(packaged.root)}`)));
});
