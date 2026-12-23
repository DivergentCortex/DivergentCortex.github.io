"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const Module = require("node:module");
const { createConsumerFixture } = require("./consumer-fixture");
const { registerModuleAlias, joinPath } = require("../index");
const logger = require("../../jslogger");

test("linked consumer uses canonical native CommonJS aliases without local loader code", () => {
  const nativeResolver = Module._resolveFilename;
  assert.throws(() => registerModuleAlias("relative"), TypeError);
  assert.equal(Module._resolveFilename, nativeResolver);
  const fixture = createConsumerFixture(false);
  assert.throws(() => registerModuleAlias(joinPath(fixture.root, "missing")), { code: "MODULE_NOT_FOUND" });
  assert.equal(Module._resolveFilename, nativeResolver);
  const logDirectory = fs.mkdtempSync(joinPath(os.tmpdir(), "modules-alias-log-"));
  logger.initLog(joinPath(logDirectory, "tool.modules.alias.consumer.log"));
  registerModuleAlias(fixture.root);
  const consumer = {
    config: require("@modules/jsconfig"),
    validate: require("@modules/jsvalidate"),
    logger: require("@modules/jslogger"),
    paths: require("@modules/jspaths"),
  };
  assert.equal(consumer.config, require("../../jsconfig"));
  assert.equal(consumer.validate, require("../../jsvalidate"));
  assert.equal(consumer.logger, logger);
  assert.equal(consumer.config.coerceInteger("42"), 42);
  assert.equal(consumer.validate.requirePositiveInteger(42), 42);
  assert.throws(() => consumer.validate.requirePositiveInteger("42"), TypeError);
  assert.deepEqual(Object.keys(consumer.config).sort(),
    ["coerceInteger", "getEnvInteger", "readEnv", "requireEnv"]);
  const resolver = Module._resolveFilename;
  assert.notEqual(resolver, nativeResolver);
  assert.equal(registerModuleAlias(fixture.root), joinPath(fixture.root, "_modules", "js"));
  assert.equal(Module._resolveFilename, resolver);
  assert.equal(require("@modules/jsconfig/config"), consumer.config);
  assert.equal(require.resolve("@modules/jsconfig", { paths: [fixture.root] }),
    require.resolve("../../jsconfig"));
  assert.equal(require("node:fs"), fs);
  assert.equal(require("fs"), fs);
  assert.equal(require("../paths").joinPath, consumer.paths.joinPath);
  assert.throws(() => require("@other/not-installed"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/../jsconfig"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/jsconfig/../config"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules//jsconfig"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/jsconfig\\config"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => require("@modules/not-installed"), { code: "MODULE_NOT_FOUND" });
  assert.throws(() => registerModuleAlias(joinPath(fixture.root, "different")),
    { code: "ERR_MODULE_ALIAS_CONFLICT" });
  assert.equal(Module._resolveFilename, resolver);
  const logs = fs.readFileSync(logger.getActiveLogPath(), "utf8");
  assert.match(logs, /CommonJS module alias registration requested/);
  assert.match(logs, /reused=false/);
  assert.match(logs, /reused=true/);
  assert.match(logs, /registration failed/);
  assert.match(logs, /module resolution failed/);
});
