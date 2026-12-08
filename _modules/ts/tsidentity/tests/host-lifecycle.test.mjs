// Dead-host binding closure (py/pyidentity/host_lifecycle.py close_binding_if_host_dead), the
// reservation release and presence record it runs on one connection, and the call serveRecordedHost
// makes after the server stops. Process evidence is real procfs data (a live process, a process
// that exited, an inaccessible one); only the Synapse database is scripted.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { initLog } from "../../tslogger/dist/index.js";
import { inspectProcess } from "../../tsprocess/dist/index.js";
import { closeBindingIfHostDead } from "../dist/host-lifecycle.js";
import { announcePresence, markAgentOffline } from "../dist/presence.js";
import { releaseAgentInstance } from "../dist/reservations.js";
import { digest } from "../dist/resolver.js";
import { closeIdentity, initIdentity } from "../dist/runtime.js";
import { serveRecordedHost } from "../dist/service-bootstrap.js";
import { SECRET, SECRET_PASSWORD, ScriptedDb, admissionRules, captureLogs, recordedRow, result } from "./helpers.mjs";

const logs = captureLogs();
// The shared fixture opens ident.binding; the presence and reservation records have their own targets.
for (const target of ["ident.presence", "ident.reservations"]) {
  initLog(join(mkdtempSync(join(tmpdir(), "tsidentity-")), `${target}.log`), false, target);
}
const TOKEN = "lease-token";

/** The identity of a process that has exited and been reaped. */
async function deadHost() {
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
  const identity = inspectProcess(child.pid);
  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill("SIGKILL");
  await exited;
  return identity;
}

const bindingRow = (host, overrides = {}) => ({
  binding_id: "9", reservation_id: 789, boot_id: host.bootId, pid_namespace: host.pidNamespace,
  pid: host.pid, start_ticks: String(host.startTicks), effective_uid: process.geteuid(),
  generation_digest: digest(TOKEN), agent_id: "fixture-agent", lease_token: TOKEN, state: "live", ...overrides,
});
const reservationRow = { reservation_id: "789", agent_id: "fixture-agent", seat_key: "seat", state: "closed" };
const presentAgent = { agent_id: "fixture-agent", project_path: "/repo", role: "builder", lifecycle: "active", status: "online" };
const offlineAgent = { ...presentAgent, lifecycle: "inactive", status: "offline" };

const CLOSURE = "SELECT b.*,r.agent_id,r.lease_token";

/** The queries of a full dead-host closure, in the order the database is asked. */
function closureRules(host, { binding = bindingRow(host), release = [reservationRow], agents = [presentAgent, offlineAgent] } = {}) {
  return [
    [CLOSURE, [result([binding])]],
    ["UPDATE agent_instance_reservations SET state='closed'", [result(release)]],
    ["FROM agents WHERE agent_id", agents.map((agent) => result([agent]))],
    // The newest recorded event says the agent joined, so its departure is a transition.
    ["FROM thread_messages", [result([{ topic: "joined", lifecycle_event: "joined" }])]],
    ["INSERT INTO thread_messages", [result([{ message_id: "77" }])]],
    ["SELECT binding_id FROM agent_process_bindings", [result([{ binding_id: "9" }])]],
    ["RETURNING (SELECT r.agent_id", [result([{ agent_id: "fixture-agent" }])]],
  ];
}

const queries = (db, needle) => db.calls.filter((call) => call.text.includes(needle));
const through = (db) => async (work) => work(db);
const messagesSince = (before) => logs.slice(before).map((record) => record.message);

