// Managed tmux seat adoption (py/pyidentity/adoption.py _adopt_managed_tmux and binding.py
// _bind_managed_host). Process evidence is real procfs data of the test process and its ancestry;
// only the tmux and ps answers (stand-in executables on an explicit PATH) and the Synapse database
// (scripted) are supplied.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync, chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { inspectProcess, inspectProcessLink } from "../../tsprocess/dist/index.js";
import { adoptManagedTmux } from "../dist/adoption.js";
import { BindingRefused } from "../dist/errors.js";
import { ActivationRefused, canonicalProjectPath, lockGeneration } from "../dist/generation.js";
import { digest } from "../dist/resolver.js";
import { ScriptedDb, captureLogs, recordedRow, result } from "./helpers.mjs";

const logs = captureLogs();
const TOKEN = "lease-token";
const host = inspectProcess(process.pid);

/** `pid ppid comm` rows for this process and every ancestor, as ps prints them. */
function ancestryRows() {
  const rows = [[host.pid, host.ppid, "node"]];
  let pid = host.ppid;
  while (pid > 0) {
    const link = inspectProcessLink(pid);
    rows.push([pid, link.ppid, "ancestor"]);
    pid = link.ppid;
  }
  return rows;
}

function standIns({ tmux, ps }) {
  const dir = mkdtempSync(join(tmpdir(), "tsidentity-managed-"));
  for (const [name, script] of [["tmux", tmux], ["ps", ps]]) {
    const file = join(dir, name);
    writeFileSync(file, `#!/bin/sh\n${script}\n`);
    chmodSync(file, 0o755);
  }
  return { PATH: dir };
}

const printRows = (rows) => `printf '${rows.map(([pid, ppid, comm]) => `${pid} ${ppid} ${comm}\\n`).join("")}'`;
const livePane = (pid = host.ppid, session = "seat-1") => `printf '${pid}|0|${session}\\n'`;

function seatEnv(overrides = {}) {
  return standIns({ tmux: livePane(), ps: printRows(ancestryRows()), ...overrides });
}

const reservation = (overrides = {}) => ({
  reservation_id: 789,
  agent_id: "fixture-agent",
  project_path: "/repo",
  lease_token: TOKEN,
  state: "live",
  tmux_session: "seat-1",
  ...overrides,
});
const generationRow = (overrides = {}) => ({
  reservation_id: 789, agent_id: "fixture-agent", project_path: "/repo", state: "live", unexpired: true, ...overrides,
});
const inserted = { binding_id: "456", reservation_id: 789 };

/** The queries of a full adoption, in the order the database is asked. */
function adoptionRules({ reservations = [reservation()], generation = [generationRow()], existing = [], visible = true } = {}) {
  return [
    ["tmux_session = ANY", [result(reservations)]],
    // Adoption locks the generation, and the bind locks it again on the same connection.
    ["lease_token = $2", [result(generation), result(generation)]],
    ["reservation_id=$1 AND closed_at IS NULL FOR UPDATE", [result(existing)]],
    ["INSERT INTO agent_process_bindings", [result([inserted], 1)]],
    ["SELECT b.*", [result(visible ? [recordedRow()] : [])]],
  ];
}

const adopt = (db, env = seatEnv()) => adoptManagedTmux(db, [host], env);

test("adopts the reservation of the tmux session whose pane is an ancestor of the client", async () => {
  const db = new ScriptedDb(adoptionRules());
  const row = await adopt(db);
  assert.equal(row.binding_id, 456);
  assert.equal(row.agent_id, "fixture-agent");
  const texts = db.calls.map((call) => call.text);
  const order = ["tmux_session = ANY", "lease_token = $2", "SET LOCAL lock_timeout", "pg_advisory_xact_lock",
    "reservation_id=$1 AND closed_at IS NULL FOR UPDATE", "INSERT INTO agent_process_bindings", "SELECT b.*"];
  const positions = order.map((needle) => texts.findIndex((text) => text.includes(needle)));
  assert.ok(positions.every((position) => position >= 0), `queries seen: ${JSON.stringify(positions)}`);
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  assert.deepEqual(db.calls[0].values, [["seat-1"]]);
  const insert = db.calls.find((call) => call.text.includes("INSERT INTO agent_process_bindings"));
  const parent = inspectProcessLink(host.ppid);
  assert.deepEqual(insert.values.slice(0, 11), [
    789, digest(TOKEN), host.bootId, host.pidNamespace, host.pid, host.startTicks, host.ppid,
    parent.startTicks, host.realUid, host.effectiveUid, process.pid,
  ]);
  assert.equal(insert.values.at(-1), "managed");
  const lock = db.calls.find((call) => call.text.includes("pg_advisory_xact_lock"));
  assert.deepEqual(lock.values, [`${host.bootId}:${host.pidNamespace}:${host.pid}:${host.startTicks}`]);
  const messages = logs.map((record) => record.message);
  assert.ok(messages.includes("Managed process association requested"));
  assert.ok(messages.includes("Managed process association recorded binding_id=456"));
});

