import test from "node:test";
import assert from "node:assert/strict";
import {
  DatabaseError, IdentityHostError, StatementTimeout, atomicWrite, closeHosts, connect, getConn, getConnectionHost,
  getIdentityHost, initConnection,
} from "../dist/index.js";
import { SecretServiceBackend, removeSecret, setBackend, setSecret } from "../../tssecrets/dist/index.js";
import { startDisposablePostgres } from "./disposable-postgres.mjs";

// Real PostgreSQL connections opened from a stored credential NAME. The credential `tspostgres/selftest`
// is stored in the real Secret Service for the run and removed after, and it points at a throwaway
// server this test starts on loopback. No fleet database is touched, and no DSN is printed or asserted.
const NAME = "tspostgres/selftest";
setBackend(null);
const keyring = await new SecretServiceBackend({ timeoutMs: 5000 }).available();
const server = keyring ? await startDisposablePostgres().catch(() => null) : null;
const skip = server !== null ? false
  : keyring ? "no PostgreSQL server binaries are installed for a disposable server"
    : "the Secret Service is not reachable in this session";

if (server !== null) await setSecret(NAME, server.dsn);

// A host keeps the settings it was first created with, so every test starts from an empty registry.
test.beforeEach(() => closeHosts());
test.after(async () => {
  await closeHosts();
  if (server !== null) {
    await removeSecret(NAME).catch(() => undefined);
    server.stop();
  }
});

const settings = (extra = {}) => ({ settings: { poolMax: 3, ...extra } });

test("a connection opened by stored name returns rows keyed by column name", { skip }, async () => {
  const host = getConnectionHost(NAME, settings());
  const result = await host.atomicWrite((conn) => conn.query("SELECT $1::int AS probe_value, 'x'::text AS probe_text", [7]));
  assert.deepEqual(result.rows, [{ probe_value: 7, probe_text: "x" }]);
  assert.equal(result.rowCount, 1);
});

test("a clean atomicWrite commits and a throwing one rolls back and rethrows the caller's own error", { skip }, async () => {
  const host = getConnectionHost(NAME, settings());
  await host.atomicWrite((conn) => conn.query("CREATE TABLE probe_items (id int PRIMARY KEY, label text)"));
  await host.atomicWrite((conn) => conn.query("INSERT INTO probe_items (id, label) VALUES (1, 'kept')"));
  const own = new Error("caller failure");
  await assert.rejects(host.atomicWrite(async (conn) => {
    await conn.query("INSERT INTO probe_items (id, label) VALUES (2, 'lost')");
    throw own;
  }), (error) => error === own);
  const rows = (await host.connection((conn) => conn.query("SELECT id, label FROM probe_items ORDER BY id"))).rows;
  assert.deepEqual(rows, [{ id: 1, label: "kept" }]);
});

test("nested calls join the outer transaction: one connection, and an inner failure rolls everything back", { skip }, async () => {
  const host = getConnectionHost(NAME, settings());
  await host.atomicWrite((conn) => conn.query("CREATE TABLE IF NOT EXISTS probe_nested (id int PRIMARY KEY)"));
  assert.equal(host.currentConnection(), undefined);
  await host.atomicWrite(async (outer) => {
    assert.equal(host.currentConnection(), outer);
    await host.atomicWrite(async (inner) => assert.equal(inner, outer));
    await host.connection(async (inner) => assert.equal(inner, outer));
  });
  assert.equal(host.currentConnection(), undefined);
  await assert.rejects(host.atomicWrite(async (outer) => {
    await outer.query("INSERT INTO probe_nested (id) VALUES (1)");
    await host.atomicWrite(async () => { throw new Error("inner failure"); });
  }), /inner failure/);
  assert.deepEqual((await host.connection((conn) => conn.query("SELECT count(*)::int AS n FROM probe_nested"))).rows, [{ n: 0 }]);
});

test("a failing statement surfaces a sanitized DatabaseError with its SQLSTATE and the connection stays usable", { skip }, async () => {
  const host = getConnectionHost(NAME, settings({ poolMax: 1 }));
  await host.atomicWrite((conn) => conn.query("CREATE TABLE probe_unique (id int PRIMARY KEY)"));
  await host.atomicWrite((conn) => conn.query("INSERT INTO probe_unique VALUES (41)"));
  await assert.rejects(host.atomicWrite((conn) => conn.query("INSERT INTO probe_unique VALUES (41)")), (error) => {
    assert.ok(error instanceof DatabaseError);
    assert.equal(error.sqlstate, "23505");
    assert.ok(!/41|probe_unique|duplicate/i.test(`${error.message}${JSON.stringify(error)}`), "the driver text reached the error");
    return true;
  });
  await assert.rejects(host.atomicWrite((conn) => conn.query("SELECT 1/0 AS never")), (error) => error.sqlstate === "22012");
  assert.deepEqual((await host.atomicWrite((conn) => conn.query("SELECT 1 AS alive"))).rows, [{ alive: 1 }]);
});

