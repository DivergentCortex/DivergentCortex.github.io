// Port of py/pyidentity/tests/test_resolver.py. Process evidence is real procfs data; the database
// is scripted. The Python cases that substitute inspect_process with hand-built processes are
// reproduced by changing the recorded row or the process record handed to the function instead.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectProcess, inspectProcessLink } from "../../tsprocess/dist/index.js";
import { BindingRefused } from "../dist/errors.js";
import {
  attach,
  bindingIsOpen,
  closeOpenBindingForReservation,
  detachCurrentProcess,
  digest,
  find,
  notifyBindingClosed,
  owned,
  recordedParentBinding,
  resolveCurrentProcess,
  unchanged,
  useConnOrTx,
} from "../dist/resolver.js";
import { admissionRules, recordedRow, result, ScriptedDb } from "./helpers.mjs";

const me = () => inspectProcess(process.pid);

test("useConnOrTx requires a host connection or atomic write", async () => {
  await assert.rejects(
    useConnOrTx(null, null, async () => 1),
    { message: "Host database connection or atomic_write context manager required" },
  );
});

test("useConnOrTx hands the supplied connection to the work, atomic write wraps it", async () => {
  const conn = { marker: 1 };
  assert.equal(await useConnOrTx(conn, null, async (c) => c), conn);
  assert.equal(await useConnOrTx(null, async (work) => work(conn), async (c) => c), conn);
});