test("a repeat bind of the same host and generation returns the existing binding without inserting", async () => {
  const existing = recordedRow({ generation_digest: digest(TOKEN) });
  const db = new ScriptedDb(adoptionRules({ existing: [existing] }));
  const row = await adopt(db);
  assert.equal(row.binding_id, 456);
  assert.equal(db.calls.some((call) => call.text.includes("INSERT INTO agent_process_bindings")), false);
});

test("a generation already bound to another host refuses generation_already_bound", async () => {
  const other = recordedRow({ pid: host.pid + 1, generation_digest: digest(TOKEN) });
  const before = logs.length;
  await assert.rejects(adopt(new ScriptedDb(adoptionRules({ existing: [other] }))), new BindingRefused("generation_already_bound"));
  assert.ok(logs.slice(before).some((record) => record.message === "Managed process association refused error_type=BindingRefused"
    && record.level === "error"));
  const wrongGeneration = recordedRow({ generation_digest: digest("another-token") });
  await assert.rejects(adopt(new ScriptedDb(adoptionRules({ existing: [wrongGeneration] }))), new BindingRefused("generation_already_bound"));
});

test("a recorded parent whose birth moved refuses parent_generation_mismatch", async () => {
  const moved = recordedRow({ generation_digest: digest(TOKEN), parent_start_ticks: "1" });
  await assert.rejects(adopt(new ScriptedDb(adoptionRules({ existing: [moved] }))), new BindingRefused("parent_generation_mismatch"));
});

test("a stopped tmux server or a missing socket is absence: no reservation is read", async () => {
  for (const tmux of [
    "echo 'no server running on /tmp/tmux-1000/default' >&2; exit 1",
    "echo 'error connecting to /tmp/tmux-1000/default (No such file or directory)' >&2; exit 1",
    "exit 0",
  ]) {
    const db = new ScriptedDb(adoptionRules());
    assert.equal(await adopt(db, seatEnv({ tmux })), null);
    assert.equal(db.calls.length, 0);
  }
});

test("a tmux inventory that could not be read refuses; it is never read as absence", async () => {
  const cases = [
    ["echo boom >&2; exit 2", "managed_process_inventory_unavailable"],
    ["echo 'error connecting to /x (Permission denied)' >&2; exit 1", "managed_process_inventory_unavailable"],
    ["printf 'not a pane row\\n'", "managed_process_inventory_invalid"],
    [`printf '${host.ppid}|0|a\\n${host.ppid}|0|b\\n'`, "ambiguous_managed_pane"],
  ];
  for (const [tmux, reason] of cases) {
    const db = new ScriptedDb(adoptionRules());
    await assert.rejects(adopt(db, seatEnv({ tmux })), new BindingRefused(reason), reason);
    assert.equal(db.calls.length, 0);
  }
});

test("an unreadable process inventory refuses managed_process_inventory_unavailable and says why", async () => {
  const before = logs.length;
  await assert.rejects(
    adopt(new ScriptedDb(adoptionRules()), seatEnv({ ps: "echo denied >&2; exit 3" })),
    new BindingRefused("managed_process_inventory_unavailable"),
  );
  assert.ok(logs.slice(before).some((record) => record.level === "warning" && record.message
    === "Process inventory read failed, so a managed tmux seat cannot be verified (exit=3, detail=denied\n)"));
});

test("a client absent from the process inventory, a parent cycle and an endless chain refuse", async () => {
  const absent = seatEnv({ ps: printRows([[1, 0, "init"]]) });
  await assert.rejects(adopt(new ScriptedDb(adoptionRules()), absent), new BindingRefused("managed_process_inventory_changed"));
  const cycle = seatEnv({ ps: printRows([[host.pid, host.ppid, "node"], [host.ppid, host.pid, "loop"]]) });
  await assert.rejects(adopt(new ScriptedDb(adoptionRules()), cycle), new BindingRefused("managed_process_inventory_cycle"));
  const endless = [[host.pid, 900001, "node"]];
  for (let pid = 900001; pid < 900001 + 70; pid += 1) endless.push([pid, pid + 1, "chain"]);
  await assert.rejects(adopt(new ScriptedDb(adoptionRules()), seatEnv({ ps: printRows(endless) })), new BindingRefused("managed_process_inventory_depth"));
});

test("no pane on the client's path is not a managed seat", async () => {
  const db = new ScriptedDb(adoptionRules());
  assert.equal(await adopt(db, seatEnv({ tmux: livePane(2147483000) })), null);
  assert.equal(db.calls.length, 0);
});

