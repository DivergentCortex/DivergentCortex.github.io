"use strict";

// Client log ingestion: the shared cases in ts/tslogger/tests/client_log_cases.json give the same
// refusal code and the same CMTrace message, type and component here as in pylogger and tslogger.
// Port of pylogger tests/test_client_log_parity.py, plus the rules each language states for itself.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { beforeEach, test } = require("node:test");

const jslogger = require("../index.js");

const CASES_FILE = path.join(__dirname, "..", "..", "..", "ts", "tslogger", "tests", "client_log_cases.json");
const cases = JSON.parse(fs.readFileSync(CASES_FILE, "utf8"));
const TARGET = "browser.parity";
const CMTRACE_LINE = new RegExp(
  '^<!\\[LOG\\[(?<message>.*)\\]LOG\\]!><time="[^"]+" date="[^"]+" ' +
    'component="(?<component>[^"]*)" context="[^"]*" type="(?<type>\\d)" thread="\\d+" file="[^"]+">$',
);

let dir;

function expand(value) {
  if (Array.isArray(value)) return value.map(expand);
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).sort().join(",");
    if (keys === "$repeat,count,then") return value.$repeat.repeat(value.count) + value.then;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, expand(item)]));
  }
  return value;
}

function lines() {
  return fs
    .readdirSync(dir)
    .filter((name) => name.startsWith("parity_") && name.endsWith(".log"))
    .map((name) => fs.readFileSync(path.join(dir, name), "utf8"))
    .join("")
    .split("\n")
    .filter(Boolean);
}

// Each test opens the target in a fresh temporary folder, so it reads only its own line.
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-client-log-"));
  jslogger.initLog(path.join(dir, "parity.log"), false, TARGET);
});

for (const item of cases) {
  test(`shared case: ${item.name}`, () => {
    const refusal = item.call === "ingest"
      ? jslogger.ingestClientLog(expand(item.record), {
        origin: item.origin, host: item.host, bodyLength: item.body_length, target: TARGET,
        defaultComponent: "client-fallback",
      })
      : jslogger.checkClientLogRequest({
        origin: item.origin, host: item.host, contentLength: item.content_length, target: TARGET,
      });
    assert.equal(refusal === null ? null : refusal.code, item.expect.code);
    const written = lines();
    if (item.expect.line === null) {
      assert.deepEqual(written, []);
      return;
    }
    assert.equal(written.length, 1);
    const parsed = CMTRACE_LINE.exec(written[0]);
    assert.ok(parsed, written[0]);
    assert.equal(parsed.groups.message, item.expect.line.message);
    assert.equal(Number(parsed.groups.type), item.expect.line.type);
    if ("component" in item.expect.line) assert.equal(parsed.groups.component, item.expect.line.component);
  });
}

test("snake_case aliases name the same functions and the limit is public", () => {
  assert.equal(jslogger.check_client_log_request, jslogger.checkClientLogRequest);
  assert.equal(jslogger.ingest_client_log, jslogger.ingestClientLog);
  assert.equal(jslogger.CLIENT_LOG_MAX_BODY_BYTES, 180000);
});

test("a target never registered throws instead of falling back to the default", () => {
  const request = { host: "app.test", bodyLength: 10, target: "never.initialized", defaultComponent: "x" };
  assert.throws(() => jslogger.ingestClientLog({ level: "error", message: "m" }, request), /Unknown log target/);
  assert.throws(() => jslogger.checkClientLogRequest({ host: "app.test", contentLength: "-1", target: "nope" }));
  assert.equal(jslogger.checkClientLogRequest({ host: "app.test", contentLength: "10", target: "nope" }), null);
});

test("scrub escapes, redacts the whole value and bounds by characters", () => {
  assert.equal(jslogger.scrub("a\r\nb]LOG]!>"), "a\\r\\nb]LOG]!\\>");
  assert.equal(jslogger.scrub("x ghp_" + "A".repeat(36)), jslogger.REDACTED_VALUE);
  assert.equal(jslogger.scrub("bad \ud800"), "bad ?");
  assert.equal(jslogger.scrub("\u{1F600}".repeat(201)), "\u{1F600}".repeat(200) + "...[truncated, 201 chars total]");
});
