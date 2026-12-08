import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCMTrace, getDatedLogPath } from "../dist/index.js";

const moduleRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distEntry = path.join(moduleRoot, "dist", "index.js");

test("CMTrace line for a fixed local time is byte-exact", () => {
  const now = new Date(2026, 6, 2, 13, 9, 51, 747);
  const line = formatCMTrace("exact line (a=1)", "warning", { component: "srv", context: "ctx", thread: 42, file: "f.ts:9", now });
  assert.equal(
    line,
    '<![LOG[exact line (a=1)]LOG]!><time="13:09:51.747" date="07-02-2026" component="srv" context="ctx" type="2" thread="42" file="f.ts:9">\n',
  );
});

test("dated log paths carry the local YYYYMMDD stamp", () => {
  assert.equal(getDatedLogPath("logs/x.log", new Date(2026, 0, 5, 23, 59, 59)), "logs/x_20260105.log");
  assert.equal(getDatedLogPath("logs/x.log", new Date(2026, 11, 31, 0, 0, 0)), "logs/x_20261231.log");
});

function runChild(env, body) {
  const script = `import { initLog, log } from ${JSON.stringify(distEntry)};\n${body}`;
  execFileSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { PATH: process.env.PATH, ...env },
    stdio: "pipe",
  });
}

test("CMLOG_PATH routes the default target through the tsconfig reader", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-envpath-"));
  runChild({ CMLOG_PATH: path.join(root, "envpath.log") }, 'log("routed by environment path", "info");');
  const written = fs.readdirSync(root).find(name => /^envpath_\d{8}\.log$/.test(name));
  assert.ok(written, "the default target must write to the CMLOG_PATH file");
  assert.ok(fs.readFileSync(path.join(root, written), "utf8").includes("routed by environment path"));
});

test("CMLOG_LEVEL switches verbose on for the file and an unset value keeps the info gate", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tslogger-envlevel-"));
  const body = (name) => `initLog(${JSON.stringify(path.join(root, name))});\nlog("verbose-only-record", "verbose");\nlog("info-record", "info");`;
  runChild({ CMLOG_LEVEL: " Verbose " }, body("on.log"));
  runChild({}, body("off.log"));
  const read = prefix => fs.readFileSync(path.join(root, fs.readdirSync(root).find(name => name.startsWith(prefix))), "utf8");
  assert.ok(read("on_").includes("verbose-only-record"));
  assert.ok(!read("off_").includes("verbose-only-record"));
  assert.ok(read("off_").includes("info-record"));
});

test("the implementation reads no environment variable and formats no date itself", () => {
  const sourceDir = path.join(moduleRoot, "src");
  const banned = [/process\.env/, /\.getFullYear\(/, /\.getMonth\(/, /\.getHours\(/, /\.getMinutes\(/, /\.getMilliseconds\(/, /toISOString\(/];
  for (const name of fs.readdirSync(sourceDir).filter(file => file.endsWith(".ts"))) {
    const text = fs.readFileSync(path.join(sourceDir, name), "utf8");
    for (const pattern of banned) assert.ok(!pattern.test(text), `${name} must not match ${pattern}`);
  }
});
