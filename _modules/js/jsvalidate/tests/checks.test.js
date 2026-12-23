"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const logger = require("../../jslogger");
const { requirePositiveInteger } = require("../index.js");
const { coerceInteger } = require("../../jsconfig");

const logDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "modules-validate-log-"));
logger.initLog(path.join(logDirectory, "cfg.modules.validate.log"), false, "default", { level: "debug" });

test("CommonJS entry preserves integer assertion and publishes schema validation", () => {
  assert.deepEqual(Object.keys(require("../index.js")).sort(),
    ["requirePositiveInteger", "validateMessageSchema"]);
});

test("positive safe integer boundaries are returned unchanged", () => {
  for (const value of [1, 2, 42, Number.MAX_SAFE_INTEGER]) {
    assert.equal(requirePositiveInteger(value), value);
  }
});

test("all other types and unsafe, nonpositive or nonintegral numbers fail", () => {
  for (const value of [0, -0, -1, 0.5, 1.5, NaN, Infinity, -Infinity,
    Number.MAX_SAFE_INTEGER + 1, Number.MIN_SAFE_INTEGER,
    "1", "", " ", undefined, null, true, false, 1n, Symbol("invalid"),
    [], [1], {}, new Number(1), { valueOf: () => 1 }]) {
    assert.throws(() => requirePositiveInteger(value), TypeError);
  }
});

test("optional setting name identifies the rejected contract", () => {
  assert.throws(() => requirePositiveInteger(0, "stagingThreshold"),
    { name: "TypeError", message: "stagingThreshold must be a positive safe integer." });
  assert.throws(() => requirePositiveInteger(0), /Value must be/);
});

test("configuration coercion and validation have separate responsibilities", () => {
  assert.equal(requirePositiveInteger(coerceInteger(" 16 ")), 16);
  assert.throws(() => requirePositiveInteger("16"), TypeError);
  assert.throws(() => requirePositiveInteger(coerceInteger("0")), TypeError);
  assert.throws(() => requirePositiveInteger(coerceInteger("9007199254740992")), TypeError);
});

test("canonical logs attribute decisions and omit rejected values", () => {
  assert.throws(() => requirePositiveInteger("private-validation-marker"), TypeError);
  const logs = fs.readFileSync(logger.getActiveLogPath(), "utf8");
  assert.match(logs, /component="requirePositiveInteger"/);
  assert.match(logs, /reason=not_safe_positive_integer/);
  assert.match(logs, /result=accepted/);
  assert.doesNotMatch(logs, /private-validation-marker/);
});
