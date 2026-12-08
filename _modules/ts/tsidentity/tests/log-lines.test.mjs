// The identity log lines name the agent, the server, the client and the binding, in the wording of
// the pyidentity lines.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectProcess } from "../../tsprocess/dist/index.js";
import {
  ConnectionBindingState,
  autoRegister,
  listenForBindingRevocation,
  resetBindingState,
  verifyProcessBinding,
} from "../dist/connection.js";
import { BindingRefused, failureDetail, refusalWords, shown } from "../dist/errors.js";
import {
  attach,
  closeOpenBindingForReservation,
  detachCurrentProcess,
  notifyBindingClosed,
  resolveCurrentProcess,
} from "../dist/resolver.js";
import { FakeListener, SECRET, SECRET_PASSWORD, ScriptedDb, admissionRules, captureLogs, recordedRow, result, until } from "./helpers.mjs";

const logs = captureLogs();
const ticks = () => inspectProcess(process.pid).startTicks;

/** Run `work` and return the records it logged. */
async function logged(work) {
  const before = logs.length;
  await work();
  return logs.slice(before);
}
const has = (records, level, message) => records.some((record) => record.level === level && record.message === message);

test("refusalWords maps a reason code to its sentence and any other error to its class", () => {
  assert.equal(
    refusalWords(new BindingRefused("process_owner_mismatch")),
    "the client process belongs to a different user",
  );
  assert.equal(refusalWords(new BindingRefused("some_unlisted_code")), "some unlisted code");
  assert.equal(refusalWords(new BindingRefused("toString")), "toString");
  class ProcessInspectionError extends Error {}
  assert.equal(refusalWords(new ProcessInspectionError(SECRET)), "OS process evidence for the client could not be read");
  assert.equal(refusalWords(new RangeError(SECRET)), "an unexpected RangeError stopped the identity check");
});

test("failureDetail gives a refusal's reason and only the class of any other error", () => {
  assert.equal(failureDetail(new BindingRefused("process_changed")), "reason=process_changed");
  assert.equal(failureDetail(new RangeError(SECRET)), "error_type=RangeError");
  assert.equal(shown(null), "None");
  assert.equal(shown(undefined), "None");
  assert.equal(shown(7), "7");
});

test("attach names the agent and the server", async () => {
  const db = new ScriptedDb([
    ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
    ["INSERT INTO agent_mcp_processes", [result([], 1)]],
  ]);
  const records = await logged(() => attach(db, { binding_id: 7, agent_id: "fixture-agent", generation_digest: "d" }, "axon"));
  assert.ok(has(records, "info", "Server attaching to agent (agent_id=fixture-agent, server=axon)"));
  assert.ok(has(records, "success",
    `Server attached: agent=fixture-agent server=axon release=not reported (binding_id=7, pid=${process.pid})`));
});

test("attach refusals name the agent", async () => {
  const invalid = await logged(() => assert.rejects(attach(new ScriptedDb([]), { binding_id: 1, agent_id: "fixture-agent" }, "")));
  assert.ok(has(invalid, "warning",
    "Server refused: its name is not valid (agent_id=fixture-agent, reason=invalid_service_name)"));
  const db = new ScriptedDb([["SELECT binding_id FROM agent_mcp_processes", [result([{ binding_id: "999" }])]]]);
  const bound = await logged(() => assert.rejects(attach(db, { binding_id: 101, agent_id: "fixture-agent" }, "axon")));
  assert.ok(has(bound, "warning",
    "Server refused: this process is already attached to a different agent "
    + "(agent_id=fixture-agent, server=axon, reason=service_already_bound, binding_id=999)"));
});

test("resolveCurrentProcess logs the committed attachment with agent, server and binding", async () => {
  const records = await logged(() => resolveCurrentProcess("connexon", { conn: new ScriptedDb(admissionRules(recordedRow())) }));
  assert.ok(has(records, "success",
    `Server attachment committed (agent_id=fixture-agent, server=connexon, binding_id=456, service_pid=${process.pid})`));
});

test("resolveCurrentProcess logs a refusal as a warning in plain words with its reason code", async () => {
  const db = new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([])]]]);
  const records = await logged(() => assert.rejects(resolveCurrentProcess("connexon", { conn: db })));
  assert.ok(has(records, "warning",
    "Server refused: this process was not started by a launched agent seat, so no launcher-recorded identity "
    + "exists for it (server=connexon, agent_id=none resolved, binding_id=None, "
    + `service_pid=${process.pid}, reason=no_recorded_process_binding)`));
});

test("resolveCurrentProcess names the resolved agent when attachment is refused", async () => {
  const db = new ScriptedDb([
    ["SELECT pid FROM agent_process_bindings", [result([{ pid: process.pid }])]],
    ["SELECT b.*", [result([recordedRow()])]],
    ["SELECT binding_id FROM agent_mcp_processes", [result([{ binding_id: "999" }])]],
  ]);
  const records = await logged(() => assert.rejects(resolveCurrentProcess("connexon", { conn: db })));
  assert.ok(has(records, "warning",
    "Server refused: this server process is already attached to a different agent (server=connexon, "
    + `agent_id=fixture-agent, binding_id=456, service_pid=${process.pid}, reason=service_already_bound)`));
});

