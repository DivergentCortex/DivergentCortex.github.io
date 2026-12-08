// Counterpart of py/pyidentity/tests/test_listener_lifecycle.py: listener cleanup logging,
// the generation guard and the thread boundary.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ConnectionBindingState,
  autoRegister,
  listenForBindingRevocation,
  resetBindingState,
  stopListener,
} from "../dist/connection.js";
import { ListenerTask } from "../dist/signal.js";
import { FakeListener, SECRET, ScriptedDb, admissionRules, captureLogs, recordedRow, result, wait } from "./helpers.mjs";

const logs = captureLogs();

class OperationalError extends Error {}

function logged(since) {
  return logs.slice(since);
}

test("stopListener logs a Warning when close fails, by class and binding_id, and does not throw", async () => {
  const since = logs.length;
  const state = new ConnectionBindingState();
  state.listenerConn = { end: async () => { throw new OperationalError(`connection lost: ${SECRET}`); } };
  await stopListener(state, { bindingId: 77 });
  const records = logged(since);
  assert.ok(records.some((r) => r.level === "warning" && r.message.includes("connection close failed")
    && r.message.includes("binding_id=77") && r.message.includes("error_type='OperationalError'")));
  assert.ok(records.every((r) => !r.message.includes("VERY_SECRET_TOKEN_98765")));
  assert.equal(state.listenerConn, null);
  assert.equal(state.listenerStop.isSet(), true);
});

test("stopListener logs a close failure of any type instead of throwing", async () => {
  const since = logs.length;
  const state = new ConnectionBindingState();
  state.listenerConn = { end: () => { throw new TypeError("driver object half torn down"); } };
  await stopListener(state, { bindingId: 78 });
  assert.ok(logged(since).some((r) => r.level === "warning" && r.message.includes("error_type='TypeError'")));
});

test("stopListener logs a Warning when the listener outlives the join", async () => {
  const since = logs.length;
  const state = new ConnectionBindingState();
  state.listenerThread = new ListenerTask(new Promise(() => undefined));
  await stopListener(state, { bindingId: 5 });
  const records = logged(since);
  assert.ok(records.some((r) => r.level === "warning" && r.message.includes("still alive after join") && r.message.includes("binding_id=5")));
  assert.ok(!records.some((r) => r.message.includes("listener stopped")));
});

test("stopListener logs the Verbose intent and outcome when the listener exited", async () => {
  const since = logs.length;
  const state = new ConnectionBindingState();
  state.listenerThread = new ListenerTask(state.listenerStop.wait(2000).then(() => undefined));
  await stopListener(state, { bindingId: 6 });
  const records = logged(since);
  assert.equal(state.listenerThread.isAlive(), false);
  assert.ok(records.some((r) => r.level === "verbose" && r.message.includes("stop requested") && r.message.includes("binding_id=6")));
  assert.ok(records.some((r) => r.level === "verbose" && r.message.includes("listener stopped") && r.message.includes("binding_id=6")));
  assert.ok(!records.some((r) => r.level === "warning"));
});

test("a stale listener's late failure does not touch the adopted state", async () => {
  const state = new ConnectionBindingState({ generation: 1 });
  let release;
  const released = new Promise((resolve) => { release = resolve; });
  let started;
  const startedPromise = new Promise((resolve) => { started = resolve; });
  const task = listenForBindingRevocation(123, state, {
    generation: 1,
    connectFn: async () => {
      started();
      await released;
      throw new Error("late failure from attempt 1");
    },
  });
  await startedPromise;
  // Attempt 2 starts and adopts the seat while attempt 1 is still inside connectFn.
  state.generation = 2;
  state.seatId = "adopted-agent";
  state.bindingId = 124;
  release();
  await task;
  assert.equal(state.revoked, false);
  assert.equal(state.lastRefusal, null);
  assert.equal(state.seatId, "adopted-agent");
  assert.equal(state.listenerReady.isSet(), false);
});

test("a stale listener's matching notification does not revoke the adopted state", async () => {
  const state = new ConnectionBindingState({ generation: 1 });
  const listener = new FakeListener();
  const task = listenForBindingRevocation(123, state, { generation: 1, connectFn: async () => listener });
  assert.ok(await state.listenerReady.wait(2000));
  state.generation = 2;
  state.seatId = "adopted-agent";
  listener.notify("123");
  await task;
  assert.equal(state.revoked, false);
  assert.equal(state.seatId, "adopted-agent");
  assert.equal(listener.ended, true);
});

test("a stale listener that connects late never publishes its connection or readiness", async () => {
  const state = new ConnectionBindingState({ generation: 1 });
  let release;
  const released = new Promise((resolve) => { release = resolve; });
  const listener = new FakeListener();
  const task = listenForBindingRevocation(123, state, {
    generation: 1,
    connectFn: async () => {
      await released;
      return listener;
    },
  });
  await wait(10);
  state.generation = 2;
  release();
  await task;
  assert.equal(state.listenerConn, null);
  assert.equal(state.listenerReady.isSet(), false);
  assert.equal(listener.ended, true);
});

test("autoRegister and resetBindingState advance the generation", async () => {
  const state = new ConnectionBindingState();
  const refuse = () => new ScriptedDb([["SELECT pid FROM agent_process_bindings", [result([])]]]);
  assert.equal(await autoRegister({ state, conn: refuse() }), null);
  assert.equal(state.generation, 1);
  assert.equal(await autoRegister({ state, conn: refuse() }), null);
  assert.equal(state.generation, 2);
  await resetBindingState(state);
  assert.equal(state.generation, 3);
});

test("autoRegister refuses when connectFn throws outside the driver, OS and runtime errors", async () => {
  const since = logs.length;
  const state = new ConnectionBindingState();
  const hostError = new RangeError("dsn lookup out of range");
  const seat = await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow())), readyTimeout: 2,
    connectFn: async () => { throw hostError; },
  });
  assert.equal(seat, null);
  assert.equal(state.seatId, null);
  assert.equal(state.lastRefusal, hostError);
  assert.ok(logged(since).some((r) => r.level === "error" && r.message.includes("listener failed") && r.message.includes("error_type='RangeError'")));
});

test("autoRegister refuses when connectFn throws a programming error type", async () => {
  const state = new ConnectionBindingState();
  const hostError = new TypeError("connectFn is not configured");
  const seat = await autoRegister({
    state, conn: new ScriptedDb(admissionRules(recordedRow())), readyTimeout: 2,
    connectFn: async () => { throw hostError; },
  });
  assert.equal(seat, null);
  assert.equal(state.seatId, null);
  assert.equal(state.lastRefusal, hostError);
});