test("the statement timeout is applied server-side and surfaces as StatementTimeout", { skip }, async () => {
  const host = getConnectionHost(NAME, settings({ poolMax: 1, statementTimeoutMs: 200 }));
  const started = Date.now();
  await assert.rejects(host.atomicWrite((conn) => conn.query("SELECT pg_sleep(5)")), StatementTimeout);
  assert.ok(Date.now() - started < 3000);
});

test("a lease past the pool limit fails after the lease timeout while the held transaction still commits", { skip }, async () => {
  const host = getIdentityHost(NAME, settings({ poolMax: 1, poolTimeoutSeconds: 2.5 }));
  // Warm the single connection first, so the timed wait below is the lease wait and not the credential reveal.
  await host.atomicWrite((conn) => conn.query("SELECT 1"));
  let release;
  const held = host.atomicWrite(() => new Promise((resolve) => { release = resolve; }));
  await new Promise((resolve) => setTimeout(resolve, 100));
  const started = Date.now();
  await assert.rejects(host.atomicWrite(async () => 1), IdentityHostError);
  assert.ok(Date.now() - started >= 2000 && Date.now() - started < 5000);
  release("done");
  assert.equal(await held, "done");
});

test("the identity host reports database faults as IdentityHostError with the SQLSTATE and passes the caller's own error through", { skip }, async () => {
  const host = getIdentityHost(NAME, settings());
  await assert.rejects(host.atomicWrite((conn) => conn.query("SELECT 1/0")), (error) => {
    assert.ok(error instanceof IdentityHostError);
    assert.equal(error.sqlstate, "22012");
    return true;
  });
  const refusal = new Error("binding refused");
  await assert.rejects(host.atomicWrite(async () => { throw refusal; }), (error) => error === refusal);
  assert.deepEqual((await host.atomicWrite((conn) => conn.query("SELECT 2 AS alive"))).rows, [{ alive: 2 }]);
});

test("a LISTEN connection receives a notification only after the sending transaction commits", { skip }, async () => {
  const host = getIdentityHost(NAME, settings());
  const listener = await host.connect();
  try {
    const received = [];
    listener.on("notification", (message) => received.push(message.payload));
    await listener.query("LISTEN tspostgres_probe");
    await host.atomicWrite(async (conn) => {
      await conn.query("SELECT pg_notify('tspostgres_probe', 'during')");
      await new Promise((resolve) => setTimeout(resolve, 150));
      assert.deepEqual(received, [], "delivered before commit");
    });
    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.deepEqual(received, ["during"]);
  } finally {
    await listener.end();
    await listener.end();
  }
});

test("a pooled connection the server terminates is discarded and the next lease succeeds", { skip }, async () => {
  const host = getConnectionHost(NAME, settings({ poolMax: 2 }));
  const pid = (await host.atomicWrite((conn) => conn.query("SELECT pg_backend_pid() AS pid"))).rows[0].pid;
  const killer = await getIdentityHost(NAME, settings()).connect();
  try {
    await killer.query(`SELECT pg_terminate_backend(${Number(pid)})`);
  } finally {
    await killer.end();
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
  const next = (await host.atomicWrite((conn) => conn.query("SELECT pg_backend_pid() AS pid"))).rows[0].pid;
  assert.notEqual(next, pid);
});

test("the default connection serves getConn, atomicWrite and connect after one initConnection", { skip }, async () => {
  initConnection(NAME, settings({ poolMax: 2 }));
  assert.deepEqual((await getConn((conn) => conn.query("SELECT 3 AS three"))).rows, [{ three: 3 }]);
  assert.deepEqual((await atomicWrite((conn) => conn.query("SELECT 4 AS four"))).rows, [{ four: 4 }]);
  const listener = await connect();
  try {
    assert.deepEqual((await listener.query("SELECT 5 AS five")).rows, [{ five: 5 }]);
  } finally {
    await listener.end();
  }
});

test("closeHosts ends every pooled connection within its bound and a later get reopens", { skip }, async () => {
  const host = getConnectionHost(NAME, settings());
  await host.atomicWrite((conn) => conn.query("SELECT 1"));
  const started = Date.now();
  await closeHosts();
  assert.ok(Date.now() - started < 5000);
  assert.deepEqual((await getConnectionHost(NAME, settings()).atomicWrite((conn) => conn.query("SELECT 6 AS six"))).rows, [{ six: 6 }]);
});