test("a confirmed-dead host's binding closes with its reservation, presence and attachments", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const host = await deadHost();
    const db = new ScriptedDb(closureRules(host));
    const before = logs.length;
    assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(db) }), true);
    const texts = db.calls.map((call) => call.text);
    const order = [CLOSURE, "UPDATE agent_instance_reservations SET state='closed'", "FROM agents WHERE agent_id",
      "INSERT INTO thread_messages", "RETURNING (SELECT r.agent_id", "UPDATE agents SET status = 'offline'",
      "UPDATE agent_mcp_processes SET detached_at"];
    const positions = order.map((needle) => texts.findIndex((text) => text.includes(needle)));
    assert.ok(positions.every((position) => position >= 0), JSON.stringify(positions));
    assert.deepEqual([...positions].sort((a, b) => a - b), positions);
    // The departure is recorded as a disconnect, before the agents row goes offline.
    const departure = queries(db, "INSERT INTO thread_messages")[0].values;
    assert.equal(departure[4], "fixture-agent");
    assert.deepEqual(departure.slice(6, 9), ["left", "disconnected", null]);
    assert.ok(departure[1].endsWith(" Disconnected from Synapse without a recorded relieving actor."));
    const notices = queries(db, "pg_notify('process_binding_events'");
    assert.ok(notices.length >= 2);
    assert.deepEqual(notices.at(-1).values, ["9"]);
    assert.equal(queries(db, "pg_notify('synapse_events'").length, 1);
    const messages = messagesSince(before);
    assert.ok(messages.includes(
      `Agent process is gone, closing its binding (agent_id=fixture-agent, binding_id=9, host_pid=${host.pid}, `
      + `host_start_ticks=${host.startTicks}, reservation_state=live, reason=host_dead)`,
    ));
    assert.ok(messages.includes(
      `Agent binding closed after its process died (agent_id=fixture-agent, binding_id=9, host_pid=${host.pid}, `
      + `host_start_ticks=${host.startTicks})`,
    ));
  } finally {
    closeIdentity();
  }
});

test("a live host, a foreign owner and a binding that is not open are left alone", async () => {
  const me = inspectProcess(process.pid);
  const alive = new ScriptedDb([[CLOSURE, [result([bindingRow(me)])]]]);
  const before = logs.length;
  assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(alive) }), false);
  assert.equal(alive.calls.length, 1);
  const foreign = new ScriptedDb([[CLOSURE, [result([bindingRow(me, { effective_uid: process.geteuid() + 1 })])]]]);
  assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(foreign) }), false);
  const closed = new ScriptedDb([]);
  assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(closed) }), false);
  for (const db of [alive, foreign, closed]) assert.equal(queries(db, "UPDATE agent").length, 0);
  const levels = logs.slice(before).filter((record) => record.message.startsWith("Binding closure skipped"));
  assert.deepEqual(levels.map((record) => record.message.split("reason=")[1]), ["host_alive", "foreign_owner", "not_open"]);
});

test("a reused pid is not the recorded host: a different start time counts as dead", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const me = inspectProcess(process.pid);
    const db = new ScriptedDb(closureRules(me, { binding: bindingRow(me, { start_ticks: String(me.startTicks + 1) }) }));
    assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(db) }), true);
  } finally {
    closeIdentity();
  }
});

test("a dead host with a retired generation closes its binding but not the replacement's reservation", async () => {
  const host = await deadHost();
  const db = new ScriptedDb(closureRules(host, { binding: bindingRow(host, { generation_digest: digest("retired") }) }));
  const before = logs.length;
  assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(db) }), false);
  assert.equal(queries(db, "UPDATE agent_process_bindings SET closed_at").length, 1);
  assert.equal(queries(db, "pg_notify('process_binding_events'").length, 1);
  assert.equal(queries(db, "agent_instance_reservations SET").length, 0);
  assert.equal(queries(db, "agents").length, 0);
  const warning = logs.slice(before).find((record) => record.message.startsWith("Stale binding generation closed"));
  assert.equal(warning.level, "warning");
  assert.equal(warning.message, "Stale binding generation closed (agent_id=fixture-agent, binding_id=9, reason=generation_digest_mismatch)");
});

