// What a refused or confirmed admission writes to ident.binding, held to py/pyidentity
// connection.py: the refusal line names the failed process evidence check by its fixed wording
// and never carries driver text, and a confirmed listener is followed by the wait-finished line.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ProcessInspectionError } from "../../tsprocess/dist/index.js";
import { ConnectionBindingState, autoRegister, refusalDetail, resetBindingState } from "../dist/connection.js";
import { BindingRefused } from "../dist/errors.js";
import { FakeListener, SECRET, SECRET_PASSWORD, ScriptedDb, admissionRules, captureLogs, recordedRow } from "./helpers.mjs";

const logs = captureLogs();

test("refusalDetail names a fixed reason or a process evidence check, and any other error by class", () => {
  assert.equal(refusalDetail(new BindingRefused("no_launcher_recorded_identity")), "reason='no_launcher_recorded_identity'");
  assert.equal(refusalDetail(new Error("binding_closed_before_listener_confirmed")), "reason='binding_closed_before_listener_confirmed'");
  assert.equal(
    refusalDetail(new ProcessInspectionError("Stdio transport has no verified local peer.")),
    "reason='Stdio transport has no verified local peer.'",
  );
  class OperationalError extends Error {}
  assert.equal(refusalDetail(new OperationalError(SECRET)), "error_type='OperationalError'");
});

test("a refused admission records which process evidence check failed, with no driver text", async () => {
  const state = new ConnectionBindingState();
  const before = logs.length;
  const seat = await autoRegister({
    serviceName: "axon", parentTransport: false, state, clientName: "claude-code",
    conn: new ScriptedDb([["SET LOCAL", [new ProcessInspectionError("Stdio transport has no verified local peer.")]]]),
  });
  assert.equal(seat, null);
  const records = logs.slice(before);
  const refusal = records.find((record) => record.message.startsWith("Server refused:") && record.message.includes("operation=adopt_recorded_host"));
  assert.equal(refusal.level, "error");
  assert.ok(
    refusal.message.includes("errorType='ProcessInspectionError', reason='Stdio transport has no verified local peer.', "),
    refusal.message,
  );
  assert.ok(refusal.message.includes("operation=adopt_recorded_host"));
  assert.ok(refusal.message.includes("source=connection.ts:autoRegister"));

  class OperationalError extends Error {}
  const driver = new ConnectionBindingState();
  const driverRecords = await (async () => {
    const mark = logs.length;
    await autoRegister({
      serviceName: "axon", parentTransport: false, state: driver,
      conn: new ScriptedDb([["SET LOCAL", [new OperationalError(`connection refused: ${SECRET}`)]]]),
    });
    return logs.slice(mark);
  })();
  const failure = driverRecords.find((record) => record.message.startsWith("Server refused:") && record.message.includes("operation=adopt_recorded_host"));
  assert.ok(failure.message.includes("errorType='OperationalError', error_type='OperationalError'"));
  for (const record of [...records, ...driverRecords]) assert.ok(!record.message.includes(SECRET_PASSWORD));
});

test("a confirmed listener is followed by the wait-finished line, then the attachment", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  const before = logs.length;
  const seat = await autoRegister({
    serviceName: "axon", parentTransport: false, state, clientName: "claude-code", readyTimeout: 3,
    conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => listener,
  });
  try {
    assert.equal(seat, "fixture-agent");
    const messages = logs.slice(before).map((record) => record.message);
    const finished = messages.findIndex((message) => /^axon revocation listener wait finished \(agent_id=fixture-agent, bindingId=456, waited_ms=\d+, ready_timeout_ms=3000\)$/.test(message));
    const attached = messages.findLastIndex((message) => message.startsWith("Server attached: agent=fixture-agent server=axon"));
    const active = messages.findIndex((message) => message.startsWith("axon revocation listener active ("));
    assert.ok(active >= 0 && finished > active && attached > finished, JSON.stringify([active, finished, attached]));
    const level = logs.slice(before)[finished].level;
    assert.equal(level, "info");
  } finally {
    await resetBindingState(state);
  }
});