test("resolveCurrentProcess logs a database failure as an error by class only", async () => {
  class OperationalError extends Error {}
  const db = new ScriptedDb([["SET LOCAL", [new OperationalError(`connection refused: ${SECRET}`)]]]);
  const records = await logged(() => assert.rejects(resolveCurrentProcess("connexon", { conn: db })));
  assert.ok(has(records, "error",
    "Server refused: an unexpected OperationalError stopped the identity check (server=connexon, "
    + `agent_id=none resolved, binding_id=None, service_pid=${process.pid}, error_type=OperationalError)`));
  for (const record of records) assert.ok(!record.message.includes(SECRET_PASSWORD));
});

test("detachCurrentProcess names the agent and server its row returns", async () => {
  const db = new ScriptedDb([["UPDATE agent_mcp_processes", [result([{ service_name: "axon", agent_id: "fixture-agent" }])]]]);
  const records = await logged(() => detachCurrentProcess({ conn: db }));
  assert.match(db.calls[0].text, /RETURNING service_name,/);
  assert.match(db.calls[0].text, /AS agent_id/);
  assert.ok(has(records, "info",
    `Server detaching from its agent (service_pid=${process.pid}, service_start_ticks=${ticks()})`));
  assert.ok(has(records, "success",
    `Server detached (agent_id=fixture-agent, server=axon, service_pid=${process.pid}, `
    + `service_start_ticks=${ticks()}, rows=1)`));
});

test("detachCurrentProcess warns when no attachment row exists and logs a failure by class", async () => {
  const none = await logged(() => detachCurrentProcess({ conn: new ScriptedDb([]) }));
  assert.ok(has(none, "warning",
    "Server detach found no attachment row, nothing was changed "
    + `(service_pid=${process.pid}, service_start_ticks=${ticks()}, reason=no_attachment_row)`));
  class OperationalError extends Error {}
  const failing = new ScriptedDb([["UPDATE agent_mcp_processes", [new OperationalError(SECRET)]]]);
  const failed = await logged(() => assert.rejects(detachCurrentProcess({ conn: failing }), OperationalError));
  assert.ok(has(failed, "error",
    `Server detach failed (agent_id=None, server=None, service_pid=${process.pid}, `
    + `service_start_ticks=${ticks()}, error_type=OperationalError)`));
});