test("a release the reservation refuses defers the closure and leaves the binding open", async () => {
  const host = await deadHost();
  const db = new ScriptedDb(closureRules(host, { release: [] }));
  const before = logs.length;
  assert.equal(await closeBindingIfHostDead(9, { atomicWrite: through(db) }), false);
  assert.equal(queries(db, "UPDATE agents").length, 0);
  assert.equal(queries(db, "UPDATE agent_process_bindings").length, 0);
  assert.ok(messagesSince(before).includes(
    "Binding closure deferred (agent_id=fixture-agent, binding_id=9, reason=reservation_release_refused)",
  ));
});

test("evidence that cannot be read is not death: the error propagates and the binding stays open", async (t) => {
  let readable = true;
  try {
    inspectProcess(1);
  } catch {
    readable = false;
  }
  if (readable) {
    t.skip("pid 1 is inspectable by this account");
    return;
  }
  const db = new ScriptedDb([[CLOSURE, [result([bindingRow({ ...inspectProcess(process.pid), pid: 1 }, { pid: "1" })])]]]);
  const before = logs.length;
  await assert.rejects(closeBindingIfHostDead(9, { atomicWrite: through(db) }), { name: "ProcessInspectionError" });
  assert.equal(queries(db, "UPDATE agent").length, 0);
  const failure = logs.slice(before).find((record) => record.message.startsWith("Binding closure failed"));
  assert.equal(failure.level, "error");
  assert.equal(failure.message, "Binding closure failed (agent_id=fixture-agent, binding_id=9, error_type=ProcessInspectionError)");
});

test("releaseAgentInstance closes the exact generation, records the departure and closes the binding on one connection", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const db = new ScriptedDb([
      ["UPDATE agent_instance_reservations SET state='closed'", [result([reservationRow])]],
      ["FROM agents WHERE agent_id", [result([presentAgent])]],
      ["INSERT INTO thread_messages", [result([{ message_id: "5" }])]],
      ["SELECT binding_id FROM agent_process_bindings", [result([{ binding_id: "9" }])]],
      ["RETURNING (SELECT r.agent_id", [result([{ agent_id: "fixture-agent" }])]],
    ]);
    const row = await releaseAgentInstance("fixture-agent", TOKEN, { conn: db });
    assert.equal(row.reservation_id, 789);
    assert.deepEqual(db.calls[0].values, ["fixture-agent", TOKEN]);
    assert.equal(queries(db, "UPDATE agent_instance_reservations SET state='closed'").length, 1);
    const unmatched = new ScriptedDb([]);
    assert.equal(await releaseAgentInstance("fixture-agent", null, { conn: unmatched }), null);
    assert.equal(unmatched.calls.length, 1);
    assert.equal(unmatched.calls[0].values.length, 1);
  } finally {
    closeIdentity();
  }
});

const settingRules = ({ announce = "true", template = null } = {}) => [
  ["to_regclass", [result([{ relation: "settings_definitions" }]), result([{ relation: "settings_definitions" }])]],
  ["FROM settings_definitions WHERE key = $1", [
    result([{ legal_scopes: ["global"], value_type: "boolean", default_value: "true", validation_regex: null }]),
    result([{
      legal_scopes: ["global"], value_type: "string", validation_regex: "Agent @\\{agent_id\\}.*",
      default_value: "Agent @{agent_id} has left {project_path}.",
    }]),
  ]],
  ["FROM settings_overrides", [result([{ value_text: announce }]), result(template === null ? [] : [{ value_text: template }])]],
  ["FROM thread_messages", [result([{ topic: "joined", lifecycle_event: "joined" }])]],
  ["INSERT INTO thread_messages", [result([{ message_id: "77" }])]],
];

test("a presence event is written either way; a disabled announcement is stored hidden and notifies nobody", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const db = new ScriptedDb(settingRules({ announce: "false" }));
    await announcePresence(db, presentAgent, false, { outcome: "released" });
    const insert = queries(db, "INSERT INTO thread_messages")[0].values;
    assert.equal(insert[5], true);
    assert.equal(insert[0], "/repo");
    assert.equal(insert[1], "Agent @fixture-agent has left /repo. Released; releasing actor unknown.");
    assert.equal(queries(db, "pg_notify('synapse_events'").length, 0);
    assert.ok(db.calls.some((call) => call.text === "RELEASE SAVEPOINT ident_presence_read"));
  } finally {
    closeIdentity();
  }
});

