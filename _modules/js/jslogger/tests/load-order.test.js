"use strict";

// jslogger archives closed logs when a consumer loads jspaths before the logger. The load order
// only shows in a fresh process, because this one already holds both modules.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

test("a prior-day log is archived when jspaths loads first", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "jslogger-load-order-"));
  try {
    const logDir = path.join(tmp, "logs");
    fs.mkdirSync(logDir);
    const closed = path.join(logDir, "svc_20200101.log");
    fs.writeFileSync(closed, "x\n");
    const script = [
      `require(${JSON.stringify(require.resolve("../../jspaths/index.js"))});`,
      `const logger = require(${JSON.stringify(require.resolve("../logger.js"))});`,
      `logger.initLog(${JSON.stringify(path.join(logDir, "svc.log"))}, false, "svc");`,
    ].join("\n");
    const env = { ...process.env };
    delete env.CMLOG_PATH;

    const child = spawnSync(process.execPath, ["-e", script], { env, encoding: "utf8" });

    assert.equal(child.status, 0, child.stderr);
    assert.equal(fs.existsSync(closed), false);
    assert.equal(fs.existsSync(path.join(logDir, ".archive", ".log_archive_2020-01-01.zip")), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
