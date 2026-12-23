// A server process for the bootstrap tests. Its parent holds the opposite ends of its stdin and
// stdout pipes, so the parent is its verified stdio client. It runs bootstrapParentHost against a
// scripted database and prints one JSON line: the outcome, the attempt count, the elapsed time and
// the log records.
import { bootstrapParentHost } from "../dist/adoption.js";
import { ScriptedDb, captureLogs, recordedRowFor, result } from "./helpers.mjs";

const scenario = process.argv[2];
const logs = captureLogs();
const clientRow = (overrides = {}) => result([recordedRowFor(process.ppid, overrides)]);
const attachRules = [
  ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
  ["INSERT INTO agent_mcp_processes", [result([], 1)]],
];

// Each scenario scripts what `SELECT b.*` (the binding lookup for the stdio client's chain) answers.
const RULES = {
  // The client's binding is recorded before the server starts.
  recorded_client: () => [["SELECT b.*", [clientRow()]], ...attachRules],
  // The launcher commits the client's binding after the server's second attempt.
  binding_commits_late: () => [["SELECT b.*", [result([]), result([]), clientRow()]], ...attachRules],
  // No binding is ever recorded.
  never_recorded: () => [],
  // The binding exists and its reservation is not live.
  reservation_not_live: () => [["SELECT b.*", [clientRow({ state: "stale" })]]],
};

const db = new ScriptedDb((RULES[scenario] ?? RULES.never_recorded)());
let attempts = 0;
const atomicWrite = async (work) => {
  attempts += 1;
  return work(db);
};

const started = performance.now();
const outcome = {};
try {
  if (scenario.startsWith("broker_")) {
    const { inspectProcess } = await import("../../tsprocess/dist/index.js");
    const { runRecordedService, ConnectionBindingState, verifyProcessBinding, resetBindingState } = await import("../dist/index.js");
    const { admissionRules, FakeListener } = await import("./helpers.mjs");
    const host = inspectProcess(process.ppid).ppid;
    const row = recordedRowFor(host, scenario === "broker_stale" ? { state: "closed" } : {});
    const records = new ScriptedDb(admissionRules(row, { bindingOpen: scenario !== "broker_closed" }));
    const listener = new FakeListener({ queryError: scenario === "broker_listener" ? new Error("listen") : null });
    const state = new ConnectionBindingState();
    outcome.status = await runRecordedService("codex", {
      serviceName: "axon", source: "bootstrap-child.mjs", atomicWrite: async (work) => work(records),
      admission: { state, connectFn: async () => listener },
      serve: async () => {
        outcome.served = true;
        verifyProcessBinding(state);
        outcome.identity = { agent_id: state.seatId, binding_id: state.bindingId };
        listener.notify(String(state.bindingId));
        try {
          verifyProcessBinding(state);
        } catch (error) {
          outcome.revoked = error.message.includes("revoked");
        }
        await resetBindingState(state);
      },
    });
    outcome.host = host;
    outcome.queries = listener.queries;
    outcome.attachments = records.calls.filter(({ text }) => text.includes("INSERT INTO agent_mcp_processes")).length;
    outcome.resolutions = records.calls.filter(({ text }) => text.includes("SELECT b.*")).map(({ values }) => values[0]);
  } else {
    const identity = await bootstrapParentHost("", "claude", { atomicWrite, parentTransport: false, serviceName: "axon" });
    outcome.identity = { agent_id: identity.agent_id, binding_id: identity.binding_id };
  }
} catch (error) {
  outcome.error = { type: error.constructor.name, message: error.message };
}
outcome.attempts = attempts;
outcome.elapsedSeconds = (performance.now() - started) / 1000;
outcome.clientPid = process.ppid;
outcome.lookups = db.calls.filter((call) => call.text.includes("SELECT b.*")).map((call) => call.values[0]);
outcome.logs = logs;
console.log(JSON.stringify(outcome));
