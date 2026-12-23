"use strict";

// File level gate of jslogger: default drops verbose and debug, CMLOG_LEVEL and the level option
// switch them on, an invalid level is refused before any file opens, the console is not gated.
// Mirrors pylogger tests/test_file_level.py.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { afterEach, beforeEach, describe, it } = require("node:test");

const logger = require("../logger.js");

let counter = 0;
let tmp;
let savedEnv;

function openTarget(options, enableConsole = false) {
  const name = `gate${++counter}`;
  logger.initLog(path.join(tmp, "logs", `${name}.log`), enableConsole, name, options);
  return name;
}

function written() {
  const dir = path.join(tmp, "logs");
  if (!fs.existsSync(dir)) return "";
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".log"))
    .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
    .join("");
}

function emitAll(target) {
  logger.log("m-debug", "debug", { target });
  logger.log("m-verbose", "verbose", { target });
  logger.log("m-info", "info", { target });
  logger.log("m-success", "success", { target });
  logger.log("m-warning", "warning", { target });
  logger.log("m-error", "error", { target });
}

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-gate-"));
  savedEnv = process.env.CMLOG_LEVEL;
  delete process.env.CMLOG_LEVEL;
});

afterEach(() => {
  if (savedEnv === undefined) delete process.env.CMLOG_LEVEL;
  else process.env.CMLOG_LEVEL = savedEnv;
});

describe("file level gate", () => {
  it("drops verbose and debug by default and keeps the rest", () => {
    emitAll(openTarget());
    const text = written();
    assert.ok(!text.includes("m-debug"));
    assert.ok(!text.includes("m-verbose"));
    for (const kept of ["m-info", "m-success", "m-warning", "m-error"]) {
      assert.ok(text.includes(kept), kept);
    }
  });

  for (const [value, debugKept, verboseKept] of [
    ["verbose", false, true],
    ["debug", true, true],
    ["DEBUG", true, true],
    [" Verbose ", false, true],
    ["info", false, false],
  ]) {
    it(`CMLOG_LEVEL=${JSON.stringify(value)} switches the file gate`, () => {
      process.env.CMLOG_LEVEL = value;
      emitAll(openTarget());
      const text = written();
      assert.equal(text.includes("m-debug"), debugKept);
      assert.equal(text.includes("m-verbose"), verboseKept);
      assert.ok(text.includes("m-info"));
      assert.ok(text.includes("m-error"));
    });
  }

  it("the level option beats CMLOG_LEVEL", () => {
    process.env.CMLOG_LEVEL = "info";
    emitAll(openTarget({ level: "debug" }));
    const text = written();
    assert.ok(text.includes("m-debug"));
    assert.ok(text.includes("m-verbose"));
  });

  it("the level option info beats CMLOG_LEVEL debug", () => {
    process.env.CMLOG_LEVEL = "debug";
    emitAll(openTarget({ level: "info" }));
    const text = written();
    assert.ok(!text.includes("m-debug"));
    assert.ok(!text.includes("m-verbose"));
    assert.ok(text.includes("m-info"));
  });

  for (const value of ["error", "warning", "nonsense", "", "10"]) {
    it(`an unrecognized CMLOG_LEVEL ${JSON.stringify(value)} keeps the default and never gates warnings`, () => {
      process.env.CMLOG_LEVEL = value;
      emitAll(openTarget());
      const text = written();
      assert.ok(!text.includes("m-verbose"));
      assert.ok(text.includes("m-info"));
      assert.ok(text.includes("m-warning"));
      assert.ok(text.includes("m-error"));
    });
  }

  for (const bad of ["warning", "error", "success", "nonsense", "", 5, true]) {
    it(`an invalid level ${JSON.stringify(bad)} is refused before any file opens`, () => {
      assert.throws(
        () => logger.initLog(path.join(tmp, "logs", "never.log"), false, `bad${++counter}`, { level: bad }),
        (error) => error instanceof RangeError && error.message === "Unknown file log level.",
      );
      assert.equal(fs.existsSync(path.join(tmp, "logs")), false);
    });
  }

  it("the console is not gated by the file level", () => {
    const chunks = [];
    const original = process.stdout.write;
    process.stdout.write = (chunk) => {
      chunks.push(String(chunk));
      return true;
    };
    let target;
    try {
      target = openTarget(undefined, true);
      logger.log("m-console-verbose", "verbose", { target });
    } finally {
      process.stdout.write = original;
    }
    assert.ok(chunks.join("").includes("m-console-verbose"));
    assert.ok(!written().includes("m-console-verbose"));
  });

  it("the existing three-argument form still opens a target", () => {
    const name = `gate${++counter}`;
    logger.initLog(path.join(tmp, "logs", `${name}.log`), false, name);
    logger.log("m-three-arg", "info", { target: name });
    assert.ok(written().includes("m-three-arg"));
  });
});
