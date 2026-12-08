import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REDACTED, formatCMTrace, initLog, log, redact } from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./redaction_cases.json", import.meta.url), "utf8"));

for (const { name, input, expected } of cases) {
  test(`redact: ${name}`, () => {
    assert.equal(redact(input), expected);
  });
}

test("redact is idempotent and REDACTED is the replacement text", () => {
  assert.equal(REDACTED, "[REDACTED]");
  const once = redact("ghp_A1b2C3d4E5f6G7h8I9j0");
  assert.equal(once, REDACTED);
  assert.equal(redact(once), once);
});

test("a long unbroken run stays fast", () => {
  const started = Date.now();
  redact("a".repeat(200000));
  assert.ok(Date.now() - started < 2000);
});

test("log writes the redacted message to the file with no caller opt-in", () => {
  const dir = mkdtempSync(join(tmpdir(), "tslogger-redact-"));
  try {
    initLog(join(dir, "redact.log"));
    log("pushing with ghp_A1b2C3d4E5f6G7h8I9j0 to https://bob:hunter2hunter2@host/r.git", "info");
    const file = readdirSync(dir).find((name) => name.startsWith("redact_") && name.endsWith(".log"));
    const content = readFileSync(join(dir, file), "utf8");
    assert.ok(!content.includes("ghp_A1b2C3d4E5f6G7h8I9j0"));
    assert.ok(!content.includes("hunter2hunter2"));
    assert.ok(content.includes("<![LOG[pushing with [REDACTED] to https://bob:[REDACTED]@host/r.git]LOG]!>"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("formatCMTrace redacts the message too", () => {
  const line = formatCMTrace("leak ghs_A1b2C3d4E5f6G7h8I9j0", "warning", { now: new Date(2026, 0, 2, 3, 4, 5) });
  assert.ok(line.startsWith("<![LOG[leak [REDACTED]]LOG]!>"));
});
