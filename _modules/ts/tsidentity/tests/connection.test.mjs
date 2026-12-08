// Port of py/pyidentity/tests/test_connection.py. Admission runs the real resolver against real
// process evidence with a scripted Synapse database and a fake LISTEN connection.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BindingRefused } from "../dist/errors.js";
import {
  ConnectionBindingState,
  autoRegister,
  canonicalize,
  getProcessSeatId,
  listenForBindingRevocation,
  refusalDetail,
  resetBindingState,
  verifyProcessBinding,
} from "../dist/connection.js";
import { ListenerTask } from "../dist/signal.js";
import { FakeListener, SECRET, ScriptedDb, admissionRules, captureLogs, recordedRow, result, until } from "./helpers.mjs";

const logs = captureLogs();
const liveTask = () => new ListenerTask(new Promise(() => undefined));

function healthyState() {
  return new ConnectionBindingState({
    seatId: "myelindrite-fixture-claude",
    bindingId: 456,
    boundOsPid: process.pid,
    listenerThread: liveTask(),
  });
}

class OperationalError extends Error {}

test("canonicalize collapses separators, casefolds and strips edge hyphens", () => {
  assert.equal(canonicalize("A::B"), "a-b");
  assert.equal(canonicalize("---test__agent...name---"), "test-agent-name");
  assert.equal(canonicalize("Agent_123"), "agent-123");
  assert.equal(canonicalize("   mixedCASE-with_underscores   "), "mixedcase-with-underscores");
  assert.equal(canonicalize(""), "");
  assert.equal(canonicalize("seat-fixture"), "seat-fixture");
});

test("refusalDetail names a fixed reason or only the exception class", () => {
  assert.equal(refusalDetail(new BindingRefused("no_recorded_process_binding")), "reason='no_recorded_process_binding'");
  assert.equal(refusalDetail(new Error("caller_process_seat_mismatch")), "reason='caller_process_seat_mismatch'");
  const detail = refusalDetail(new OperationalError(`fatal: password=SUPER_SECRET_12345 ${SECRET}`));
  assert.equal(detail, "error_type='OperationalError'");
});

test("verifyProcessBinding passes on a healthy connection", () => {
  verifyProcessBinding(healthyState());
});

test("verifyProcessBinding refuses a revoked, unseated, foreign-pid, dead-listener or listener-less state", () => {
  const refusal = (state) => assert.throws(() => verifyProcessBinding(state), /revoked or its revocation listener/);
  const revoked = healthyState();
  revoked.revoked = true;
  refusal(revoked);
  const unseated = healthyState();
  unseated.seatId = null;
  refusal(unseated);
  const foreign = healthyState();
  foreign.boundOsPid = process.pid + 1;
  refusal(foreign);
  const dead = healthyState();
  dead.listenerThread = { isAlive: () => false, done: Promise.resolve() };
  refusal(dead);
  const none = healthyState();
  none.listenerThread = null;
  refusal(none);
});

test("verifyProcessBinding refusal text is character-for-character the pyidentity message", () => {
  const state = healthyState();
  state.revoked = true;
  assert.throws(() => verifyProcessBinding(state, { serviceName: "Connexon" }), {
    message:
      "Connexon tool call refused because this connection's process binding "
      + "was revoked or its revocation listener is not active; reconnect Connexon "
      + "to establish a fresh binding.",
  });
});

test("listener marks revoked on a matching notification and signals ready", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  const task = listenForBindingRevocation(456, state, { connectFn: async () => listener });
  assert.ok(await state.listenerReady.wait(2000));
  listener.notify("456");
  await task;
  assert.equal(state.revoked, true);
  assert.equal(listener.ended, true);
});

test("listener ignores a non-matching notification and calls onRevoked on the matching one", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  let revokedCalls = 0;
  const task = listenForBindingRevocation(456, state, {
    connectFn: async () => listener,
    onRevoked: () => {
      revokedCalls += 1;
    },
  });
  assert.ok(await state.listenerReady.wait(2000));
  listener.notify("999");
  assert.equal(state.revoked, false);
  listener.notify("456");
  await task;
  assert.equal(state.revoked, true);
  assert.equal(revokedCalls, 1);
});