test("an announced departure names the relieving actor from the observed record and notifies the thread", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const db = new ScriptedDb(settingRules());
    await announcePresence(db, presentAgent, false, { outcome: "relieved", initiated_by: "operator", mechanism: "dashboard" });
    const insert = queries(db, "INSERT INTO thread_messages")[0].values;
    assert.equal(insert[5], false);
    assert.equal(insert[1], "Agent @fixture-agent has left /repo. Relieved by Operator via dashboard.");
    const notice = queries(db, "pg_notify('synapse_events'")[0];
    assert.deepEqual(JSON.parse(notice.values[0]), { kind: "thread.message.created", project_path: "/repo", message_id: 77, source_agent_id: "synapse-system" });
  } finally {
    closeIdentity();
  }
});

test("a setting store that cannot be read falls back to the declared default and rolls back only its savepoint", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const before = logs.length;
    const db = new ScriptedDb([
      ["to_regclass", [new Error(`relation lookup failed: ${SECRET}`), result([{ relation: null }])]],
      ["FROM thread_messages", [result([{ topic: "joined", lifecycle_event: "joined" }])]],
      ["INSERT INTO thread_messages", [result([{ message_id: "78" }])]],
    ]);
    await announcePresence(db, { ...presentAgent, role: "reviewer" }, false, { outcome: "expired" });
    const insert = queries(db, "INSERT INTO thread_messages")[0].values;
    // Reviewers default off, so the event is stored hidden; the default template text is used.
    assert.equal(insert[5], true);
    assert.equal(insert[1], "Agent @fixture-agent has left /repo. Left after its heartbeat expired; no relieving actor is recorded.");
    assert.ok(db.calls.some((call) => call.text === "ROLLBACK TO SAVEPOINT ident_presence_read"));
    const messages = logs.slice(before);
    assert.ok(messages.some((record) => record.message === "Setting unreadable key=announce.presence.reviewers error_type=Error"));
    assert.ok(messages.some((record) => record.message === "Presence setting unreadable, using default key=announce.presence.reviewers default=False"));
    for (const record of messages) assert.ok(!record.message.includes(SECRET_PASSWORD));
  } finally {
    closeIdentity();
  }
});

test("a stored template that fails its validation pattern is replaced by the definition default", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const before = logs.length;
    const db = new ScriptedDb(settingRules({ template: "totally unrelated text" }));
    await announcePresence(db, presentAgent, false, { outcome: "moved" });
    const insert = queries(db, "INSERT INTO thread_messages")[0].values;
    assert.equal(insert[1], "Agent @fixture-agent has left /repo. Moved to another project; no relieving actor is recorded.");
    assert.ok(messagesSince(before).includes("Template stored text is missing or invalid, using default event_id=presence.left"));
  } finally {
    closeIdentity();
  }
});

test("a repeat of the newest recorded transition writes nothing; reserved system agents are never announced", async () => {
  initIdentity({ activeTtlSeconds: 300, reservedAgents: { "synapse-system": "Synapse" } });
  try {
    const repeat = new ScriptedDb([
      ["FROM thread_messages", [result([{ topic: "x", lifecycle_event: "left" }])]],
      ...settingRules(),
    ]);
    await announcePresence(repeat, presentAgent, false, { outcome: "released" });
    assert.equal(queries(repeat, "INSERT INTO thread_messages").length, 0);
    for (const agent of [{ ...presentAgent, agent_id: "synapse-system" }, { ...presentAgent, project_path: "/system" }, { ...presentAgent, project_path: "" }]) {
      const db = new ScriptedDb([]);
      await announcePresence(db, agent, false);
      assert.equal(db.calls.length, 0);
    }
  } finally {
    closeIdentity();
  }
});

