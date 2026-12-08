// serveRecordedHost, runRecordedService and refusalReport. This process's own pid is the recorded
// host, so adoption takes the parent-chain path against a scripted database.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectParentChain, ProcessInspectionError, ProcessNotRunning } from "../../tsprocess/dist/index.js";
import { BackendUnavailable } from "../../tssecrets/dist/index.js";
import { BindingRefused } from "../dist/errors.js";
import { SeatAlreadyLive } from "../dist/seat-guard.js";
import { refusalReport, runRecordedService, serveRecordedHost } from "../dist/service-bootstrap.js";
import { SECRET, SECRET_PASSWORD, ScriptedDb, admissionRules, captureLogs, recordedRow, result } from "./helpers.mjs";

const logs = captureLogs();
const through = (db) => async (work) => work(db);
const recorded = () => through(new ScriptedDb(admissionRules(recordedRow())));
const notLive = () => through(new ScriptedDb([
  ["SELECT pid FROM agent_process_bindings", [result([{ pid: process.pid }])]],
  ["SELECT b.*", [result([recordedRow({ state: "stale" })])]],
]));

/** The parent_chain text refusalReport gives on this machine: the real ancestry, or why it is unavailable. */
function expectedChain() {
  try {
    return inspectParentChain().map((ancestor) => String(ancestor.pid)).join(" -> ");
  } catch (error) {
    return `unavailable (${error.constructor.name})`;
  }
}

/** Run `work` with process.stderr.write captured; returns [value, written text]. */
async function withStderr(work) {
  const original = process.stderr.write;
  let written = "";
  process.stderr.write = (chunk) => {
    written += chunk;
    return true;
  };
  try {
    return [await work(), written];
  } finally {
    process.stderr.write = original;
  }
}

test("serveRecordedHost adopts before serving and resolves the binding id", async () => {
  const events = [];
  const db = new ScriptedDb(admissionRules(recordedRow()));
  const before = logs.length;
  const bindingId = await serveRecordedHost("", "claude", {
    atomicWrite: through(db),
    serviceName: "axon",
    parentTransport: false,
    serve: async () => {
      events.push(`serve after ${db.calls.filter((call) => call.text.includes("INSERT INTO agent_mcp_processes")).length} attachment`);
    },
  });
  assert.equal(bindingId, 456);
  assert.deepEqual(events, ["serve after 1 attachment"]);
  const messages = logs.slice(before).map((record) => record.message);
  const named = "(agent_id=fixture-agent, server=axon, client=claude, binding_id=456)";
  const verified = messages.indexOf(`Server identity verified, serving now ${named}`);
  const stopped = messages.indexOf(`Server stopped serving ${named}`);
  assert.ok(verified >= 0 && stopped > verified);
});

test("serveRecordedHost removes the scrubbed variables before adoption", async () => {
  process.env.SYNAPSE_AGENT_ID = "claimed-agent";
  process.env.SYNAPSE_ROLE = "claimed-role";
  let seenInTransaction;
  const db = new ScriptedDb(admissionRules(recordedRow()));
  await serveRecordedHost("", "claude", {
    atomicWrite: async (work) => {
      seenInTransaction = process.env.SYNAPSE_AGENT_ID;
      return work(db);
    },
    scrubEnvironment: ["SYNAPSE_AGENT_ID", "SYNAPSE_ROLE"],
    serve: () => undefined,
  });
  assert.equal(seenInTransaction, undefined);
  assert.equal(process.env.SYNAPSE_ROLE, undefined);
});

test("serveRecordedHost propagates a refusal and never serves", async () => {
  let served = false;
  await assert.rejects(
    serveRecordedHost("", "claude", { atomicWrite: notLive(), serve: () => { served = true; } }),
    new BindingRefused("reservation_generation_refused"),
  );
  assert.equal(served, false);
});

test("serveRecordedHost logs the stop and propagates when serve throws", async () => {
  const before = logs.length;
  const failure = new Error("server failed");
  await assert.rejects(
    serveRecordedHost("", "claude", { atomicWrite: recorded(), serviceName: "axon", serve: () => { throw failure; } }),
    failure,
  );
  assert.ok(logs.slice(before).some((record) => record.message.startsWith("Server stopped serving (agent_id=fixture-agent,")));
});

