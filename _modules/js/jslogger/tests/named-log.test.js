"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { initLog, getActiveLogPath } = require("../logger.js");

const loggerFile = require.resolve("../logger.js");

// A disposable project: a root marker and a path script. exportsLogs false leaves LOGS out.
function project(t, exportsLogs = true) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "modules-js-jslogger-named-")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "_modules"));
  const body = exportsLogs ? "{ LOGS: require(\"node:path\").join(__dirname, \"logs\") }" : "{}";
  fs.writeFileSync(path.join(root, "project_paths.js"), `module.exports = ${body};\n`);
  return root;
}

test("a log name lands in the LOGS folder of the project of the calling file", (t) => {
  const root = project(t);
  const script = path.join(root, "src", "logger.js");
  fs.mkdirSync(path.dirname(script));
  fs.writeFileSync(script, [
    `const { initLog, log } = require(${JSON.stringify(loggerFile)});`,
    "initLog(\"named.server\", false, \"named\");",
    "log(\"from the project\", \"info\", { target: \"named\" });",
    "",
  ].join("\n"));
  require(script);
  const active = getActiveLogPath("named");
  assert.equal(path.dirname(active), path.join(root, "logs"));
  assert.match(path.basename(active), /^named\.server_\d{8}\.log$/);
  // A consumer file named logger.js is still attributed to itself.
  assert.match(fs.readFileSync(active, "utf8"), /LOG\[from the project\][^\n]*file="logger\.js:3"/);
});

test("options.start names the project", (t) => {
  const root = project(t);
  initLog("named.start", false, "start", { start: path.join(root, "host.js") });
  assert.equal(path.dirname(getActiveLogPath("start")), path.join(root, "logs"));
});

test("a path script without LOGS is refused", (t) => {
  const root = project(t, false);
  assert.throws(() => initLog("named.missing", false, "missing", { start: root }), /exports no LOGS folder/);
});
