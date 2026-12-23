"use strict";

// Domain classes of the other families are recognized by their own marks.
const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const { pathToFileURL } = require("node:url");
const { classifyError } = require("..");

test("jsprocess failures", () => {
  const { ProcessError, ProcessOutputLimit, ProcessTimeout } = require("../../jsprocess");
  assert.equal(classifyError(new ProcessError("x", "ENOENT")).code, "dependency_unavailable");
  assert.equal(classifyError(new ProcessTimeout("x")).code, "timeout");
  assert.equal(classifyError(new ProcessOutputLimit("x")).code, "resource_exhausted");
});

test("tsprocess and tssecrets failures", async () => {
  const load = (file) => import(pathToFileURL(path.join(__dirname, "..", "..", "..", "ts", file)).href);
  const processes = await load("tsprocess/dist/index.js");
  const { BackendUnavailable } = await load("tssecrets/dist/errors.js");
  assert.equal(classifyError(new processes.ProcessError("x")).code, "dependency_unavailable");
  assert.equal(classifyError(new processes.ProcessTimeout("x")).code, "timeout");
  assert.equal(classifyError(new BackendUnavailable("x")).code, "dependency_unavailable");
});