test("runRecordedService resolves 0 after serve returns", async () => {
  let served = 0;
  const db = new ScriptedDb(admissionRules(recordedRow()));
  const status = await runRecordedService("claude", {
    serviceName: "axon", source: "axon/server.ts:main", atomicWrite: through(db), serve: () => { served += 1; },
  });
  assert.equal(status, 0);
  assert.equal(served, 1);
  assert.equal(db.calls.find((call) => call.text.includes("INSERT INTO agent_mcp_processes")).values.at(-1), "axon");
});

test("runRecordedService resolves 1 on a refused identity, reports it and never serves", async () => {
  let served = false;
  const before = logs.length;
  const [status, stderr] = await withStderr(() => runRecordedService("claude", {
    serviceName: "axon", source: "axon/server.ts:main", atomicWrite: notLive(), serve: () => { served = true; },
  }));
  assert.equal(status, 1);
  assert.equal(served, false);
  const detail = " operation=bootstrap; project=n/a; provider=claude; category=identity; "
    + `reason=reservation_generation_refused; pid=${process.pid}; `
    + `parent_chain=${process.pid} -> ${expectedChain()}; `
    + "expected=launcher_recorded_identity_bound_to_this_host_pid; actual_binding=none_resolved; "
    + "source=axon/server.ts:main.";
  const words = "the seat's reservation is not live or was replaced by a newer generation";
  assert.equal(stderr, `Server refused: ${words} (BindingRefused).${detail}\n`);
  const refusal = logs.slice(before).find((record) => record.message.startsWith("Server refused: the seat's reservation"));
  assert.equal(refusal.level, "error");
  assert.equal(refusal.message, `Server refused: ${words} (server=axon, client=claude, error_type=BindingRefused).${detail}`);
});

test("runRecordedService resolves 1 on an invalid provider", async () => {
  const [status, stderr] = await withStderr(() => runRecordedService("cursor", {
    serviceName: "axon", source: "axon/server.ts:main", atomicWrite: recorded(), serve: () => undefined,
  }));
  assert.equal(status, 1);
  assert.ok(stderr.includes("category=identity; reason=invalid_provider;"));
});

test("runRecordedService reports a database failure by class and never prints its message", async () => {
  class OperationalError extends Error {}
  const db = new ScriptedDb([["SET LOCAL", [new OperationalError(`connection refused: ${SECRET}`)]]]);
  const before = logs.length;
  const [status, stderr] = await withStderr(() => runRecordedService("claude", {
    serviceName: "axon", source: "axon/server.ts:main", atomicWrite: through(db), serve: () => undefined,
  }));
  assert.equal(status, 1);
  assert.ok(stderr.startsWith("Server refused: an unexpected OperationalError stopped the identity check (OperationalError)."));
  assert.ok(stderr.includes("category=unclassified; reason=OperationalError;"));
  assert.ok(!stderr.includes(SECRET_PASSWORD));
  for (const record of logs.slice(before)) assert.ok(!record.message.includes(SECRET_PASSWORD));
});

test("runRecordedService lets the server's own failure propagate unchanged", async () => {
  const failure = new Error("server failed");
  const [, stderr] = await withStderr(() => assert.rejects(
    runRecordedService("claude", {
      serviceName: "axon", source: "axon/server.ts:main", atomicWrite: recorded(), serve: async () => { throw failure; },
    }),
    failure,
  ));
  assert.equal(stderr, "");
});

test("refusalReport names the category from the error class and the reason only for fixed wording", () => {
  const options = { operation: "bootstrap", source: "entry.ts:main" };
  const category = (error) => /category=(\w+); reason=([^;]*);/.exec(refusalReport(error, options)[1]).slice(1);
  assert.deepEqual(category(new BindingRefused("no_launcher_recorded_identity")), ["identity", "no_launcher_recorded_identity"]);
  assert.deepEqual(category(new ProcessNotRunning("Process has exited.")), ["identity", "Process has exited."]);
  assert.deepEqual(
    category(new ProcessInspectionError("Stdio transport has no verified local peer.")),
    ["transport", "Stdio transport has no verified local peer."],
  );
  const seat = "Launch refused: seat=axon project=/repo existing_instance=axon-1 caller=launcher reason=fresh_presence.";
  assert.deepEqual(category(new SeatAlreadyLive(seat.replaceAll(";", ","))), ["identity", seat.replaceAll(";", ",")]);
  class TimeoutError extends Error {}
  assert.deepEqual(category(new TimeoutError(SECRET)), ["timeout", "TimeoutError"]);
  assert.deepEqual(category(new RangeError(SECRET)), ["unclassified", "RangeError"]);
  assert.equal(refusalReport(new RangeError(SECRET), options)[0], "RangeError");
});

