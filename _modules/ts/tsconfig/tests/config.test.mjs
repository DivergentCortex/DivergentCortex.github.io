import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join, resolve } from "node:path";
import { initLog } from "../../tslogger/dist/index.js";
import { getEnv, requireEnv, getEnvBool, getEnvNumber, getEnvJson, mergeConfig, loadConfig, detectRuntimeMode, getTempWorkspace, getRuntimeContext } from "../dist/index.js";

const root = mkdtempSync(join(tmpdir(), "tsconfig-tests-"));
initLog(join(root, "config.log"));
function withEnv(values, action) {
  const before = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  try {
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    return action();
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

test("normalized names, trimmed defaults, required and optional reads", () => withEnv({ TS_CONFIG_PROBE: " value " }, () => {
  assert.equal(getEnv(" ts_config_probe "), "value");
  assert.equal(requireEnv("ts_config_probe"), "value");
  assert.throws(() => getEnv(" "), TypeError);
  assert.equal(getEnv("TS_CONFIG_ABSENT_2718", " fallback "), "fallback");
  assert.equal(getEnv("TS_CONFIG_ABSENT_2718"), undefined);
  assert.throws(() => requireEnv("TS_CONFIG_ABSENT_2718"), /Missing required/);
}));

test("typed coercion has explicit failure behavior without values", () => {
  for (const value of ["1", "true", "YES", "y", "on"]) withEnv({ TS_CONFIG_PROBE: value }, () => assert.equal(getEnvBool("TS_CONFIG_PROBE"), true));
  for (const value of ["0", "false", "NO", "n", "off"]) withEnv({ TS_CONFIG_PROBE: value }, () => assert.equal(getEnvBool("TS_CONFIG_PROBE"), false));
  withEnv({ TS_CONFIG_PROBE: "1.25e2" }, () => assert.equal(getEnvNumber("TS_CONFIG_PROBE"), 125));
  withEnv({ TS_CONFIG_PROBE: '{"column_name":3}' }, () => assert.deepEqual(getEnvJson("TS_CONFIG_PROBE"), { column_name: 3 }));
  for (const read of [getEnvBool, getEnvNumber, getEnvJson]) {
    withEnv({ TS_CONFIG_PROBE: "test-sensitive-value" }, () => {
      assert.throws(() => read("TS_CONFIG_PROBE"), error => !error.message.includes("test-sensitive-value"));
    });
    withEnv({ TS_CONFIG_PROBE: undefined }, () => {
      assert.equal(read("TS_CONFIG_PROBE"), undefined);
      assert.throws(() => read("TS_CONFIG_PROBE", undefined, { required: true }), /Missing required/);
    });
  }
  assert.throws(() => getEnvNumber("TS_CONFIG_ABSENT_2718", true), TypeError);
});

test("deep merge preserves keys, input objects and safe prototype keys", () => {
  const defaults = { nested: { a: 1, b: 2 }, list: [1] };
  assert.deepEqual(mergeConfig(defaults, { nested: { b: 3 }, list: [2] }), { nested: { a: 1, b: 3 }, list: [2] });
  assert.equal(defaults.nested.b, 2);
  const result = mergeConfig(JSON.parse('{"__proto__":{"polluted":true},"column_name":4}'));
  assert.ok(Object.hasOwn(result, "__proto__"));
  assert.equal(Object.getPrototypeOf(result), Object.prototype);
  assert.equal({}.polluted, undefined);
  assert.throws(() => mergeConfig([]), TypeError);
});

test("JSON file loading merges defaults and handles missing/invalid files", () => {
  const file = join(root, "settings.json");
  writeFileSync(file, '{"nested":{"second":2}}');
  assert.deepEqual(loadConfig(file, { nested: { first: 1 } }), { nested: { first: 1, second: 2 } });
  assert.deepEqual(loadConfig(join(root, "absent.json"), { fallback: true }), { fallback: true });
  writeFileSync(file, '["not-an-object"]');
  assert.throws(() => loadConfig(file), TypeError);
  writeFileSync(file, '{"test-sensitive-content":');
  assert.throws(() => loadConfig(file), error => !error.message.includes("test-sensitive-content"));
  assert.throws(() => loadConfig(root));
  const logs = readdirSync(root).filter(name => name.endsWith(".log")).map(name => readFileSync(join(root, name), "utf8")).join("");
  assert.ok(!logs.includes("test-sensitive-content"));
});

test("mode precedence and aliases mirror Python concepts", () => withEnv({
  TS_RUNTIME_MODE: "stage", RUNTIME_MODE: "prod", APP_MODE: undefined, NODE_ENV: undefined, ENV: undefined,
}, () => {
  assert.equal(detectRuntimeMode(), "staging");
  delete process.env.TS_RUNTIME_MODE;
  assert.equal(detectRuntimeMode(), "production");
  delete process.env.RUNTIME_MODE;
  assert.equal(detectRuntimeMode("ci"), "test");
}));

test("workspace override, home expansion, creation and runtime field names", () => withEnv({
  TS_TEMP_WORKSPACE: join(root, "workspace"), TEMP_WORKSPACE: undefined, TMP_WORKSPACE: undefined,
}, () => {
  assert.equal(getTempWorkspace("ignored", true), resolve(root, "workspace"));
  assert.ok(statSync(join(root, "workspace")).isDirectory());
  assert.deepEqual(Object.keys(getRuntimeContext()).sort(), ["host", "pid", "platform", "runtime_mode", "temp_workspace", "user"].sort());
  process.env.TS_TEMP_WORKSPACE = "~";
  assert.equal(getTempWorkspace(), homedir());
}));

test("workspace creation failure is observable and preserves the exception", () => withEnv({
  TS_TEMP_WORKSPACE: join(root, "blocked", "child"),
}, () => {
  writeFileSync(join(root, "blocked"), "not a directory");
  assert.throws(() => getTempWorkspace("unused", true));
}));