test("two matching notifications in one batch revoke once, as the notifies() loop returns on the first", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  let revokedCalls = 0;
  const before = logs.length;
  const task = listenForBindingRevocation(456, state, {
    connectFn: async () => listener,
    onRevoked: () => {
      revokedCalls += 1;
    },
  });
  assert.ok(await state.listenerReady.wait(2000));
  listener.notify("456");
  listener.notify("456");
  listener.notify("456");
  await task;
  assert.equal(state.revoked, true);
  assert.equal(revokedCalls, 1);
  const revocations = logs.slice(before).filter((record) => record.message.includes("binding revoked by notification"));
  assert.equal(revocations.length, 1);
});

test("listener fails closed when connect fails or no connect function is given", async () => {
  const failing = new ConnectionBindingState();
  await listenForBindingRevocation(456, failing, { connectFn: async () => { throw new Error("db unavailable"); } });
  assert.equal(failing.revoked, true);
  assert.ok(failing.listenerReady.isSet());
  const missing = new ConnectionBindingState();
  await listenForBindingRevocation(456, missing, { connectFn: null });
  assert.equal(missing.revoked, true);
  assert.equal(missing.lastRefusal.message, "no_connect_fn_provided");
  assert.ok(missing.listenerReady.isSet());
});

test("listener fails closed when the connection reports an error or ends", async () => {
  const errored = new ConnectionBindingState();
  const first = new FakeListener();
  const task = listenForBindingRevocation(456, errored, { connectFn: async () => first });
  assert.ok(await errored.listenerReady.wait(2000));
  const driverError = new OperationalError("connection lost");
  first.emit("error", driverError);
  await task;
  assert.equal(errored.revoked, true);
  assert.equal(errored.lastRefusal, driverError);
  const ended = new ConnectionBindingState();
  const second = new FakeListener();
  const endedTask = listenForBindingRevocation(456, ended, { connectFn: async () => second });
  assert.ok(await ended.listenerReady.wait(2000));
  second.emit("end");
  await endedTask;
  assert.equal(ended.revoked, true);
  assert.equal(ended.lastRefusal.message, "revocation_listener_connection_ended");
});

test("autoRegister binds when the listener confirms and the binding is open", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  const db = new ScriptedDb(admissionRules(recordedRow()));
  const seat = await autoRegister({ state, conn: db, connectFn: async () => listener, readyTimeout: 2 });
  assert.equal(seat, "fixture-agent");
  assert.equal(state.seatId, "fixture-agent");
  assert.equal(state.bindingId, 456);
  assert.equal(typeof state.bindingId, "number");
  assert.equal(state.reservationId, 789);
  assert.equal(state.launchToken, "lease-token");
  assert.equal(state.projectPath, "/repo");
  assert.equal(state.boundOsPid, process.pid);
  assert.equal(state.lastRefusal, null);
  assert.deepEqual(listener.queries, ["LISTEN process_binding_events"]);
  verifyProcessBinding(state);
  await resetBindingState(state);
  assert.equal(listener.ended, true);
});

test("autoRegister calls onBound with the seat", async () => {
  const state = new ConnectionBindingState();
  const bound = [];
  await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => new FakeListener(),
    readyTimeout: 2, onBound: (id) => bound.push(id),
  });
  assert.deepEqual(bound, ["fixture-agent"]);
  await resetBindingState(state);
});

test("autoRegister refuses when the listener never confirms LISTEN, and the listener ends", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener({ hangQuery: true });
  const seat = await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => listener, readyTimeout: 0.05,
  });
  assert.equal(seat, null);
  assert.equal(state.seatId, null);
  assert.equal(state.boundOsPid, null);
  assert.equal(state.lastRefusal.message, "revocation_listener_not_confirmed");
  assert.equal(state.listenerThread.isAlive(), false);
  assert.equal(listener.ended, true);
});

test("autoRegister refuses when the binding closed in the resolve-to-listener window", async () => {
  const state = new ConnectionBindingState();
  const listener = new FakeListener();
  const seat = await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow(), { bindingOpen: false })),
    connectFn: async () => listener, readyTimeout: 2,
  });
  assert.equal(seat, null);
  assert.equal(state.seatId, null);
  assert.equal(state.lastRefusal.message, "binding_closed_before_listener_confirmed");
  assert.equal(state.listenerThread.isAlive(), false);
  assert.equal(listener.ended, true);
});

