import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { format, inspect } from "node:util";
import {
  BackendUnavailable, CredentialNotFound, InvalidCredentialName, Secret,
  getSecret, listSecrets, removeSecret, setBackend, setSecret,
} from "../dist/index.js";
import { initLog } from "../../tslogger/dist/index.js";

const SENTINEL = `sentinel-${randomBytes(12).toString("hex")}`;

class FakeBackend {
  name = "fake";
  store = new Map();
  fail = null;
  async available() { return true; }
  async get(name) {
    if (this.fail) throw this.fail;
    const value = this.store.get(name);
    if (value === undefined) throw new CredentialNotFound(`Attempted to read credential '${name}'.`);
    return Buffer.from(value, "utf8");
  }
  async set(name, value) { this.store.set(name, value.toString("utf8")); }
  async list() { return [...this.store.keys()].map((name) => ({ name, rotated: null })); }
  async lookup(name) { return this.store.has(name) ? { name, rotated: null } : null; }
  async remove(name) {
    if (!this.store.delete(name)) throw new CredentialNotFound(`Attempted to remove credential '${name}'.`);
  }
}

const dir = mkdtempSync(join(tmpdir(), "tssecrets-audit-"));
initLog(join(dir, "tssecrets.audit.log"), false, "tssecrets", { level: "debug" });
const backend = new FakeBackend();
setBackend(backend);

test.after(() => {
  setBackend(null);
  rmSync(dir, { recursive: true, force: true });
});

test("a Secret reveals through reveal() only and redacts on every stringification path", async () => {
  await setSecret("probe/redaction", SENTINEL);
  const secret = await getSecret("probe/redaction");
  assert.ok(secret instanceof Secret);
  assert.equal(await secret.reveal(), SENTINEL);
  const forms = [
    String(secret), `${secret}`, secret.toString(), JSON.stringify(secret), JSON.stringify({ secret }),
    inspect(secret), inspect({ nested: secret }, { depth: 5 }), format("%s %o %j", secret, secret, secret),
    JSON.stringify(Object.getOwnPropertyNames(secret)), JSON.stringify(Object.getOwnPropertySymbols(secret).map(String)),
  ];
  for (const form of forms) assert.ok(!form.includes(SENTINEL), form);
  assert.equal(secret.name, "probe/redaction");
  assert.deepEqual(Object.keys(secret), []);
  assert.ok(Object.isFrozen(secret));
});

test("reveal() re-fetches on every call, so a rotated value is seen", async () => {
  await setSecret("probe/rotation", `${SENTINEL}-first`);
  const secret = await getSecret("probe/rotation");
  assert.equal(await secret.reveal(), `${SENTINEL}-first`);
  await setSecret("probe/rotation", `${SENTINEL}-second`);
  assert.equal(await secret.reveal(), `${SENTINEL}-second`);
});

test("a missing credential never yields a handle, and bad names never reach the backend", async () => {
  await assert.rejects(getSecret("probe/absent"), CredentialNotFound);
  await assert.rejects(getSecret("Not A Name"), InvalidCredentialName);
  await assert.rejects(setSecret("github/pat-personal-main-account", "x"), InvalidCredentialName);
  await assert.rejects(removeSecret("probe/absent"), CredentialNotFound);
  for (const entry of await listSecrets()) assert.deepEqual(Object.keys(entry).sort(), ["name", "rotated"]);
});

test("the audit log names credentials, callers and outcomes and never a value", async () => {
  backend.fail = new BackendUnavailable("Attempted to read. Blocked by: DBusError.");
  const secret = await getSecret("probe/redaction");
  await assert.rejects(secret.reveal(), BackendUnavailable);
  backend.fail = null;
  await secret.reveal();
  await removeSecret("probe/rotation");
  const text = readdirSync(dir).map((file) => readFileSync(join(dir, file), "utf8")).join("\n");
  assert.ok(!text.includes(SENTINEL), "the audit log carries a value");
  for (const event of ["lookup_attempt", "lookup_hit", "lookup_miss", "reveal", "set", "remove", "name_rejected"]) {
    assert.ok(text.includes(`event=${event}`), `missing audit event ${event}`);
  }
  assert.match(text, /caller=handle-and-audit\.test:/);
  assert.match(text, /outcome=error[^\n]*detail=BackendUnavailable/);
});
