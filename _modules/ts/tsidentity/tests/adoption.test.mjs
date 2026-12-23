// bootstrapParentHost against real process evidence and a scripted database. The recorded-host
// cases run in this process, whose own pid is the recorded host. The stdio-client and retry cases
// run tests/bootstrap-child.mjs under a parent that owns the opposite ends of its stdio pipes.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  bootstrapParentHost,
  RETRY_INTERVAL_SECONDS,
  RETRY_WINDOW_SECONDS,
} from "../dist/adoption.js";
import { BindingRefused } from "../dist/errors.js";
import { closeIdentity, initIdentity } from "../dist/runtime.js";
import { SECRET, SECRET_PASSWORD, ScriptedDb, admissionRules, captureLogs, recordedRow, result } from "./helpers.mjs";

const logs = captureLogs();
const CHILD = fileURLToPath(new URL("./bootstrap-child.mjs", import.meta.url));

// Node gives a child Unix sockets for "pipe" stdio; this parent gives it kernel pipes and keeps the
// opposite ends open until the child exits, as an MCP client does.
const PIPE_PARENT = `
import subprocess, sys
stdin = subprocess.DEVNULL if sys.argv[1] == "no_stdin_peer" else subprocess.PIPE
child = subprocess.Popen(sys.argv[2:], stdin=stdin, stdout=subprocess.PIPE)
out = child.stdout.read()
child.wait()
sys.stdout.buffer.write(out)
`;

test("one admission retains the host above the socket broker and enforces revocation", async () => {
  const outcome = await runServer("broker_live", "sockets");
  assert.equal(outcome.status, 0, JSON.stringify(outcome.error));
  assert.deepEqual(outcome.identity, { agent_id: "fixture-agent", binding_id: 456 });
  assert.equal(outcome.attachments, 1);
  assert.equal(outcome.resolutions.length, 1);
  assert.deepEqual(outcome.resolutions[0].slice(-2), [outcome.clientPid, outcome.host]);
  assert.deepEqual(outcome.queries, ["LISTEN process_binding_events"]);
  assert.equal(outcome.revoked, true);
});

test("a recorded host cannot admit a broken transport, stale generation, closed binding or failed listener", async () => {
  for (const scenario of ["broker_transport", "broker_stale", "broker_closed", "broker_listener"]) {
    const outcome = await runServer(scenario, scenario === "broker_transport" ? "no_stdin_peer" : "sockets");
    assert.equal(outcome.status, 1, scenario);
    assert.equal(outcome.served, undefined, scenario);
    assert.equal(outcome.attachments, ["broker_closed", "broker_listener"].includes(scenario) ? 1 : 0);
  }
});

