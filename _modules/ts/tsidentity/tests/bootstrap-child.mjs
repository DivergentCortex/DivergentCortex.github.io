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
  const identity = await bootstrapParentHost("", "claude", { atomicWrite, parentTransport: false, serviceName: "axon" });
  outcome.identity = { agent_id: identity.agent_id, binding_id: identity.binding_id };
} catch (error) {
  outcome.error = { type: error.constructor.name, message: error.message };
}
outcome.attempts = attempts;
outcome.elapsedSeconds = (performance.now() - started) / 1000;
outcome.clientPid = process.ppid;
outcome.lookups = db.calls.filter((call) => call.text.includes("SELECT b.*")).map((call) => call.values[0]);
outcome.logs = logs;
console.log(JSON.stringify(outcome));