test("closing a reservation's binding names the agent in every line", async () => {
  const db = new ScriptedDb([
    ["SELECT binding_id FROM agent_process_bindings", [result([{ binding_id: "42" }])]],
    ["UPDATE agent_process_bindings SET closed_at", [result([{ agent_id: "fixture-agent" }])]],
  ]);
  const records = await logged(() => closeOpenBindingForReservation(10, { conn: db }));
  assert.match(db.calls[1].text, /RETURNING \(SELECT r\.agent_id FROM agent_instance_reservations r/);
  assert.ok(has(records, "info", "Closing the binding of a closed reservation (reservation_id=10)"));
  assert.ok(has(records, "info", "Revoking the agent's live connections (agent_id=fixture-agent, binding_id=42)"));
  assert.ok(has(records, "success", "Revocation notice queued, delivered on commit (agent_id=fixture-agent, binding_id=42)"));
  assert.ok(has(records, "success",
    "Agent binding closed with its reservation (agent_id=fixture-agent, binding_id=42, reservation_id=10)"));
});

test("a failed reservation binding closure is logged by class and rethrown", async () => {
  class OperationalError extends Error {}
  const db = new ScriptedDb([["SELECT binding_id FROM agent_process_bindings", [new OperationalError(SECRET)]]]);
  const records = await logged(() => assert.rejects(closeOpenBindingForReservation(10, { conn: db }), OperationalError));
  assert.ok(has(records, "error",
    "Reservation binding closure failed (agent_id=None, reservation_id=10, error_type=OperationalError)"));
});

test("notifyBindingClosed prints None for an unnamed agent", async () => {
  const records = await logged(() => notifyBindingClosed(new ScriptedDb([]), 5));
  assert.ok(has(records, "info", "Revoking the agent's live connections (agent_id=None, binding_id=5)"));
});

test("verifyProcessBinding logs the agent, binding and pid evidence; the thrown text is unchanged", () => {
  const state = new ConnectionBindingState({ seatId: "fixture-agent", bindingId: 456, boundOsPid: process.pid, revoked: true });
  const before = logs.length;
  const refusal = "Axon tool call refused because this connection's process binding was revoked or its "
    + "revocation listener is not active; reconnect Axon to establish a fresh binding.";
  assert.throws(() => verifyProcessBinding(state, { serviceName: "Axon" }), { message: refusal });
  assert.ok(has(logs.slice(before), "warning",
    `${refusal} (agent_id=fixture-agent, binding_id=456, revoked=True, bound_pid=${process.pid}, pid=${process.pid})`));
  const empty = logs.length;
  assert.throws(() => verifyProcessBinding(new ConnectionBindingState(), { serviceName: "Axon" }));
  assert.ok(has(logs.slice(empty), "warning",
    `${refusal} (agent_id=none, binding_id=None, revoked=False, bound_pid=None, pid=${process.pid})`));
});

test("the revocation listener names the agent when it starts, confirms, revokes and fails", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  const before = logs.length;
  const task = listenForBindingRevocation(456, state, {
    connectFn: async () => listener, serviceName: "axon", agentId: "fixture-agent",
  });
  assert.ok(await until(() => state.listenerReady.isSet()));
  listener.notify("456");
  await task;
  const records = logs.slice(before);
  assert.ok(has(records, "info",
    "Starting the revocation listener for the agent's binding (agent_id=fixture-agent, binding_id=456, server=axon)"));
  assert.ok(has(records, "info",
    "axon revocation listener opening its database connection (agent_id=fixture-agent, binding_id=456)"));
  assert.ok(records.some((record) => record.level === "info" && /^axon revocation listener database connection open, includes credential fetch and driver connect \(agent_id=fixture-agent, binding_id=456, connect_ms=\d+\)$/.test(record.message)));
  assert.ok(has(records, "info",
    "axon revocation listener issuing LISTEN process_binding_events (agent_id=fixture-agent, binding_id=456)"));
  assert.ok(records.some((record) => record.level === "info" && /^axon revocation listener active \(agent_id=fixture-agent, bindingId=456, connect_ms=\d+, listen_ms=\d+, total_ms=\d+\)$/.test(record.message)));
  assert.ok(has(records, "warning",
    "axon binding revoked by notification, this connection is now refused (agent_id=fixture-agent, bindingId=456)"));

  class OperationalError extends Error {}
  const failed = await logged(() => listenForBindingRevocation(456, new ConnectionBindingState(), {
    connectFn: async () => { throw new OperationalError(SECRET); }, serviceName: "axon", agentId: "fixture-agent",
  }));
  assert.ok(failed.some((record) => record.level === "error" && /^Process binding revocation listener failed, this connection is now refused \(agent_id=fixture-agent, binding_id=456, server=axon, op=listen_for_binding_revocation, error_type='OperationalError', elapsed_ms=\d+, action=reconnect\)$/.test(record.message)));
  const aborted = await logged(() => listenForBindingRevocation(456, new ConnectionBindingState(), { serviceName: "axon" }));
  assert.ok(has(aborted, "warning",
    "axon revocation listener aborted: no connect_fn provided (agent_id=None, binding_id=456)"));
});

test("autoRegister names the server, client and agent on admission", async () => {
  const state = new ConnectionBindingState();
  const records = await logged(() => autoRegister({
    serviceName: "axon", parentTransport: false, state, clientName: "claude-code",
    conn: new ScriptedDb([["SET LOCAL", [new BindingRefused("process_changed")]]]),
  }));
  assert.ok(has(records, "info",
    `Verified process admission requested (server=axon, client=claude-code, pid=${process.pid})`));
  assert.ok(has(records, "error",
    "Server refused: the client process changed while its identity was being checked (server=axon, "
    + "client=claude-code, agent_id=None, operation=adopt_recorded_host, errorType='BindingRefused', "
    + `reason='process_changed', pid=${process.pid}, ppid=${process.ppid}, `
    + "expected=launcher_recorded_binding_for_this_pid, actual_binding_id=None, actual_seat_id='', "
    + "source=connection.ts:autoRegister)"));
});

test("autoRegister prints client=unknown without a client name and names the agent once resolved", async () => {
  const state = new ConnectionBindingState();
  const records = await logged(async () => {
    assert.equal(await autoRegister({ state, seat: "another-agent", conn: new ScriptedDb(admissionRules(recordedRow())) }), null);
  });
  assert.ok(has(records, "info", `Verified process admission requested (server=connexon, client=unknown, pid=${process.pid})`));
  const refusal = records.find((record) => record.level === "error" && record.message.startsWith("Server refused:"));
  assert.ok(refusal.message.includes("(server=connexon, client=unknown, agent_id=fixture-agent, operation=adopt_recorded_host,"));
  assert.ok(refusal.message.includes("reason='caller_process_seat_mismatch'"));

  const admitted = new ConnectionBindingState();
  const success = await logged(async () => {
    await autoRegister({
      state: admitted, conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => new FakeListener(),
    });
  });
  assert.ok(has(success, "success",
    "Server attached: agent=fixture-agent server=connexon release=not reported client=unknown (bindingId=456)"));
  await resetBindingState(admitted);
});
