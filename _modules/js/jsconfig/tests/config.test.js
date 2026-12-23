"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const logger = require("../../jslogger");
const config = require("../index.js");

const logDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "modules-config-log-"));
logger.initLog(path.join(logDirectory, "cfg.modules.config.log"));

test("CommonJS entry publishes exactly the initial config contract", () => {
  assert.deepEqual(Object.keys(config).sort(),
    ["coerceInteger", "getEnvInteger", "readEnv", "requireEnv"]);
});

test("environment reads trim text, preserve defaults and require present values", () => {
  const key = "CORTEX_MODULES_3120_TEST";
  const previous = process.env[key];
  try {
    delete process.env[key];
    const fallback = { unchanged: true };
    assert.equal(config.readEnv(key, fallback), fallback);
    assert.equal(config.readEnv(key), undefined);
    assert.equal(config.getEnvInteger(key, 12), 12);
    assert.equal(config.getEnvInteger(key), undefined);
    assert.throws(() => config.requireEnv(key), TypeError);
    for (const blank of ["", " ", "\t\n"]) {
      process.env[key] = blank;
      assert.equal(config.readEnv(key, fallback), fallback);
      assert.equal(config.getEnvInteger(key, 12), 12);
      assert.throws(() => config.requireEnv(key), TypeError);
    }
    process.env[key] = "  42 \t";
    assert.equal(config.readEnv(` ${key} `), "42");
    assert.equal(config.requireEnv(key), "42");
    assert.equal(config.getEnvInteger(key), 42);
    process.env[key] = "0";
    assert.equal(config.getEnvInteger(key), 0);
    process.env[key] = "-2";
    assert.equal(config.getEnvInteger(key), -2);
    for (const invalid of ["1.2", "Infinity", "NaN", "private-config-marker"]) {
      process.env[key] = invalid;
      assert.throws(() => config.getEnvInteger(key), TypeError);
    }
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
});

test("empty names fail consistently at each environment entry", () => {
  for (const name of [undefined, null, "", " \t"]) {
    for (const read of [config.readEnv, config.requireEnv, config.getEnvInteger]) {
      assert.throws(() => read(name), TypeError);
    }
  }
});

test("integer coercion preserves known native and text results", () => {
  for (const [value, expected] of [[undefined, undefined], [null, undefined], ["", undefined],
    [" ", 0], [0, 0], [-2, -2], [42, 42], [" 42 ", 42], ["1e2", 100], ["0x10", 16],
    [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    [Number.MAX_SAFE_INTEGER + 1, Number.MAX_SAFE_INTEGER + 1], [3n, 3], [[2], 2]]) {
    assert.equal(config.coerceInteger(value), expected);
  }
  for (const value of [undefined, null, ""]) {
    assert.equal(config.coerceInteger(value, 7), 7);
    for (const invalidDefault of [null, "7", 1.5, Infinity, NaN]) {
      assert.throws(() => config.coerceInteger(value, invalidDefault), TypeError);
    }
  }
  for (const value of [1.1, Infinity, -Infinity, NaN, "1.1", "Infinity", "NaN",
    "private-config-marker", true, false, {}, Symbol("invalid")]) {
    assert.throws(() => config.coerceInteger(value), TypeError);
  }
});

test("canonical logging records decisions without raw configuration values", () => {
  const logs = fs.readFileSync(logger.getActiveLogPath(), "utf8");
  assert.match(logs, /component="readEnv"/);
  assert.match(logs, /component="coerceInteger"/);
  assert.match(logs, /reason=non_finite_or_non_integer/);
  assert.doesNotMatch(logs, /private-config-marker/);
});
