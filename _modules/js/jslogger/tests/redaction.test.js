"use strict";

// jslogger redact matches pylogger and tslogger on the shared cases in
// ts/tslogger/tests/redaction_cases.json. Port of pylogger tests/test_redaction_parity.py.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

const logger = require("../logger.js");
const { REDACTED, redact } = require("../redaction.js");

const CASES_FILE = path.join(__dirname, "..", "..", "..", "ts", "tslogger", "tests", "redaction_cases.json");
const cases = JSON.parse(fs.readFileSync(CASES_FILE, "utf8"));

for (const { name, input, expected } of cases) {
  test(`redact: ${name}`, () => {
    assert.equal(redact(input), expected);
  });
}

test("redact is idempotent and REDACTED is the replacement text", () => {
  assert.equal(REDACTED, "[REDACTED]");
  const once = redact("ghp_A1b2C3d4E5f6G7h8I9j0 password=hunter2");
  assert.equal(redact(once), once);
});

test("a long unbroken run stays fast", () => {
  const started = Date.now();
  redact("a".repeat(200000));
  assert.ok(Date.now() - started < 2000);
});

test("log writes the redacted message to the file with no caller opt-in", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-redact-"));
  logger.initLog(path.join(dir, "redact.log"), false, "redact.check");
  const token = "ghp_" + "A1b2C3d4E5f6G7h8I9j0";
  logger.log(`pushing with ${token} to https://bob:hunter2hunter2@host/r.git password=letmein`, "info", {
    target: "redact.check",
  });
  const file = fs.readdirSync(dir).find((name) => name.startsWith("redact_") && name.endsWith(".log"));
  const content = fs.readFileSync(path.join(dir, file), "utf8");
  assert.ok(!content.includes(token));
  assert.ok(!content.includes("hunter2hunter2"));
  assert.ok(!content.includes("letmein"));
  assert.ok(content.includes(
    "<![LOG[pushing with [REDACTED] to https://bob:[REDACTED]@host/r.git password=[REDACTED]]LOG]!>",
  ));
});
