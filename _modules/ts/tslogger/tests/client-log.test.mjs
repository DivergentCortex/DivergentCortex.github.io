// Client log ingestion: the shared cases in client_log_cases.json give the same refusal code and the
// same CMTrace message, type and component here as in pylogger and jslogger. Port of pylogger
// tests/test_client_log_parity.py, plus the rules each language states for itself.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import {
  CLIENT_LOG_MAX_BODY_BYTES, REDACTED_VALUE, checkClientLogRequest, check_client_log_request, declareTarget,
  ingestClientLog, ingest_client_log, initLog, scrub,
} from "../dist/index.js";

const cases = JSON.parse(readFileSync(new URL("./client_log_cases.json", import.meta.url), "utf8"));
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
  return readdirSync(dir)
    .filter((name) => name.startsWith("parity_") && name.endsWith(".log"))
    .map((name) => readFileSync(join(dir, name), "utf8"))
    .join("")
    .split("\n")
    .filter(Boolean);
}

before(() => {
  dir = mkdtempSync(join(tmpdir(), "tslogger-client-log-"));
  initLog(join(dir, "parity.log"), false, TARGET);
});

beforeEach(() => {
  for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
});

after(() => rmSync(dir, { recursive: true, force: true }));

for (const item of cases) {
  test(`shared case: ${item.name}`, () => {
    const refusal = item.call === "ingest"
      ? ingestClientLog(expand(item.record), {
        origin: item.origin, host: item.host, bodyLength: item.body_length, target: TARGET,
        defaultComponent: "client-fallback",
      })
      : checkClientLogRequest({ origin: item.origin, host: item.host, contentLength: item.content_length, target: TARGET });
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
  assert.equal(check_client_log_request, checkClientLogRequest);
  assert.equal(ingest_client_log, ingestClientLog);
  assert.equal(CLIENT_LOG_MAX_BODY_BYTES, 180000);
});

test("a target never opened or declared throws instead of falling back to the default", () => {
  const record = { level: "error", message: "MARK-TARGET" };
  assert.throws(() => ingestClientLog(record, {
    host: "app.test", bodyLength: 10, target: "never.initialized", defaultComponent: "x",
  }), /Unknown log target "never\.initialized"/);
  assert.throws(() => checkClientLogRequest({ host: "app.test", contentLength: "-1", target: "never.initialized" }));
  assert.equal(checkClientLogRequest({ host: "app.test", contentLength: "10", target: "never.initialized" }), null);
});

test("a declared target that no host opened drops the record without throwing", () => {
  declareTarget("lib.client.declared");
  assert.equal(ingestClientLog({ level: "error", message: "m" }, {
    host: "app.test", bodyLength: 10, target: "lib.client.declared", defaultComponent: "x",
  }), null);
});

test("scrub escapes, redacts the whole value and bounds by characters", () => {
  assert.equal(scrub("a\r\nb]LOG]!>"), "a\\r\\nb]LOG]!\\>");
  assert.equal(scrub("x ghp_" + "A".repeat(36)), REDACTED_VALUE);
  assert.equal(scrub("bad \ud800"), "bad ?");
  assert.equal(scrub("\u{1F600}".repeat(201)), "\u{1F600}".repeat(200) + "...[truncated, 201 chars total]");
});
