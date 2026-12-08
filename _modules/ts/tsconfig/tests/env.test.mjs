import assert from "node:assert/strict";
import { test } from "node:test";
import { getRawEnv, getRawEnvironment, getEnv, getEnvBool, getEnvNumber, getEnvJson } from "../dist/env.js";
test("raw environment preserves whitespace, empty values and absence", () => {
  const name = "TS_CONFIG_RAW_2710";
  const original = process.env[name];
  try {
    process.env[name] = "  value \t ";
    assert.equal(getRawEnv(name), "  value \t ");
    assert.equal(getEnv(name), "value");
    process.env[name] = "";
    assert.equal(getRawEnv(name), "");
    delete process.env[name];
    assert.equal(getRawEnv(name), undefined);
    assert.throws(() => getRawEnv(" "), TypeError);
  } finally {
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  }
});
test("raw environment snapshot includes set variables and excludes unset ones", () => {
  const name = "TS_CONFIG_SNAPSHOT_2761";
  const original = process.env[name];
  try {
    process.env[name] = "snapshot-value";
    const snapshot = getRawEnvironment();
    assert.equal(snapshot[name], "snapshot-value");
    assert.equal(snapshot.PATH, process.env.PATH);
    delete process.env[name];
    assert.equal(getRawEnvironment()[name], undefined);
  } finally {
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  }
});

test("raw environment snapshot is a copy, not a live view", () => {
  const name = "TS_CONFIG_SNAPSHOT_COPY_2762";
  const original = process.env[name];
  try {
    process.env[name] = "before";
    const snapshot = getRawEnvironment();
    process.env[name] = "after";
    assert.equal(snapshot[name], "before");
    assert.equal(process.env[name], "after");
  } finally {
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  }
});

test("pure config fallback execution", () => {
  assert.equal(getEnv("TS_CONFIG_ABSENT_2718", "fallback"), "fallback");
  assert.equal(getEnvBool("TS_CONFIG_ABSENT_2718", true), true);
  assert.equal(getEnvNumber("TS_CONFIG_ABSENT_2718", "125"), 125);
  assert.deepEqual(getEnvJson("TS_CONFIG_ABSENT_2718", '{"column_name":"value"}'), { column_name: "value" });
});
