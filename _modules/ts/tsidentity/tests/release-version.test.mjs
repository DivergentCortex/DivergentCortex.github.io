// The release a host names in initIdentity is recorded on the attachment row at attach.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { inspectProcess } from "../../tsprocess/dist/index.js";
import { ConnectionBindingState, autoRegister, resetBindingState } from "../dist/connection.js";
import { attach, resolveCurrentProcess } from "../dist/resolver.js";
import { closeIdentity, initIdentity, releaseVersion } from "../dist/runtime.js";
import { FakeListener, ScriptedDb, admissionRules, captureLogs, recordedRow, result } from "./helpers.mjs";

const logs = captureLogs();
const COLUMN_PROBE = "information_schema.columns";
const RELEASE_UPDATE = "UPDATE agent_mcp_processes SET release_version";
const columnPresent = [COLUMN_PROBE, [result([{ "?column?": 1 }])]];
const texts = (db) => db.calls.map((call) => call.text);
const position = (db, needle) => texts(db).findIndex((text) => text.includes(needle));

afterEach(() => closeIdentity());

test("initIdentity holds the release until closeIdentity, and a second call replaces it", () => {
  assert.equal(releaseVersion(), null);
  initIdentity({ releaseVersion: "2026.11.14.0900" });
  assert.equal(releaseVersion(), "2026.11.14.0900");
  initIdentity({ releaseVersion: "2026.11.14.1000" });
  assert.equal(releaseVersion(), "2026.11.14.1000");
  closeIdentity();
  assert.equal(releaseVersion(), null);
});

test("attach records the release on this process's attachment row after the insert", async () => {
  initIdentity({ releaseVersion: "2026.11.14.0900" });
  const db = new ScriptedDb([columnPresent, ...admissionRules(recordedRow())]);
  const before = logs.length;
  await resolveCurrentProcess("connexon", { conn: db });
  const me = inspectProcess(process.pid);
  const update = db.calls.find((call) => call.text.includes(RELEASE_UPDATE));
  assert.deepEqual(update.values, ["2026.11.14.0900", me.bootId, me.pidNamespace, me.pid, me.startTicks]);
  const probe = db.calls[position(db, COLUMN_PROBE)];
  assert.match(probe.text, /table_schema = current_schema\(\)/);
  assert.match(probe.text, /table_name = 'agent_mcp_processes'/);
  assert.match(probe.text, /column_name = 'release_version'/);
  assert.ok(position(db, "INSERT INTO agent_mcp_processes") < position(db, COLUMN_PROBE));
  assert.ok(position(db, COLUMN_PROBE) < position(db, RELEASE_UPDATE));
  assert.ok(position(db, RELEASE_UPDATE) < position(db, "FROM agent_mcp_processes WHERE binding_id"));
  const messages = logs.slice(before).map((record) => record.message);
  assert.ok(messages.includes(
    `Server release recorded (agent_id=fixture-agent, server=connexon, release=2026.11.14.0900, pid=${process.pid})`,
  ));
  assert.ok(messages.includes(
    `Server attached: agent=fixture-agent server=connexon release=2026.11.14.0900 (binding_id=456, pid=${process.pid})`,
  ));
});

test("attach succeeds and logs the migration when release_version is absent", async () => {
  initIdentity({ releaseVersion: "2026.11.14.0900" });
  const db = new ScriptedDb(admissionRules(recordedRow()));
  const before = logs.length;
  const attached = await resolveCurrentProcess("connexon", { conn: db });
  assert.equal(attached.binding_id, 456);
  assert.ok(position(db, COLUMN_PROBE) >= 0);
  assert.equal(position(db, RELEASE_UPDATE), -1);
  const warning = logs.slice(before).find((record) => record.message.includes("release_version is absent"));
  assert.equal(warning.level, "warning");
  assert.equal(
    warning.message,
    "agent_mcp_processes.release_version is absent; run migrations/20261113_mcp_process_release_version.sql; "
    + "release not recorded (agent_id=fixture-agent, server=connexon)",
  );
});

test("attach reads and writes nothing for the release when the host named none", async () => {
  for (const configure of [() => undefined, () => initIdentity(), () => initIdentity({ releaseVersion: "" })]) {
    configure();
    const db = new ScriptedDb([columnPresent, ...admissionRules(recordedRow())]);
    const before = logs.length;
    await resolveCurrentProcess("connexon", { conn: db });
    assert.equal(position(db, COLUMN_PROBE), -1);
    assert.equal(position(db, RELEASE_UPDATE), -1);
    assert.ok(logs.slice(before).some((record) => record.message.startsWith(
      "Server attached: agent=fixture-agent server=connexon release=not reported (binding_id=456,",
    )));
    closeIdentity();
  }
});

test("attach propagates a failed release write, so the attachment rolls back with it", async () => {
  initIdentity({ releaseVersion: "2026.11.14.0900" });
  const failure = new Error("write failed");
  const db = new ScriptedDb([
    columnPresent,
    [RELEASE_UPDATE, [failure]],
    ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
  ]);
  await assert.rejects(attach(db, { binding_id: 7, agent_id: "fixture-agent", generation_digest: "d" }, "axon"), failure);
});

test("autoRegister records the release and names it in the attached line", async () => {
  initIdentity({ releaseVersion: "2026.11.14.0900" });
  const state = new ConnectionBindingState();
  const db = new ScriptedDb([columnPresent, ...admissionRules(recordedRow())]);
  const before = logs.length;
  const seat = await autoRegister({
    serviceName: "connexon", state, conn: db, connectFn: async () => new FakeListener(), clientName: "claude-code",
  });
  assert.equal(seat, "fixture-agent");
  assert.equal(db.calls.find((call) => call.text.includes(RELEASE_UPDATE)).values[0], "2026.11.14.0900");
  assert.ok(logs.slice(before).some((record) => record.message
    === "Server attached: agent=fixture-agent server=connexon release=2026.11.14.0900 client=claude-code (bindingId=456)"));
  await resetBindingState(state);
});