test("digest is the sha256 hex of the token", () => {
  assert.equal(digest("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(digest("").length, 64);
});

test("owned accepts the current account and refuses another real or effective uid", () => {
  owned(me());
  assert.throws(() => owned({ ...me(), realUid: process.getuid() + 1 }), new BindingRefused("process_owner_mismatch"));
  assert.throws(() => owned({ ...me(), effectiveUid: process.geteuid() + 1 }), { message: "process_owner_mismatch" });
});

test("unchanged accepts the live process and refuses a changed identity or link", () => {
  unchanged(me());
  unchanged(inspectProcessLink(process.pid));
  assert.throws(() => unchanged({ ...me(), startTicks: me().startTicks + 1 }), { message: "process_changed" });
  assert.throws(() => unchanged({ ...inspectProcessLink(process.pid), ppid: 999999 }), { message: "process_changed" });
});

test("notifyBindingClosed sends the binding id as text", async () => {
  const db = new ScriptedDb([]);
  await notifyBindingClosed(db, 123);
  assert.deepEqual(db.calls, [{ text: "SELECT pg_notify('process_binding_events', $1)", values: ["123"] }]);
});

test("bindingIsOpen is true only for a row that exists and is not closed", async () => {
  const open = new ScriptedDb([["closed_at", [result([{ closed_at: null }])]]]);
  assert.equal(await bindingIsOpen(1, { conn: open }), true);
  const closed = new ScriptedDb([["closed_at", [result([{ closed_at: "2026-11-09T00:00:00Z" }])]]]);
  assert.equal(await bindingIsOpen(1, { conn: closed }), false);
  assert.equal(await bindingIsOpen(1, { conn: new ScriptedDb([]) }), false);
});

test("closeOpenBindingForReservation selects, updates and notifies", async () => {
  const db = new ScriptedDb([["SELECT binding_id FROM agent_process_bindings", [result([{ binding_id: "42" }])]]]);
  await closeOpenBindingForReservation(10, { conn: db });
  assert.equal(db.calls.length, 3);
  assert.match(db.calls[1].text, /UPDATE agent_process_bindings SET closed_at/);
  assert.deepEqual(db.calls[1].values, [42]);
  assert.deepEqual(db.calls[2].values, ["42"]);
});

test("closeOpenBindingForReservation only selects when no binding is open", async () => {
  const db = new ScriptedDb([]);
  await closeOpenBindingForReservation(10, { conn: db });
  assert.equal(db.calls.length, 1);
});

test("find refuses an ambiguous match and returns null for none", async () => {
  const two = new ScriptedDb([["SELECT b.*", [result([{ binding_id: 1 }, { binding_id: 2 }])]]]);
  await assert.rejects(find(two, [me()]), { message: "ambiguous_process_binding" });
  assert.equal(await find(new ScriptedDb([]), [me()]), null);
});

test("find returns the row with every integer column as a number, as psycopg does", async () => {
  const row = recordedRow();
  assert.equal(typeof row.binding_id, "string");
  assert.equal(typeof row.start_ticks, "string");
  assert.equal(typeof row.parent_start_ticks, "string");
  const db = new ScriptedDb([["SELECT b.*", [result([row])]]]);
  const found = await find(db, [me()]);
  assert.deepEqual(found, {
    ...row,
    binding_id: 456,
    start_ticks: Number(row.start_ticks),
    parent_start_ticks: Number(row.parent_start_ticks),
  });
  for (const column of ["binding_id", "reservation_id", "pid", "start_ticks", "ppid", "real_uid", "effective_uid", "parent_start_ticks"]) {
    assert.equal(typeof found[column], "number", column);
  }
  assert.equal(found.generation_digest, row.generation_digest);
  assert.deepEqual(db.calls[0].values, [[process.pid]]);
});

test("find refuses when the chain entry differs from the live process", async () => {
  const db = new ScriptedDb([["SELECT b.*", [result([recordedRow()])]]]);
  await assert.rejects(find(db, [{ ...me(), startTicks: me().startTicks + 1 }]), { message: "process_ancestry_changed" });
});

test("find refuses a recorded host that does not match the process", async () => {
  const db = new ScriptedDb([["SELECT b.*", [result([recordedRow({ boot_id: "boot-2" })])]]]);
  await assert.rejects(find(db, [me()]), { message: "process_binding_mismatch" });
  const ticks = new ScriptedDb([["SELECT b.*", [result([recordedRow({ start_ticks: "1" })])]]]);
  await assert.rejects(find(ticks, [me()]), { message: "process_binding_mismatch" });
});

test("find refuses a parent generation mismatch", async () => {
  const db = new ScriptedDb([["SELECT b.*", [result([recordedRow({ parent_start_ticks: "1" })])]]]);
  await assert.rejects(find(db, [me()]), { message: "parent_generation_mismatch" });
});

test("find refuses a non-live state, an empty role and a wrong generation digest", async () => {
  for (const overrides of [{ state: "stale" }, { role: "" }, { generation_digest: "0".repeat(64) }]) {
    const db = new ScriptedDb([["SELECT b.*", [result([recordedRow(overrides)])]]]);
    await assert.rejects(find(db, [me()]), { message: "reservation_generation_refused" });
  }
});

test("attach refuses an invalid service name", async () => {
  const db = new ScriptedDb([]);
  await assert.rejects(attach(db, { binding_id: 1 }, ""), { message: "invalid_service_name" });
  await assert.rejects(attach(db, { binding_id: 1 }, "x".repeat(81)), { message: "invalid_service_name" });
  assert.equal(db.calls.length, 0);
});

test("attach refuses a service already bound to another binding", async () => {
  const db = new ScriptedDb([["SELECT binding_id FROM agent_mcp_processes", [result([{ binding_id: "999" }])]]]);
  await assert.rejects(attach(db, { binding_id: 101 }, "connexon"), { message: "service_already_bound" });
});

test("attach accepts a service already bound to the same binding, whatever the driver's integer type", async () => {
  const db = new ScriptedDb([
    ["SELECT binding_id FROM agent_mcp_processes", [result([{ binding_id: "101" }])]],
    ["INSERT INTO agent_mcp_processes", [result([], 1)]],
    ["FROM agent_mcp_processes WHERE binding_id", [result([])]],
  ]);
  const projected = await attach(db, { binding_id: 101, agent_id: "agent-007", generation_digest: "d" }, "connexon");
  assert.equal(projected.binding_id, 101);
});

test("attach returns the attached processes with integer columns as numbers", async () => {
  const db = new ScriptedDb([
    ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
    ["INSERT INTO agent_mcp_processes", [result([], 1)]],
    ["FROM agent_mcp_processes WHERE binding_id", [result([
      { pid: "4242", start_ticks: "987654321", ppid: 1, real_uid: 1000, effective_uid: 1000, service_name: "connexon", detached_at: null },
    ])]],
  ]);
  const projected = await attach(db, { binding_id: 7, generation_digest: "d" }, "connexon");
  assert.deepEqual(projected.mcp_processes, [
    { pid: 4242, start_ticks: 987654321, ppid: 1, real_uid: 1000, effective_uid: 1000, service_name: "connexon", detached_at: null },
  ]);
});

test("attach projects the row without the lease token, digest or persona", async () => {
  const db = new ScriptedDb([
    ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
    ["INSERT INTO agent_mcp_processes", [result([], 1)]],
    ["FROM agent_mcp_processes WHERE binding_id", [result([{ pid: 1 }])]],
  ]);
  const raw = {
    binding_id: 77, agent_id: "agent-007", project_path: "/p", lease_token: "secret",
    generation_digest: "abcdef123456", persona: "private", role: "specialist", reservation_id: 5,
  };
  const projected = await attach(db, raw, "connexon");
  assert.equal(projected.lease_token, undefined);
  assert.equal(projected.persona, undefined);
  assert.equal(projected.generation_digest, undefined);
  assert.equal(projected.generation, "abcdef123456");
  assert.equal(projected.reservation_id, 5);
  assert.deepEqual(projected.mcp_processes, [{ pid: 1 }]);
});

test("resolveCurrentProcess adopts the recorded host and returns the internal credential on request", async () => {
  const row = recordedRow();
  const db = new ScriptedDb(admissionRules(row));
  const resolved = await resolveCurrentProcess("connexon", { conn: db, internalCredential: true });
  assert.equal(resolved.agent_id, "fixture-agent");
  assert.equal(resolved.binding_id, 456);
  assert.equal(resolved.reservation_id, 789);
  assert.equal(resolved.lease_token, "lease-token");
  assert.equal(resolved.generation, digest("lease-token"));
  assert.equal(db.calls[0].text, "SET LOCAL lock_timeout = '10s'");
  const withoutCredential = await resolveCurrentProcess("connexon", { conn: new ScriptedDb(admissionRules(row)) });
  assert.equal(withoutCredential.lease_token, undefined);
});

test("resolveCurrentProcess refuses when no recorded binding matches", async () => {
  const db = new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([])]]]);
  await assert.rejects(resolveCurrentProcess("connexon", { conn: db }), new BindingRefused("no_recorded_process_binding"));
});