function runServer(scenario, stdin = "piped") {
  return new Promise((resolve, reject) => {
    const parent = stdin === "sockets"
      ? spawn(process.execPath, [CHILD, scenario], { stdio: ["pipe", "pipe", "inherit"] })
      : spawn("python3", ["-c", PIPE_PARENT, stdin, process.execPath, CHILD, scenario], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    let out = "";
    parent.stdout.on("data", (chunk) => { out += chunk; });
    parent.once("error", reject);
    parent.once("close", () => {
      try {
        resolve(JSON.parse(out.trim().split("\n").at(-1)));
      } catch (error) {
        reject(new Error(`server process printed no outcome: ${JSON.stringify(out)}`, { cause: error }));
      }
    });
  });
}

const through = (db, counter = { entered: 0 }) => async (work) => {
  counter.entered += 1;
  return work(db);
};

test("bootstrapParentHost attaches to a recorded host in the parent chain", async () => {
  const db = new ScriptedDb(admissionRules(recordedRow({ model_provider: "anthropic/claude" })));
  const before = logs.length;
  const identity = await bootstrapParentHost("/ignored", undefined, { atomicWrite: through(db), serviceName: "axon" });
  assert.equal(identity.agent_id, "fixture-agent");
  assert.equal(identity.binding_id, 456);
  assert.equal(identity.lease_token, undefined);
  assert.equal(db.calls[0].text, "SET LOCAL lock_timeout = '10s'");
  const insert = db.calls.find((call) => call.text.includes("INSERT INTO agent_mcp_processes"));
  assert.equal(insert.values.at(-1), "axon");
  const messages = logs.slice(before).map((record) => record.message);
  assert.ok(messages.includes(`Server looking for its agent (server=axon, service_pid=${process.pid})`));
  assert.ok(messages.includes(
    `Server found its agent (agent_id=fixture-agent, server=axon, client=anthropic/claude, binding_id=456, service_pid=${process.pid})`,
  ));
});

test("bootstrapParentHost records the attachment under the default name bootstrap", async () => {
  const db = new ScriptedDb(admissionRules(recordedRow()));
  await bootstrapParentHost("", "codex", { atomicWrite: through(db) });
  assert.equal(db.calls.find((call) => call.text.includes("INSERT INTO agent_mcp_processes")).values.at(-1), "bootstrap");
});

test("bootstrapParentHost refuses a provider outside claude, codex, gemini and grok before any query", async () => {
  const counter = { entered: 0 };
  await assert.rejects(
    bootstrapParentHost("", "cursor", { atomicWrite: through(new ScriptedDb([]), counter) }),
    new BindingRefused("invalid_provider"),
  );
  assert.equal(counter.entered, 0);
});

test("bootstrapParentHost rejects a non-boolean parentTransport", async () => {
  await assert.rejects(
    bootstrapParentHost("", "claude", { atomicWrite: through(new ScriptedDb([])), parentTransport: "yes" }),
    TypeError,
  );
});

test("bootstrapParentHost requires an atomicWrite, passed or configured", async () => {
  closeIdentity();
  await assert.rejects(
    bootstrapParentHost("", "claude"),
    { message: "Host database connection or atomic_write context manager required" },
  );
  const counter = { entered: 0 };
  initIdentity({ atomicWrite: through(new ScriptedDb(admissionRules(recordedRow())), counter) });
  try {
    const identity = await bootstrapParentHost("", "claude", { serviceName: "axon" });
    assert.equal(identity.binding_id, 456);
    assert.equal(counter.entered, 1);
  } finally {
    closeIdentity();
  }
});

test("bootstrapParentHost does not retry a verification refusal", async () => {
  const counter = { entered: 0 };
  const db = new ScriptedDb([
    ["SELECT pid FROM agent_process_bindings", [result([{ pid: process.pid }])]],
    ["SELECT b.*", [result([recordedRow({ state: "stale" })])]],
  ]);
  const before = logs.length;
  await assert.rejects(
    bootstrapParentHost("", "claude", { atomicWrite: through(db, counter), serviceName: "axon" }),
    new BindingRefused("reservation_generation_refused"),
  );
  assert.equal(counter.entered, 1);
  const refusal = logs.slice(before).find((record) => record.message.startsWith("Server could not find its agent"));
  assert.equal(refusal.level, "warning");
  assert.equal(
    refusal.message,
    "Server could not find its agent: the seat's reservation is not live or was replaced by a newer generation "
    + `(server=axon, service_pid=${process.pid}, reason=reservation_generation_refused, `
    + "error_type=BindingRefused)",
  );
});

test("bootstrapParentHost does not retry a database failure and logs its class only", async () => {
  class OperationalError extends Error {}
  const counter = { entered: 0 };
  const db = new ScriptedDb([["SET LOCAL", [new OperationalError(`connection refused: ${SECRET}`)]]]);
  const before = logs.length;
  await assert.rejects(bootstrapParentHost("", "claude", { atomicWrite: through(db, counter) }), OperationalError);
  assert.equal(counter.entered, 1);
  const recorded = logs.slice(before);
  const failure = recorded.find((record) => record.message.startsWith("Server could not find its agent"));
  assert.equal(failure.level, "error");
  assert.ok(failure.message.includes("an unexpected OperationalError stopped the identity check"));
  assert.ok(failure.message.includes("error_type=OperationalError, error_type=OperationalError)"));
  for (const record of recorded) assert.ok(!record.message.includes(SECRET_PASSWORD));
});

test("bootstrapParentHost attaches to the binding recorded for its stdio client", async () => {
  const outcome = await runServer("recorded_client");
  assert.deepEqual(outcome.identity, { agent_id: "fixture-agent", binding_id: 456 });
  assert.equal(outcome.attempts, 1);
  // The lookup covers the server and the client that owns its pipes.
  assert.equal(outcome.lookups[0].at(-1), outcome.clientPid);
  assert.ok(outcome.lookups[0].length >= 2);
});

test("bootstrapParentHost retries until the launcher's binding commits", async () => {
  const outcome = await runServer("binding_commits_late");
  assert.deepEqual(outcome.identity, { agent_id: "fixture-agent", binding_id: 456 });
  assert.equal(outcome.attempts, 3);
  assert.ok(outcome.elapsedSeconds >= 2 * RETRY_INTERVAL_SECONDS, `elapsed ${outcome.elapsedSeconds}`);
  assert.ok(outcome.elapsedSeconds < RETRY_WINDOW_SECONDS, `elapsed ${outcome.elapsedSeconds}`);
});

test("bootstrapParentHost refuses no_launcher_recorded_identity when the retry window ends", async () => {
  const outcome = await runServer("never_recorded");
  assert.deepEqual(outcome.error, { type: "BindingRefused", message: "no_launcher_recorded_identity" });
  assert.ok(outcome.elapsedSeconds >= RETRY_WINDOW_SECONDS, `elapsed ${outcome.elapsedSeconds}`);
  assert.ok(outcome.elapsedSeconds < RETRY_WINDOW_SECONDS + 2, `elapsed ${outcome.elapsedSeconds}`);
  // One attempt per interval, the first attempt, and one after a final sleep shorter than the
  // interval; the window is spent retrying, not in one sleep.
  assert.ok(outcome.attempts <= RETRY_WINDOW_SECONDS / RETRY_INTERVAL_SECONDS + 2, `attempts ${outcome.attempts}`);
  assert.ok(outcome.attempts >= 5, `attempts ${outcome.attempts}`);
  const refusal = outcome.logs.find((record) => record.message.startsWith("Server could not find its agent"));
  assert.equal(refusal.level, "warning");
  assert.ok(refusal.message.includes(
    "no launcher-recorded identity appeared for this process before the retry window ended (server=axon, service_pid=",
  ));
  assert.ok(refusal.message.includes("reason=no_launcher_recorded_identity, error_type=BindingRefused)"));
});

test("bootstrapParentHost does not retry a refused binding of its stdio client", async () => {
  const outcome = await runServer("reservation_not_live");
  assert.deepEqual(outcome.error, { type: "BindingRefused", message: "reservation_generation_refused" });
  assert.equal(outcome.attempts, 1);
});

test("bootstrapParentHost does not retry when the stdio client cannot be verified", async () => {
  const outcome = await runServer("recorded_client", "no_stdin_peer");
  assert.deepEqual(outcome.error, { type: "ProcessInspectionError", message: "Stdio transport has no verified local peer." });
  assert.equal(outcome.attempts, 1);
  const failure = outcome.logs.find((record) => record.message.startsWith("Server could not find its agent"));
  assert.equal(failure.level, "error");
  assert.ok(failure.message.includes("OS process evidence for the client could not be read"));
});
