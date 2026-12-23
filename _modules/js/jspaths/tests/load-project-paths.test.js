"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { loadProjectPaths, ProjectPathsNotFound } = require("../load-project-paths");

test("loadProjectPaths loads the path script once", (t) => {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "jspaths-load-")));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const registry = path.join(base, "no-registry.json");
  const root = path.join(base, "scripted");
  fs.mkdirSync(path.join(root, "_modules"), { recursive: true });
  assert.throws(() => loadProjectPaths(root, { registry }), ProjectPathsNotFound);
  fs.writeFileSync(path.join(root, "project_paths.js"), "module.exports = { LOGS: \"logs\" };\n");
  const first = loadProjectPaths(root, { registry });
  assert.equal(first.LOGS, "logs");
  assert.equal(loadProjectPaths(root, { registry }), first);
});

test("loadProjectPaths loads project_paths.cjs in an ES module project", (t) => {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "jspaths-load-")));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const registry = path.join(base, "no-registry.json");
  const root = path.join(base, "esm");
  fs.mkdirSync(path.join(root, "_modules"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), "{\"type\": \"module\"}\n");
  fs.writeFileSync(path.join(root, "project_paths.cjs"), "module.exports = { LOGS: \"esm-logs\" };\n");
  assert.equal(loadProjectPaths(root, { registry }).LOGS, "esm-logs");
  // project_paths.js comes first when a root carries both.
  const both = path.join(base, "both");
  fs.mkdirSync(path.join(both, "_modules"), { recursive: true });
  fs.writeFileSync(path.join(both, "project_paths.js"), "module.exports = { LOGS: \"js\" };\n");
  fs.writeFileSync(path.join(both, "project_paths.cjs"), "module.exports = { LOGS: \"cjs\" };\n");
  assert.equal(loadProjectPaths(both, { registry }).LOGS, "js");
});
