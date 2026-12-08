import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { ClientPool, PoolClosed, PoolTimeout } from "../dist/pool.js";

function fakeClient() {
  const client = new EventEmitter();
  client.ended = false;
  client.end = async () => {
    if (client.ended) return;
    client.ended = true;
    client.emit("end");
  };
  return client;
}

function makePool(overrides = {}) {
  const created = [];
  const pool = new ClientPool({
    min: 0, max: 2, timeoutMs: 100, maxIdleMs: 60_000,
    create: async () => {
      const client = fakeClient();
      created.push(client);
      return client;
    },
    ...overrides,
  });
  return { pool, created };
}

test("connections are created on lease and an idle one is reused", async () => {
  const { pool, created } = makePool();
  assert.equal(created.length, 0);
  const first = await pool.lease();
  first.release();
  const second = await pool.lease();
  assert.equal(second.client, first.client);
  assert.equal(created.length, 1);
  second.release();
  await pool.close(100);
});

test("a lease beyond max waits, then fails with PoolTimeout", async () => {
  const { pool } = makePool();
  const a = await pool.lease();
  const b = await pool.lease();
  const started = Date.now();
  await assert.rejects(pool.lease(), PoolTimeout);
  assert.ok(Date.now() - started >= 90);
  a.release();
  b.release();
  await pool.close(100);
});

test("a released connection goes straight to the oldest waiter", async () => {
  const { pool, created } = makePool({ max: 1, timeoutMs: 1000 });
  const held = await pool.lease();
  const waiting = pool.lease();
  held.release();
  const next = await waiting;
  assert.equal(next.client, held.client);
  assert.equal(created.length, 1);
  next.release();
  await pool.close(100);
});

test("a discarded connection is closed and replaced on the next lease", async () => {
  const { pool, created } = makePool();
  const lease = await pool.lease();
  lease.release(true);
  assert.equal(lease.client.ended, true);
  const replacement = await pool.lease();
  assert.notEqual(replacement.client, lease.client);
  assert.equal(created.length, 2);
  replacement.release();
  await pool.close(100);
});

test("a discard frees capacity for a waiter", async () => {
  const { pool, created } = makePool({ max: 1, timeoutMs: 1000 });
  const held = await pool.lease();
  const waiting = pool.lease();
  held.release(true);
  const next = await waiting;
  assert.notEqual(next.client, held.client);
  assert.equal(created.length, 2);
  next.release();
  await pool.close(100);
});

test("an idle connection that errors is dropped and never handed out", async () => {
  const { pool, created } = makePool();
  const lease = await pool.lease();
  lease.release();
  lease.client.emit("error", new Error("server closed the connection"));
  const next = await pool.lease();
  assert.notEqual(next.client, lease.client);
  assert.equal(created.length, 2);
  assert.equal(lease.client.ended, true);
  next.release();
  await pool.close(100);
});

test("a leased connection that errors is discarded on release", async () => {
  const { pool, created } = makePool();
  const lease = await pool.lease();
  lease.client.emit("error", new Error("terminated"));
  lease.release();
  const next = await pool.lease();
  assert.notEqual(next.client, lease.client);
  assert.equal(created.length, 2);
  next.release();
  await pool.close(100);
});

test("a failed create rejects the lease with the create error and leaves the pool usable", async () => {
  let failures = 1;
  const failure = new Error("create failed");
  const { pool } = makePool({
    create: async () => {
      if (failures-- > 0) throw failure;
      return fakeClient();
    },
  });
  await assert.rejects(pool.lease(), (error) => error === failure);
  const lease = await pool.lease();
  lease.release();
  await pool.close(100);
});

test("the idle reaper closes idle connections above min and keeps min", async () => {
  const { pool, created } = makePool({ min: 1, max: 3, maxIdleMs: 20 });
  const leases = await Promise.all([pool.lease(), pool.lease(), pool.lease()]);
  for (const lease of leases) lease.release();
  await new Promise((resolve) => setTimeout(resolve, 800));
  assert.equal(created.filter((client) => !client.ended).length, 1);
  await pool.close(100);
});

test("close rejects waiters, ends idle connections and bounds the wait for leased ones", async () => {
  const { pool } = makePool({ max: 1, timeoutMs: 5000 });
  const held = await pool.lease();
  const waiting = pool.lease();
  const closing = pool.close(60);
  await assert.rejects(waiting, PoolClosed);
  const started = Date.now();
  await closing;
  assert.ok(Date.now() - started < 1000);
  assert.equal(held.client.ended, true);
  await assert.rejects(pool.lease(), PoolClosed);
  held.release();
});

test("close waits for a leased connection that returns within the bound", async () => {
  const { pool } = makePool({ max: 1, timeoutMs: 5000 });
  const held = await pool.lease();
  const closing = pool.close(2000);
  setTimeout(() => held.release(), 50);
  const started = Date.now();
  await closing;
  assert.ok(Date.now() - started < 1000);
  assert.equal(held.client.ended, true);
});