test("resolveCurrentProcess runs inside the atomic write when no connection is given", async () => {
  const db = new ScriptedDb(admissionRules(recordedRow()));
  let entered = 0;
  const atomicWrite = async (work) => {
    entered += 1;
    return work(db);
  };
  await resolveCurrentProcess("connexon", { atomicWrite });
  assert.equal(entered, 1);
});

test("resolveCurrentProcess requires a host connection", async () => {
  await assert.rejects(resolveCurrentProcess("connexon"), { message: "Host database connection or atomic_write context manager required" });
});

test("recordedParentBinding returns null when no host is recorded for this boot", async () => {
  assert.equal(await recordedParentBinding(new ScriptedDb([]), me()), null);
});

test("recordedParentBinding refuses a parent cycle", async () => {
  const db = new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([{ pid: 9999999 }])]]]);
  await assert.rejects(
    recordedParentBinding(db, { ...me(), ppid: process.pid }),
    { message: "recorded_host_parent_cycle" },
  );
});

test("recordedParentBinding refuses a parent born after its child", async () => {
  const db = new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([{ pid: 9999999 }])]]]);
  await assert.rejects(
    recordedParentBinding(db, { ...me(), startTicks: 1 }),
    { message: "recorded_host_parent_changed" },
  );
});

test("detachCurrentProcess updates the attachment row for this process", async () => {
  const db = new ScriptedDb([["UPDATE agent_mcp_processes", [result([], 1)]]]);
  await detachCurrentProcess({ conn: db });
  assert.equal(db.calls.length, 1);
  assert.match(db.calls[0].text, /UPDATE agent_mcp_processes/);
  assert.deepEqual(db.calls[0].values, [me().bootId, me().pidNamespace, process.pid, me().startTicks]);
});
