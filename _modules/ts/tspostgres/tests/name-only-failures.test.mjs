import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  DatabaseConfigurationError, DatabaseConnectError, IdentityHostError, atomicWrite, closeHosts, connect,
  defaultConnectionHost, getConnectionHost, getIdentityHost, initConnection,
} from "../dist/index.js";
import { setBackend } from "../../tssecrets/dist/index.js";
import { initLog } from "../../tslogger/dist/index.js";

// A DSN that can never connect: port 1 on loopback refuses. Its password and host are sentinels
// no error message and no log line may carry.
const SENTINEL = `sentinel-${randomBytes(10).toString("hex")}`;
const DSNS = new Map([
  ["fake/unreachable", `postgresql://appuser:${SENTINEL}@127.0.0.1:1/app`],
  ["fake/baddsn", `this is not a dsn ${SENTINEL}`],
]);

const fakeBackend = {
  name: "fake",
  async available() { return true; },
  async get(name) { return Buffer.from(DSNS.get(name) ?? "", "utf8"); },
  async set() {},
  async list() { return [...DSNS.keys()].map((name) => ({ name, rotated: null })); },
  async lookup(name) { return DSNS.has(name) ? { name, rotated: null } : null; },
  async remove() {},
};

const dir = mkdtempSync(join(tmpdir(), "tspostgres-leak-"));
initLog(join(dir, "tspostgres.leak.log"), false, "tspostgres", { level: "debug" });
initLog(join(dir, "tssecrets.leak.log"), false, "tssecrets", { level: "debug" });
setBackend(fakeBackend);
const FAST = { settings: { connectTimeoutMs: 500, poolTimeoutSeconds: 2, poolMax: 2 } };

test.after(async () => {
  await closeHosts();
  setBackend(null);
  const logs = readdirSync(dir).map((file) => readFileSync(join(dir, file), "utf8")).join("\n");
  rmSync(dir, { recursive: true, force: true });
  assert.ok(!logs.includes(SENTINEL), "a log line carries the credential value");
  assert.ok(!logs.includes("127.0.0.1"), "a log line carries the database host");
  assert.ok(logs.includes("secret_name=fake/unreachable"), "failures name the credential");
  assert.match(logs, /native_code=ECONNREFUSED/);
});

function assertClean(error) {
  const text = [error.message, error.stack ?? "", JSON.stringify(error), String(error.cause ?? "")].join("\n");
  assert.ok(!text.includes(SENTINEL), "an error carries the credential value");
  assert.ok(!text.includes("127.0.0.1") && !text.includes("appuser"), "an error carries connection detail");
}

test("an unreachable database fails fast as DatabaseConnectError with nothing leaked", async () => {
  const host = getConnectionHost("fake/unreachable", FAST);
  const started = Date.now();
  await assert.rejects(host.atomicWrite(async () => "unreachable"), (error) => {
    assert.ok(error instanceof DatabaseConnectError);
    assertClean(error);
    return true;
  });
  await assert.rejects(host.connection(async () => "unreachable"), DatabaseConnectError);
  assert.ok(Date.now() - started < 3000);
});

test("the identity host reports a database fault as IdentityHostError", async () => {
  const host = getIdentityHost("fake/unreachable", FAST);
  await assert.rejects(host.atomicWrite(async () => "unreachable"), (error) => {
    assert.ok(error instanceof IdentityHostError);
    assert.equal(error.sqlstate, null);
    assertClean(error);
    return true;
  });
});

test("an identity lease failure raises IdentityHostError without running the work", async () => {
  // The lease fails first on this host, so the work never runs; the fault is the database's. The
  // pass-through of a caller's own error is asserted against a real server in disposable-database.test.mjs.
  const host = getIdentityHost("fake/unreachable", FAST);
  const refusal = new Error("binding refused");
  let ran = false;
  await assert.rejects(host.atomicWrite(async () => {
    ran = true;
    throw refusal;
  }), IdentityHostError);
  assert.equal(ran, false);
});

test("an unreachable listener connection fails as DatabaseConnectError", async () => {
  await assert.rejects(getIdentityHost("fake/unreachable", FAST).connect(), (error) => {
    assert.ok(error instanceof DatabaseConnectError);
    assertClean(error);
    return true;
  });
  await assert.rejects(getConnectionHost("fake/unreachable", FAST).connectFn(), DatabaseConnectError);
});

test("an unusable stored value and a missing credential fail as DatabaseConnectError without the value", async () => {
  await assert.rejects(getConnectionHost("fake/baddsn", FAST).atomicWrite(async () => 1), (error) => {
    assert.ok(error instanceof DatabaseConnectError);
    assertClean(error);
    return true;
  });
  await assert.rejects(getConnectionHost("fake/absent", FAST).atomicWrite(async () => 1), DatabaseConnectError);
});

test("a host argument must be a stored service/purpose name", () => {
  for (const bad of ["", "postgresql://u:p@h/db", "Not A Name", undefined, 42]) {
    assert.throws(() => getConnectionHost(bad), DatabaseConfigurationError);
    assert.throws(() => getIdentityHost(bad), DatabaseConfigurationError);
    assert.throws(() => initConnection(bad), DatabaseConfigurationError);
  }
});

test("hosts are shared per name until closeHosts, which resets the registry", async () => {
  const first = getConnectionHost("fake/unreachable", FAST);
  assert.equal(getConnectionHost("fake/unreachable"), first);
  assert.notEqual(getIdentityHost("fake/unreachable"), undefined);
  await closeHosts();
  assert.notEqual(getConnectionHost("fake/unreachable", FAST), first);
});

test("the default connection needs initConnection, opens nothing, and a same-name call is a no-op", async () => {
  assert.throws(() => defaultConnectionHost(), DatabaseConfigurationError);
  await assert.rejects(atomicWrite(async () => 1), DatabaseConfigurationError);
  initConnection("fake/unreachable", FAST);
  const host = defaultConnectionHost();
  initConnection("fake/unreachable", { settings: { poolMax: 1 } });
  assert.equal(defaultConnectionHost(), host);
  await assert.rejects(atomicWrite(async () => 1), DatabaseConnectError);
  await assert.rejects(connect(), DatabaseConnectError);
});
