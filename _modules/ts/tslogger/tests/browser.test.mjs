import assert from "node:assert/strict";
import { test } from "node:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import {
  configureLogging, createBeaconSink, createConsoleSink, initBrowserLog, installWindowErrorHandlers,
  log, logBoundaryError, logError, redact,
} from "../dist/browser.js";

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const token = "ghp_" + "B".repeat(24);

function collect() {
  const records = [];
  configureLogging({ sinks: [record => { records.push(record); }] });
  return records;
}

function fakeTarget() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
    },
    removeEventListener(type, listener) { listeners.get(type)?.delete(listener); },
    emit(type, event) { for (const listener of listeners.get(type) ?? []) listener(event); },
  };
}

function captureConsole(method) {
  const original = console[method];
  const lines = [];
  console[method] = (...args) => { lines.push(args.join(" ")); };
  return { lines, restore: () => { console[method] = original; } };
}

test("the browser graph loads no fs, path, os, process or other Node module", () => {
  const seen = new Set();
  const pending = [path.join(distDir, "browser.js")];
  const importPattern = /(?:import|export)\s[^;]*?from\s*["']([^"']+)["']|import\s*["']([^"']+)["']/g;
  while (pending.length > 0) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const code = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
    for (const match of code.matchAll(importPattern)) {
      const specifier = match[1] ?? match[2];
      assert.ok(specifier.startsWith("."), `${path.basename(file)} imports non-relative module ${specifier}`);
      pending.push(path.join(path.dirname(file), specifier));
    }
    assert.ok(!/\bprocess\b|\brequire\s*\(|\bAsyncLocalStorage\b|\bBuffer\b/.test(code), `${path.basename(file)} references a Node global`);
  }
  const names = [...seen].map(file => path.basename(file)).sort();
  assert.ok(names.includes("browser-log.js") && names.includes("delivery-browser.js"));
  assert.ok(!names.includes("logger.js") && !names.includes("delivery.js") && !names.includes("transcript.js"));
});

test("log delivers a redacted frozen record with true caller attribution and the browser context", () => {
  const records = collect();
  function consumerOperation() {
    log(`token ${token}`, "warning", { target: "checkout", data: { cart_id: "c-9" } });
  }
  consumerOperation();
  assert.equal(records.length, 1);
  const [record] = records;
  assert.equal(record.message, "token [REDACTED]");
  assert.equal(record.level, "warning");
  assert.equal(record.target, "checkout");
  assert.equal(record.context, "browser");
  assert.equal(record.source, "consumerOperation");
  assert.equal(record.component, "consumerOperation");
  assert.ok(record.line > 0);
  assert.deepEqual(record.data, { cart_id: "c-9" });
  assert.ok(Object.isFrozen(record));
  assert.equal(redact(token), "[REDACTED]");
});

test("a failing sink never throws into the page and is named by position", () => {
  const diagnostics = captureConsole("error");
  try {
    configureLogging({ sinks: [() => { throw new Error("down"); }, () => {}] });
    assert.doesNotThrow(() => log("still fine"));
  } finally {
    diagnostics.restore();
    configureLogging({});
  }
  assert.deepEqual(diagnostics.lines, ["[tslogger] sink[0] failed"]);
});

test("the beacon sink posts canonical, redacted, bounded payloads at or above its level", () => {
  const sent = [];
  const sink = createBeaconSink({ endpoint: "/api/client-log", transport: (endpoint, body) => { sent.push({ endpoint, body: JSON.parse(body) }); } });
  configureLogging({ context: () => "flight-deck", sinks: [sink] });
  try {
    log("below the gate", "verbose");
    log("alias level", "critical", { data: { header: `Bearer ${"c".repeat(30)}`, ok: true } });
    log("x".repeat(1500), "error");
  } finally {
    configureLogging({});
  }
  assert.equal(sent.length, 2);
  assert.equal(sent[0].endpoint, "/api/client-log");
  assert.equal(sent[0].body.level, "error");
  assert.equal(sent[0].body.context, "flight-deck");
  assert.equal(sent[0].body.data.header, "[REDACTED]");
  assert.equal(sent[0].body.data.ok, true);
  assert.equal(sent[1].body.message.length, 1000);
  assert.deepEqual(Object.keys(sent[0].body).sort(), ["component", "context", "data", "level", "line", "message", "source", "target"]);
  assert.throws(() => createBeaconSink({ endpoint: "" }), TypeError);
  assert.throws(() => createBeaconSink({ endpoint: "/x", level: "loud" }), RangeError);
});

