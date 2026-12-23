"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const Module = require("node:module");
const { createConsumerFixture } = require("./consumer-fixture");
const { joinPath } = require("../paths");
const { registerModuleAlias } = require("../bootstrap");

test("materialized bridge resolves aliases without the source tree link", () => {
  const fixture = createConsumerFixture(true);
  assert.equal(fs.lstatSync(joinPath(fixture.root, "_modules")).isSymbolicLink(), false);
  registerModuleAlias(fixture.root);
  const logger = require("@modules/jslogger");
  const logDirectory = fs.mkdtempSync(joinPath(os.tmpdir(), "modules-alias-log-"));
  logger.initLog(joinPath(logDirectory, "tool.modules.alias.packaged.log"));
  const consumer = {
    config: require("@modules/jsconfig"),
    validate: require("@modules/jsvalidate"),
    paths: require("@modules/jspaths"),
  };
  assert.equal(consumer.config.getEnvInteger("MODULES_ABSENT_3154", 42), 42);
  assert.equal(consumer.validate.requirePositiveInteger(42), 42);
  assert.equal(consumer.paths.joinPath("a", "b"), joinPath("a", "b"));
  assert.ok(require.resolve("@modules/jsconfig").startsWith(joinPath(fixture.root, "_modules", "js")));
  const resolver = Module._resolveFilename;
  assert.equal(consumer.paths.registerModuleAlias(fixture.root), joinPath(fixture.root, "_modules", "js"));
  assert.equal(Module._resolveFilename, resolver);
  const secondCopy = require("../index");
  assert.equal(secondCopy.registerModuleAlias(fixture.root), joinPath(fixture.root, "_modules", "js"));
  assert.equal(Module._resolveFilename, resolver);
});
