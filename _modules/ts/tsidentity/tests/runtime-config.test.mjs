// initIdentity with a stored credential name, the identity host it takes from tspostgres, the
// connect function admission defaults to, and openIdentityLogs. No connection is opened: the
// identity host leases one only on first use, and these tests never use it.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { log } from "../../tslogger/dist/index.js";
import { closeHosts, getIdentityHost } from "../../tspostgres/dist/index.js";
import { ConnectionBindingState, autoRegister, resetBindingState } from "../dist/connection.js";
import {
  IDENTITY_LOG_TARGETS,
  IdentityNotInitialized,
  closeIdentity,
  configuredAtomicWrite,
  configuredConnectFn,
  identityDatabase,
  initIdentity,
  openIdentityLogs,
} from "../dist/runtime.js";
import { FakeListener, ScriptedDb, admissionRules, captureLogs, recordedRow } from "./helpers.mjs";

const logs = captureLogs();
const NAME = "fixture/identity";

test("nothing is configured before initIdentity: no host, no atomic write, no connect function", () => {
  closeIdentity();
  assert.equal(configuredAtomicWrite(), null);
  assert.equal(configuredConnectFn(), null);
  assert.throws(() => identityDatabase(), IdentityNotInitialized);
});

test("a stored credential name configures the identity host from tspostgres, one per name", async () => {
  initIdentity(NAME, { releaseVersion: "1.2.3", activeTtlSeconds: 300 });
  try {
    const host = identityDatabase();
    assert.equal(host, getIdentityHost(NAME));
    assert.equal(host.secretName, NAME);
    // Late binding: each call takes the host current at that moment, so a closeHosts() between taking
    // the function and running it reaches the new host (as pyidentity re-resolves per use).
    const atomicWrite = configuredAtomicWrite();
    const connectFn = configuredConnectFn();
    assert.equal(typeof atomicWrite, "function");
    assert.equal(typeof connectFn, "function");
    await closeHosts();
    const replacement = identityDatabase();
    assert.notEqual(replacement, host);
    replacement.atomicWrite = async (work) => ["atomic", await work("conn")];
    replacement.connectFn = async () => "listener";
    assert.deepEqual(await atomicWrite(async (conn) => conn), ["atomic", "conn"]);
    assert.equal(await connectFn(), "listener");
    assert.ok(logs.some((record) => record.message.startsWith("Identity host configured; replaced=")
      && record.message.includes("named_credential=true") && record.message.includes("release=1.2.3")));
  } finally {
    closeIdentity();
    await closeHosts();
  }
});

test("an explicit atomicWrite or connectFn wins over the identity host's", async () => {
  const atomicWrite = async (work) => work(new ScriptedDb([]));
  const connectFn = async () => new FakeListener();
  assert.throws(() => initIdentity(NAME, { atomicWrite, connectFn }), TypeError);
  initIdentity(NAME, { atomicWrite, connectFn, activeTtlSeconds: 300 });
  try {
    assert.equal(configuredAtomicWrite(), atomicWrite);
    assert.equal(configuredConnectFn(), connectFn);
  } finally {
    closeIdentity();
    await closeHosts();
  }
});

test("a host that brings its own connection configures with the options alone and has no identity host", () => {
  const atomicWrite = async (work) => work(new ScriptedDb([]));
  initIdentity({ atomicWrite });
  try {
    assert.equal(configuredAtomicWrite(), atomicWrite);
    assert.equal(configuredConnectFn(), null);
    assert.throws(() => identityDatabase(), (error) => error instanceof IdentityNotInitialized && /without a stored credential name/.test(error.message));
  } finally {
    closeIdentity();
  }
  assert.throws(() => initIdentity("  "), RangeError);
});

test("autoRegister takes the listener connection from the configured host when the caller names none", async () => {
  const listener = new FakeListener();
  let opened = 0;
  initIdentity({ connectFn: async () => { opened += 1; return listener; } });
  const state = new ConnectionBindingState();
  try {
    const seat = await autoRegister({
      serviceName: "axon", parentTransport: false, state, readyTimeout: 3,
      conn: new ScriptedDb(admissionRules(recordedRow())),
    });
    assert.equal(seat, "fixture-agent");
    assert.equal(opened, 1);
    assert.deepEqual(listener.queries, ["LISTEN process_binding_events"]);
  } finally {
    await resetBindingState(state);
    closeIdentity();
  }
});

test("without a configured host or a named connect function, admission refuses with no_connect_fn_provided", async () => {
  closeIdentity();
  const state = new ConnectionBindingState();
  const seat = await autoRegister({
    serviceName: "axon", parentTransport: false, state, readyTimeout: 3,
    conn: new ScriptedDb(admissionRules(recordedRow())),
  });
  assert.equal(seat, null);
  assert.equal(state.lastRefusal.message, "no_connect_fn_provided");
  await resetBindingState(state);
});

test("IDENTITY_LOG_TARGETS lists the same eleven targets as pyidentity", () => {
  assert.deepEqual([...IDENTITY_LOG_TARGETS], [
    "ident.binding", "ident.generation", "ident.seat", "ident.reservations", "ident.registration",
    "ident.activation", "ident.labels", "ident.control", "ident.lease", "ident.presence", "ident.reclamation",
  ]);
});

test("openIdentityLogs writes presence and reclamation to their own files and every other target to the identity log", () => {
  const directory = mkdtempSync(join(tmpdir(), "tsidentity-logs-"));
  openIdentityLogs("axon.identity", { start: import.meta.url, logsDirectory: directory });
  log("binding record", "info", { target: "ident.binding" });
  log("reservation record", "info", { target: "ident.reservations" });
  log("presence record", "info", { target: "ident.presence" });
  log("reclamation record", "info", { target: "ident.reclamation" });
  const written = readdirSync(directory).sort();
  const stems = written.map((name) => name.replace(/_\d{8}\.log$/, "")).sort();
  assert.deepEqual(stems, ["axon.identity", "axon.identity.presence", "axon.identity.reclamation"]);
});

test("openIdentityLogs takes the project's logs folder from start and can leave ident.binding to the host", () => {
  const project = mkdtempSync(join(tmpdir(), "tsidentity-project-"));
  writeFileSync(join(project, "package.json"), "{}");
  mkdirSync(join(project, "src"));
  openIdentityLogs("axon.identity", { start: join(project, "src", "server.ts"), includeBinding: false });
  log("reservation record", "info", { target: "ident.reservations" });
  assert.deepEqual(readdirSync(join(project, "logs")).map((name) => name.replace(/_\d{8}\.log$/, "")), ["axon.identity"]);
});

test("openIdentityLogs refuses a log name that is a path or ends in .log", () => {
  for (const name of ["", "logs/axon.identity", "axon.identity.log", "a\\b"]) {
    assert.throws(() => openIdentityLogs(name, { start: import.meta.url, logsDirectory: tmpdir() }), RangeError);
  }
});