test("an unserializable data field posts as a marker and a refused transport is reported", () => {
  const diagnostics = captureConsole("error");
  const bodies = [];
  const circular = {};
  circular.self = circular;
  configureLogging({ sinks: [createBeaconSink({ endpoint: "/x", transport: (_endpoint, body) => { bodies.push(JSON.parse(body)); return false; } })] });
  try {
    log("circular", "info", { data: circular });
  } finally {
    diagnostics.restore();
    configureLogging({});
  }
  assert.equal(bodies[0].data, "[unserializable]");
  assert.deepEqual(diagnostics.lines, ["[tslogger] beacon transport failed"]);
});

test("the default transport uses sendBeacon and falls back to a keepalive fetch", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const originalFetch = globalThis.fetch;
  const beacons = [];
  const fetches = [];
  try {
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { sendBeacon: (url, blob) => { beacons.push({ url, type: blob.type }); return true; } } });
    configureLogging({ sinks: [createBeaconSink({ endpoint: "/beacon" })] });
    log("by beacon");
    assert.deepEqual(beacons, [{ url: "/beacon", type: "application/json" }]);

    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { sendBeacon: () => false } });
    globalThis.fetch = (url, init) => { fetches.push({ url, keepalive: init.keepalive, method: init.method }); return Promise.resolve({}); };
    log("by fetch");
    assert.deepEqual(fetches, [{ url: "/beacon", keepalive: true, method: "POST" }]);
  } finally {
    if (original) Object.defineProperty(globalThis, "navigator", original); else delete globalThis.navigator;
    globalThis.fetch = originalFetch;
    configureLogging({});
  }
});

test("logError and logBoundaryError record structured, redacted error records", () => {
  const records = collect();
  const failure = new TypeError(`cannot read ${token}`);
  logError(failure, { source: "cart-page", componentStack: `at Cart (https://u:${"p".repeat(10)}@host/app.js)`, data: { cart_id: "c-9" } });
  logBoundaryError(new RangeError("render failed"), { componentStack: "at Panel", digest: "abc123" });
  logError("plain string failure");
  assert.equal(records.length, 3);
  assert.equal(records[0].message, "TypeError: cannot read [REDACTED]");
  assert.equal(records[0].level, "error");
  assert.equal(records[0].component, "cart-page");
  assert.equal(records[0].data.error_name, "TypeError");
  assert.equal(records[0].data.cart_id, "c-9");
  assert.ok(!records[0].data.stack.includes(token));
  assert.ok(records[0].data.component_stack.includes("[REDACTED]"));
  assert.equal(records[1].component, "react-error-boundary");
  assert.equal(records[1].data.digest, "abc123");
  assert.equal(records[1].data.component_stack, "at Panel");
  assert.equal(records[2].message, "Error: plain string failure");
  configureLogging({});
});

test("window error handlers record error and unhandledrejection events once and uninstall cleanly", () => {
  const records = collect();
  const target = fakeTarget();
  const uninstall = installWindowErrorHandlers(target);
  assert.equal(installWindowErrorHandlers(target), uninstall);
  assert.equal(target.listeners.get("error").size, 1);
  assert.equal(target.listeners.get("unhandledrejection").size, 1);

  target.emit("error", { error: new Error("script blew up"), filename: `https://h/app.js?k=${token}`, lineno: 12, colno: 4 });
  target.emit("unhandledrejection", { reason: new Error("promise failed") });
  target.emit("error", { message: "Script error." });
  assert.deepEqual(records.map(record => record.message), ["Error: script blew up", "Error: promise failed", "Error: Script error."]);
  assert.equal(records[0].component, "window.onerror");
  assert.equal(records[0].data.lineno, 12);
  assert.ok(!records[0].data.filename.includes(token));
  assert.equal(records[1].component, "window.unhandledrejection");

  uninstall();
  assert.equal(target.listeners.get("error").size, 0);
  target.emit("error", { error: new Error("after uninstall") });
  assert.equal(records.length, 3);
  assert.notEqual(installWindowErrorHandlers(target), uninstall);
  configureLogging({});
});

test("initBrowserLog registers the fixed context, the endpoint sink and an optional console echo", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const echoed = captureConsole("warn");
  const beacons = [];
  try {
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { sendBeacon: (url, blob) => { beacons.push(url); return true; } } });
    initBrowserLog({ endpoint: "/api/client-log", context: "flight-deck", console: true });
    log("heads up", "warning");
    assert.deepEqual(beacons, ["/api/client-log"]);
    assert.deepEqual(echoed.lines.map(line => line.replace(/^\[[^\]]*\]/, "[c]")), ["[c] WARNING: heads up"]);
    assert.equal(createConsoleSink().length, 1);
  } finally {
    echoed.restore();
    if (original) Object.defineProperty(globalThis, "navigator", original); else delete globalThis.navigator;
    configureLogging({});
  }
});
