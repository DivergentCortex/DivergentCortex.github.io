// Shared fixtures for the tsidentity tests. The process evidence is real procfs data of the test
// process and its parent; only the Synapse database and the LISTEN connection are scripted, because
// they are host-supplied and tsidentity opens neither.
import { EventEmitter } from "node:events";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { configureLogging, initLog } from "../../tslogger/dist/index.js";
import { inspectProcess, inspectProcessLink } from "../../tsprocess/dist/index.js";
import { digest } from "../dist/resolver.js";

// A synthetic driver message that carries a connection string with a password, assembled from
// parts. No test may find any of it in a log record.
export const SECRET_PASSWORD = ["VERY", "SECRET", "TOKEN", "98765"].join("_");
export const SECRET = `postgres://admin:${SECRET_PASSWORD}@db.host:5432/synapse`;

/** Scripted host connection: first matching rule with results left answers; default is no rows. */
export class ScriptedDb {
  constructor(rules) {
    this.rules = rules.map(([needle, results]) => [needle, [...results]]);
    this.calls = [];
  }

  async query(text, values) {
    this.calls.push({ text, values });
    for (const [needle, results] of this.rules) {
      if (text.includes(needle) && results.length > 0) {
        const next = results.shift();
        if (next instanceof Error) throw next;
        return next;
      }
    }
    return { rows: [], rowCount: 0 };
  }
}

export const result = (rows = [], rowCount = rows.length) => ({ rows, rowCount });

/** A recorded launch-host row for the test process, with BIGINT columns as strings like node-postgres. */
export function recordedRow(overrides = {}) {
  return recordedRowFor(process.pid, overrides);
}

/** A recorded launch-host row for the live process `pid`. */
export function recordedRowFor(pid, overrides = {}) {
  const me = inspectProcess(pid);
  const parent = inspectProcessLink(me.ppid);
  const token = "lease-token";
  return {
    binding_id: "456",
    reservation_id: 789,
    pid: me.pid,
    ppid: me.ppid,
    start_ticks: String(me.startTicks),
    parent_start_ticks: String(parent.startTicks),
    real_uid: me.realUid,
    effective_uid: me.effectiveUid,
    boot_id: me.bootId,
    pid_namespace: me.pidNamespace,
    agent_id: "fixture-agent",
    project_path: "/repo",
    lease_token: token,
    state: "live",
    role: "builder",
    lifecycle: "active",
    persona: "claude",
    generation_digest: digest(token),
    ...overrides,
  };
}

/** Rules for a full connexon-mode admission of the test process. */
export function admissionRules(row, { bindingOpen = true } = {}) {
  return [
    ["SELECT pid FROM agent_process_bindings", [result([{ pid: row.pid }])]],
    ["SELECT b.*", [result([{ ...row }])]],
    ["SELECT binding_id FROM agent_mcp_processes", [result([])]],
    ["INSERT INTO agent_mcp_processes", [result([], 1)]],
    ["FROM agent_mcp_processes WHERE binding_id", [result([])]],
    ["SELECT closed_at FROM agent_process_bindings", [result([{ closed_at: bindingOpen ? null : "2026-11-09T00:00:00Z" }])]],
  ];
}

/** A fake LISTEN connection with the node-postgres event surface. */
export class FakeListener extends EventEmitter {
  constructor({ queryError = null, hangQuery = false } = {}) {
    super();
    this.queryError = queryError;
    this.hangQuery = hangQuery;
    this.queries = [];
    this.ended = false;
    this.pending = null;
  }

  async query(text) {
    this.queries.push(text);
    if (this.hangQuery) {
      // node-postgres rejects a pending query when the client is ended.
      return new Promise((_resolve, reject) => {
        this.pending = reject;
      });
    }
    if (this.queryError) throw this.queryError;
    return {};
  }

  async end() {
    this.ended = true;
    if (this.pending) this.pending(new Error("Connection terminated"));
    this.emit("end");
  }

  notify(payload) {
    this.emit("notification", { payload });
  }
}

/** Route tslogger records for the ident.binding target into an array the test can read. */
export function captureLogs() {
  const records = [];
  configureLogging({ sinks: [(record) => records.push({ message: record.message, level: record.level })] });
  initLog(join(mkdtempSync(join(tmpdir(), "tsidentity-")), "ident.binding.log"), false, "ident.binding");
  return records;
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Poll until `predicate()` holds or the deadline passes; returns the last value. */
export async function until(predicate, timeoutMs = 2000) {
  const deadline = Date.now() + timeoutMs;
  while (!predicate() && Date.now() < deadline) await wait(5);
  return predicate();
}
