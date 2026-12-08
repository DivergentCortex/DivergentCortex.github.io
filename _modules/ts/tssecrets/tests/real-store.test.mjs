import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  BackendUnavailable, CredentialNotFound, SecretServiceBackend,
  getSecret, listSecrets, removeSecret, setBackend, setSecret,
} from "../dist/index.js";

// These tests run against the real Secret Service of this user session, the store pysecrets
// reads. No value is printed or asserted by content except one this test generated itself.
setBackend(null);
const available = await new SecretServiceBackend({ timeoutMs: 5000 }).available();
const skip = available ? false : "the Secret Service is not reachable in this session";

test("a stored credential is revealable by name and its value is never printed", { skip }, async () => {
  const entries = await listSecrets();
  assert.ok(entries.length > 0, "the real store holds credentials");
  const existing = entries.find((entry) => entry.name !== "");
  const handle = await getSecret(existing.name);
  assert.equal(handle.name, existing.name);
  const value = await handle.reveal();
  assert.equal(typeof value, "string");
  assert.ok(value.length > 0);
});

test("set, lookup, reveal, rotate and remove round-trip through the real store", { skip }, async () => {
  const name = "tssecrets/selftest";
  const first = `selftest-${randomBytes(16).toString("hex")}`;
  const second = `selftest-${randomBytes(16).toString("hex")}`;
  const before = JSON.stringify(process.env);
  try {
    await setSecret(name, first, { rotated: "2026-11-16" });
    const handle = await getSecret(name);
    assert.deepEqual(handle.metadata, { name, rotated: "2026-11-16" });
    assert.equal(await handle.reveal(), first);
    await setSecret(name, second);
    assert.equal(await handle.reveal(), second);
    assert.ok((await listSecrets()).some((entry) => entry.name === name));
  } finally {
    await removeSecret(name).catch(() => undefined);
  }
  await assert.rejects(getSecret(name), CredentialNotFound);
  assert.equal(JSON.stringify(process.env), before, "the environment is never written");
});

test("an unreachable session bus fails fast as BackendUnavailable", async () => {
  const saved = process.env.DBUS_SESSION_BUS_ADDRESS;
  process.env.DBUS_SESSION_BUS_ADDRESS = "unix:path=/nonexistent/tssecrets-test-bus";
  const started = Date.now();
  try {
    await assert.rejects(new SecretServiceBackend({ timeoutMs: 3000 }).lookup("probe/absent"), BackendUnavailable);
  } finally {
    if (saved === undefined) delete process.env.DBUS_SESSION_BUS_ADDRESS;
    else process.env.DBUS_SESSION_BUS_ADDRESS = saved;
  }
  assert.ok(Date.now() - started < 3500);
});