test("autoRegister refuses a caller seat that differs from the recorded agent", async () => {
  const state = new ConnectionBindingState();
  const seat = await autoRegister({
    seat: "different-agent", state, conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => new FakeListener(),
  });
  assert.equal(seat, null);
  assert.equal(state.seatId, null);
  assert.equal(state.lastRefusal.message, "caller_process_seat_mismatch");
});

test("autoRegister accepts a caller seat that canonicalizes to the recorded agent", async () => {
  const state = new ConnectionBindingState();
  const seat = await autoRegister({
    seat: "FIXTURE_Agent", state, conn: new ScriptedDb(admissionRules(recordedRow())),
    connectFn: async () => new FakeListener(), readyTimeout: 2,
  });
  assert.equal(seat, "fixture-agent");
  await resetBindingState(state);
});

test("autoRegister records the resolver refusal object and never logs a driver secret", async () => {
  const state = new ConnectionBindingState();
  const before = logs.length;
  const noBinding = await autoRegister({ state, conn: new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([])]]]) });
  assert.equal(noBinding, null);
  assert.ok(state.lastRefusal instanceof BindingRefused);
  assert.equal(state.lastRefusal.message, "no_recorded_process_binding");

  const secretFailure = new OperationalError(`connection refused: ${SECRET}`);
  const second = new ConnectionBindingState();
  const seat = await autoRegister({ state: second, conn: new ScriptedDb([["SET LOCAL", [secretFailure]]]) });
  assert.equal(seat, null);
  assert.equal(second.lastRefusal, secretFailure);
  const messages = logs.slice(before).map((record) => record.message);
  assert.ok(messages.length > 0);
  for (const message of messages) {
    assert.ok(!message.includes("VERY_SECRET_TOKEN_98765"));
    assert.ok(!message.includes(SECRET));
  }
  assert.ok(messages.some((message) => message.includes("errorType='OperationalError'")));
});

test("getProcessSeatId returns the cached seat or registers", async () => {
  assert.equal(await getProcessSeatId(new ConnectionBindingState({ seatId: "cached-agent" })), "cached-agent");
  const state = new ConnectionBindingState();
  const seat = await getProcessSeatId(state, {
    conn: new ScriptedDb(admissionRules(recordedRow())), connectFn: async () => new FakeListener(),
  });
  assert.equal(seat, "fixture-agent");
  await resetBindingState(state);
});

test("resetBindingState clears every field and stops the listener", async () => {
  const state = new ConnectionBindingState({
    seatId: "agent", bindingId: 1, reservationId: 99, launchToken: "tok", projectPath: "/p", boundOsPid: 10,
    revoked: true, lastRefusal: new Error("transient refusal"),
  });
  await resetBindingState(state);
  assert.equal(state.seatId, null);
  assert.equal(state.bindingId, null);
  assert.equal(state.reservationId, null);
  assert.equal(state.launchToken, null);
  assert.equal(state.projectPath, null);
  assert.equal(state.boundOsPid, null);
  assert.equal(state.revoked, false);
  assert.equal(state.lastRefusal, null);
  assert.equal(state.listenerThread, null);
  assert.equal(state.listenerStop.isSet(), false);
});

test("a retry after a resolver refusal adopts with a live listener", async () => {
  const state = new ConnectionBindingState();
  assert.equal(await autoRegister({ state, conn: new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([])]]]) }), null);
  assert.ok(state.lastRefusal instanceof BindingRefused);
  const listener = new FakeListener();
  const seat = await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow({ agent_id: "retry-agent", binding_id: "999" }))),
    connectFn: async () => listener, readyTimeout: 2,
  });
  assert.equal(seat, "retry-agent");
  assert.equal(state.bindingId, 999);
  assert.equal(state.lastRefusal, null);
  assert.deepEqual(listener.queries, ["LISTEN process_binding_events"]);
  assert.ok(await until(() => state.listenerThread.isAlive()));
  verifyProcessBinding(state);
  await resetBindingState(state);
});