test("a process path the kernel does not confirm refuses managed_process_inventory_changed", async () => {
  // ps says the client's parent is a sibling process of this account; the kernel records the real
  // parent, so the path ps described is not the path the kernel confirms.
  const sibling = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
  try {
    const env = seatEnv({ tmux: livePane(sibling.pid), ps: printRows([[host.pid, sibling.pid, "node"], [sibling.pid, 0, "sibling"]]) });
    await assert.rejects(adopt(new ScriptedDb(adoptionRules()), env), new BindingRefused("managed_process_inventory_changed"));
  } finally {
    sibling.kill();
  }
});

test("a session with no reservation is not adopted; two reservations are ambiguous", async () => {
  const none = new ScriptedDb(adoptionRules({ reservations: [] }));
  assert.equal(await adopt(none), null);
  assert.equal(none.calls.length, 1);
  await assert.rejects(
    adopt(new ScriptedDb(adoptionRules({ reservations: [reservation(), reservation({ reservation_id: 790 })] }))),
    new BindingRefused("ambiguous_managed_reservation"),
  );
});

test("a reservation that is not live refuses managed_enrollment_not_committed", async () => {
  await assert.rejects(
    adopt(new ScriptedDb(adoptionRules({ reservations: [reservation({ state: "pending" })], generation: [generationRow({ state: "pending" })] }))),
    new BindingRefused("managed_enrollment_not_committed"),
  );
});

test("a generation the database no longer holds refuses before any bind", async () => {
  const db = new ScriptedDb(adoptionRules({ generation: [] }));
  await assert.rejects(adopt(db), new ActivationRefused("generation_mismatch"));
  assert.equal(db.calls.some((call) => call.text.includes("INSERT INTO agent_process_bindings")), false);
});

test("a binding that is not visible after the bind refuses managed_binding_not_visible", async () => {
  await assert.rejects(adopt(new ScriptedDb(adoptionRules({ visible: false }))), new BindingRefused("managed_binding_not_visible"));
});

test("lockGeneration refuses a missing, other-project, closed, abandoned or expired generation", async () => {
  const lock = (rows) => lockGeneration(new ScriptedDb([["lease_token = $2", [result(rows)]]]), "a", "t", "/repo");
  await assert.rejects(lock([]), new ActivationRefused("generation_mismatch"));
  await assert.rejects(lock([generationRow({ project_path: "/other" })]), new ActivationRefused("generation_mismatch"));
  await assert.rejects(lock([generationRow({ state: "closed" })]), new ActivationRefused("inactive_generation"));
  await assert.rejects(lock([generationRow({ state: "abandoned" })]), new ActivationRefused("inactive_generation"));
  await assert.rejects(lock([generationRow({ state: "pending", unexpired: false })]), new ActivationRefused("expired_generation"));
  assert.equal((await lock([generationRow({ state: "pending" })])).reservation_id, 789);
  const live = await lock([generationRow({ reservation_id: "789" })]);
  assert.equal(live.reservation_id, 789);
});

test("canonicalProjectPath keeps empty and desktop, drops a trailing slash and a bare root", () => {
  assert.equal(canonicalProjectPath(""), "");
  assert.equal(canonicalProjectPath("desktop"), "desktop");
  assert.equal(canonicalProjectPath("/"), "");
  assert.equal(canonicalProjectPath(`${tmpdir()}/`), canonicalProjectPath(tmpdir()));
  assert.ok(!canonicalProjectPath(tmpdir()).endsWith("/"));
});

test("every refusal reason of pyidentity managed adoption and binding is raised by tsidentity", () => {
  const python = (name) => readFileSync(new URL(`../../../py/pyidentity/${name}`, import.meta.url), "utf8");
  const typescript = (name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8");
  const reasons = (source) => new Set([...source.matchAll(/(?:BindingRefused|ActivationRefused)\(\s*"([a-z_]+)"/g)].map((match) => match[1]));
  const pyReasons = new Set([
    ...reasons(python("adoption.py")),
    ...[...reasons(python("binding.py"))].filter((reason) => ["generation_already_bound", "parent_generation_mismatch"].includes(reason)),
    ...reasons(python("generation.py")),
  ]);
  pyReasons.delete("missing_agent_id");
  pyReasons.delete("ambiguous_live_generation");
  const tsReasons = new Set([...reasons(typescript("adoption.ts")), ...reasons(typescript("binding.ts")), ...reasons(typescript("generation.ts"))]);
  for (const reason of ["no_launcher_recorded_identity", "invalid_provider"]) tsReasons.add(reason);
  const missing = [...pyReasons].filter((reason) => !tsReasons.has(reason));
  assert.deepEqual(missing, []);
});