test("refusalReport names this process and its real parent chain, or why the chain is unavailable", () => {
  const [, detail] = refusalReport(new BindingRefused("process_changed"), { operation: "attach", source: "entry.ts:main" });
  assert.ok(detail.includes(`; pid=${process.pid}; parent_chain=${process.pid} -> ${expectedChain()}; `), detail);
});

test("refusalReport classes an unavailable credential store and adds the Secret Service hint with no driver text", () => {
  const options = { operation: "bootstrap", source: "entry.ts:main" };
  const stored = process.env.DBUS_SESSION_BUS_ADDRESS;
  try {
    const error = new BackendUnavailable(`Attempted to read. ${SECRET}`);
    error.cause = new RangeError(SECRET);
    process.env.DBUS_SESSION_BUS_ADDRESS = "unix:path=/run/user/1000/bus";
    const [kind, detail] = refusalReport(error, options);
    assert.equal(kind, "BackendUnavailable");
    assert.ok(detail.includes("category=unavailable_dependency; reason=BackendUnavailable;"));
    assert.ok(detail.endsWith(
      " Secret Service unavailable; session_bus_configured=True; cause_type=RangeError. "
      + "Ensure this MCP runtime can reach the logged-in user's D-Bus Secret Service.",
    ));
    assert.ok(!detail.includes(SECRET_PASSWORD) && !detail.includes("/run/user/1000/bus"));
    delete process.env.DBUS_SESSION_BUS_ADDRESS;
    assert.ok(refusalReport(new BackendUnavailable("x"), options)[1].includes("session_bus_configured=False; cause_type=none."));
  } finally {
    if (stored === undefined) delete process.env.DBUS_SESSION_BUS_ADDRESS;
    else process.env.DBUS_SESSION_BUS_ADDRESS = stored;
  }
});

test("refusalReport names the project, provider and resolved binding when given", () => {
  const [kind, detail] = refusalReport(new BindingRefused("process_changed"), {
    operation: "attach", source: "entry.ts:main", project: "/repo", provider: "codex", bindingId: 12,
  });
  assert.equal(kind, "BindingRefused");
  assert.ok(detail.startsWith(" operation=attach; project=/repo; provider=codex; category=identity; reason=process_changed;"));
  assert.ok(detail.endsWith("actual_binding=12; source=entry.ts:main."));
});

test("the package index exports the admission surface, the startup surface and the lifecycle surface", async () => {
  const index = await import("../dist/index.js");
  const admission = [
    "ConnectionBindingState", "autoRegister", "canonicalize", "getBindingState", "getProcessSeatId",
    "resetBindingState", "verifyProcessBinding", "BindingRefused", "bindingIsOpen",
    "closeOpenBindingForReservation", "detachCurrentProcess", "resolveCurrentProcess",
  ];
  const startup = [
    "IDENTITY_CLAIM_VARIABLES", "IDENTITY_LOG_TARGETS", "IdentityNotInitialized", "bootstrapParentHost",
    "closeIdentity", "configuredAtomicWrite", "configuredConnectFn", "identityDatabase", "initIdentity",
    "openIdentityLogs", "refusalReport", "runRecordedService", "serveRecordedHost",
  ];
  const lifecycle = [
    "ActivationRefused", "SeatAlreadyLive", "announcePresence", "bindManagedHostOnConnection",
    "closeBindingIfHostDead", "getAgentInstanceReservation", "lockGeneration", "markAgentOffline",
    "recordDeparture", "releaseAgentInstance",
  ];
  assert.deepEqual(Object.keys(index).sort(), [...admission, ...startup, ...lifecycle].sort());
});