test("markAgentOffline records the departure, then flips a present agent offline and inactive", async () => {
  initIdentity({ activeTtlSeconds: 300 });
  try {
    const db = new ScriptedDb([
      ["FROM agents WHERE agent_id", [result([presentAgent])]],
      ["SELECT * FROM agent_instance_reservations WHERE agent_id", [result([{ reservation_id: "789", relieved_by: "operator", relief_mechanism: "dashboard" }])]],
      ["FROM thread_messages", [result([{ topic: "joined", lifecycle_event: "joined" }])]],
      ["INSERT INTO thread_messages", [result([{ message_id: "79" }])]],
      ["UPDATE agents SET status = 'offline'", [result([], 1)]],
    ]);
    assert.equal(await markAgentOffline(db, "fixture-agent"), 1);
    const insert = queries(db, "INSERT INTO thread_messages")[0].values;
    assert.equal(insert[7], "relieved");
    assert.equal(insert[8], "operator");
    assert.equal(insert[9], "dashboard");
    const absent = new ScriptedDb([["UPDATE agents SET status = 'offline'", [result([], 0)]]]);
    assert.equal(await markAgentOffline(absent, "nobody"), 0);
    assert.equal(queries(absent, "INSERT INTO thread_messages").length, 0);
  } finally {
    closeIdentity();
  }
});

test("serveRecordedHost asks for the closure after serving and leaves a live client's binding open", async () => {
  const rules = admissionRules(recordedRow()).map(([needle, results]) => (needle === "SELECT b.*" ? ["SELECT b.*, r.agent_id", results] : [needle, results]));
  const db = new ScriptedDb([...rules, [CLOSURE, [result([bindingRow(inspectProcess(process.pid))])]]]);
  const before = logs.length;
  const bindingId = await serveRecordedHost("", "claude", { serve: () => {}, atomicWrite: through(db), serviceName: "axon" });
  assert.equal(bindingId, 456);
  const closure = queries(db, CLOSURE);
  assert.equal(closure.length, 1);
  assert.deepEqual(closure[0].values, [456]);
  assert.equal(queries(db, "UPDATE agent_process_bindings").length, 0);
  const messages = messagesSince(before);
  assert.ok(messages.some((message) => message.startsWith("Server stopped serving (")));
  assert.ok(messages.includes("Binding closure skipped agent_id=fixture-agent binding_id=456 reason=host_alive"));
});

test("a closure that fails after serving is logged by class only and does not fail the server", async () => {
  class OperationalError extends Error {}
  const rules = admissionRules(recordedRow()).map(([needle, results]) => (needle === "SELECT b.*" ? ["SELECT b.*, r.agent_id", results] : [needle, results]));
  const db = new ScriptedDb([...rules, [CLOSURE, [new OperationalError(`connection refused: ${SECRET}`)]]]);
  const before = logs.length;
  assert.equal(await serveRecordedHost("", "claude", { serve: () => {}, atomicWrite: through(db), serviceName: "axon" }), 456);
  const messages = messagesSince(before);
  assert.ok(messages.includes(
    "Binding closure after the server stopped was deferred (agent_id=fixture-agent, server=axon, binding_id=456, error_type=OperationalError)",
  ));
  for (const message of messages) assert.ok(!message.includes(SECRET_PASSWORD));
});

test("the closure runs after serve() even when the server itself fails, and that failure propagates", async () => {
  const rules = admissionRules(recordedRow()).map(([needle, results]) => (needle === "SELECT b.*" ? ["SELECT b.*, r.agent_id", results] : [needle, results]));
  const db = new ScriptedDb(rules);
  await assert.rejects(
    serveRecordedHost("", "claude", { serve: () => { throw new Error("server failed"); }, atomicWrite: through(db) }),
    { message: "server failed" },
  );
  assert.equal(queries(db, CLOSURE).length, 1);
});
