import assert from "node:assert/strict";
import { test } from "node:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { cleanupLogs, configureLogging, initLog, log } from "../dist/index.js";

function captureStderr() {
  const original = process.stderr.write;
  let text = "";
  process.stderr.write = chunk => { text += String(chunk); return true; };
  return { text: () => text, restore: () => { process.stderr.write = original; } };
}
const readDir = directory => fs.readdirSync(directory).filter(name => name.endsWith(".log"))
  .map(name => fs.readFileSync(path.join(directory, name), "utf8")).join("");

test("cleanupLogs records its start, each deletion and its total at the default file level", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-cleanup-"));
  const own = path.join(root, "own");
  const target = path.join(root, "target");
  fs.mkdirSync(target);
  const expired = path.join(target, "old.log");
  fs.writeFileSync(expired, "x");
  const longAgo = new Date(Date.now() - 30 * 86400 * 1000);
  fs.utimesSync(expired, longAgo, longAgo);
  initLog(path.join(own, "cleanup.log"));
  assert.equal(cleanupLogs(target, 7), 1);
  const content = readDir(own);
  assert.match(content, /Starting log cleanup in: .*type="1"/);
  assert.match(content, /Deleted expired log: file=old\.log/);
  assert.match(content, /Log cleanup completed: path=.*deleted=1, expired=1/);
  assert.equal(fs.existsSync(expired), false);
});

test("an ordinary write and rotation produce no diagnostic noise", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-quiet-"));
  configureLogging({});
  initLog(path.join(root, "quiet.log"));
  const stderr = captureStderr();
  try {
    log("quiet-one");
    log("quiet-two");
  } finally {
    stderr.restore();
  }
  assert.equal(stderr.text(), "");
});

test("rotation into an unusable archive location is reported, not swallowed", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-rotation-"));
  configureLogging({});
  initLog(path.join(root, "rotate.log"));
  log("seed");
  const active = fs.readdirSync(root).find(name => /^rotate_\d{8}\.log$/.test(name));
  assert.ok(active);
  fs.appendFileSync(path.join(root, active), "x".repeat(520_000));
  fs.writeFileSync(path.join(root, ".archives"), "a file where the archive folder must go");
  const stderr = captureStderr();
  try {
    assert.doesNotThrow(() => log("after-the-ceiling"));
  } finally {
    stderr.restore();
  }
  assert.match(stderr.text(), /\[tslogger\] rotation archive directory create failed/);
  assert.match(stderr.text(), /\[tslogger\] rotation move failed/);
  assert.ok(readDir(root).includes("after-the-ceiling"), "the record is still written");
});
