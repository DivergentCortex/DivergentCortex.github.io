"use strict";

const assert = require("assert/strict");

const calls = [];
// Node defines navigator as a getter, so the stand-in replaces the property.
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: {
    sendBeacon(url, body) {
      calls.push({url, body});
      return true;
    }
  }
});
globalThis.Blob = class Blob {
  constructor(parts, options) {
    this.parts = parts;
    this.options = options;
  }
};

require("../browser.js");
globalThis.JsLogger.initBrowserLog({endpoint: "/api/log", context: "test"});

assert.equal(globalThis.JsLogger.log("hello", "warning"), true);
assert.equal(calls.length, 1);
assert.equal(calls[0].url, "/api/log");
assert.equal(calls[0].body.options.type, "application/json");
assert.deepEqual(JSON.parse(calls[0].body.parts[0]),
  {level: "warning", context: "test", message: "hello"});

const longRecord = globalThis.JsLogger.buildRecord("y".repeat(1200), "not-a-level");
assert.equal(longRecord.level, "error");
assert.equal(longRecord.message.length, 1000);

globalThis.JsLogger.initBrowserLog({endpoint: "/other", context: "page"});
assert.equal(globalThis.JsLogger.log("second", "error"), true);
assert.equal(calls[1].url, "/other");
assert.deepEqual(JSON.parse(calls[1].body.parts[0]),
  {level: "error", context: "page", message: "second"});

console.log("jslogger browser smoke test PASS");
