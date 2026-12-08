import test from "node:test";
import assert from "node:assert/strict";
import { resolveClientConfig, DsnFormatError } from "../dist/dsn.js";
import {
  DatabaseConnectError, DatabaseError, InvalidStatement, ReadOnlyViolation, StatementTimeout, classifyError,
} from "../dist/index.js";
import { DEFAULT_SETTINGS, loadSettings } from "../dist/index.js";
import { DatabaseConfigurationError } from "../dist/index.js";

const overrides = { applicationName: "svc-1-pool", connectTimeoutMs: 1234, options: "-c statement_timeout=500" };

test("a postgresql URI becomes client options with the caller's overrides", () => {
  const config = resolveClientConfig("postgresql://alice:s3cr%40t@db.example:6543/main?options=-c%20search_path%3Dapp", overrides);
  assert.equal(config.host, "db.example");
  assert.equal(config.port, 6543);
  assert.equal(config.user, "alice");
  assert.equal(config.password, "s3cr@t");
  assert.equal(config.database, "main");
  assert.equal(config.application_name, "svc-1-pool");
  assert.equal(config.connectionTimeoutMillis, 1234);
  assert.equal(config.options, "-c search_path=app -c statement_timeout=500");
});

test("keyword/value text becomes the same client options, quoting included", () => {
  const config = resolveClientConfig("host=/var/run/postgresql dbname=main user=alice password='p w\\'d' options='-c search_path=app'", overrides);
  assert.equal(config.host, "/var/run/postgresql");
  assert.equal(config.database, "main");
  assert.equal(config.user, "alice");
  assert.equal(config.password, "p w'd");
  assert.equal(config.options, "-c search_path=app -c statement_timeout=500");
});

test("an unusable stored value is refused without echoing it", () => {
  const secret = "hunter2-sentinel";
  for (const bad of ["", "   ", `token ${secret}`, `${secret}`, `bogus=${secret}`, `password='${secret}`]) {
    assert.throws(() => resolveClientConfig(bad, overrides), (error) => {
      assert.ok(error instanceof DsnFormatError);
      assert.ok(!error.message.includes(secret));
      return true;
    });
  }
});

test("driver failures classify by SQLSTATE with a fixed public message and no driver text", () => {
  const driverError = (code, message) => Object.assign(new Error(message), { code });
  const leakyText = "password authentication failed for user alice at 10.0.0.5";
  assert.ok(classifyError(driverError("25006", leakyText)) instanceof ReadOnlyViolation);
  assert.ok(classifyError(driverError("42501", leakyText)) instanceof ReadOnlyViolation);
  assert.ok(classifyError(driverError("57014", leakyText)) instanceof StatementTimeout);
  assert.ok(classifyError(driverError("08006", leakyText)) instanceof DatabaseConnectError);
  assert.ok(classifyError(driverError("42601", leakyText)) instanceof InvalidStatement);
  assert.ok(classifyError(driverError("ECONNREFUSED", leakyText)) instanceof DatabaseConnectError);
  // Node system codes of five capitals are native codes, never SQLSTATEs.
  for (const native of ["EPIPE", "EBUSY", "EINTR"]) {
    const classified = classifyError(driverError(native, leakyText));
    assert.ok(classified instanceof DatabaseConnectError, native);
    assert.equal(classified.sqlstate, null, native);
  }
  assert.ok(classifyError(new Error("Connection terminated unexpectedly")) instanceof DatabaseConnectError);
  const other = classifyError(driverError("22012", leakyText));
  assert.equal(other.constructor, DatabaseError);
  assert.equal(other.sqlstate, "22012");
  for (const classified of [other, classifyError(driverError("57014", leakyText)), classifyError(driverError("08006", leakyText))]) {
    assert.ok(!classified.message.includes("alice") && !classified.message.includes("10.0.0.5"));
  }
  assert.equal(classifyError(other), other);
});

test("settings default, take overrides, and refuse out-of-range values", () => {
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
  assert.equal(loadSettings({ poolMax: 2, connectTimeoutMs: 750 }).poolMax, 2);
  assert.equal(loadSettings({ poolMax: 2, connectTimeoutMs: 750 }).connectTimeoutMs, 750);
  for (const bad of [{ poolMax: 0 }, { poolMin: 6 }, { poolMin: -1 }, { statementTimeoutMs: 0 }, { statementTimeoutMs: 2 ** 31 },
    { connectTimeoutMs: 0 }, { poolTimeoutSeconds: 0 }, { poolMaxIdleSeconds: -5 }, { poolMax: 1.5 }]) {
    assert.throws(() => loadSettings(bad), DatabaseConfigurationError, JSON.stringify(bad));
  }
});

test("settings read the TSPOSTGRES_* environment and refuse a non-number", () => {
  const saved = { max: process.env.TSPOSTGRES_POOL_MAX, connect: process.env.TSPOSTGRES_CONNECT_TIMEOUT_MS };
  try {
    process.env.TSPOSTGRES_POOL_MAX = "3";
    process.env.TSPOSTGRES_CONNECT_TIMEOUT_MS = "900";
    const settings = loadSettings();
    assert.equal(settings.poolMax, 3);
    assert.equal(settings.connectTimeoutMs, 900);
    assert.equal(loadSettings({ poolMax: 4 }).poolMax, 4);
    process.env.TSPOSTGRES_POOL_MAX = "many";
    assert.throws(() => loadSettings(), DatabaseConfigurationError);
  } finally {
    for (const [key, value] of [["TSPOSTGRES_POOL_MAX", saved.max], ["TSPOSTGRES_CONNECT_TIMEOUT_MS", saved.connect]]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
