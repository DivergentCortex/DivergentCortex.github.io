import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { initLog } from "../../tslogger/dist/index.js";
import { ensureDirectory } from "../dist/index.js";

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "tspaths-ensure-log-"));
const logDir = path.join(scratch, "logs");
initLog(path.join(logDir, "tspaths.directories.log"), false, "tspaths.directories", { level: "verbose" });

function logText() {
  return fs.readdirSync(logDir).map((name) => fs.readFileSync(path.join(logDir, name), "utf8")).join("");
}

test.after(() => fs.rmSync(scratch, { recursive: true, force: true }));

test("ensureDirectory records intent and verified creation for a new directory", () => {
  const target = path.join(scratch, "made", "nested");
  assert.equal(ensureDirectory(target), target);
  const text = logText();
  assert.ok(text.includes(`Creating directory and any missing ancestors: path=${target}`));
  assert.ok(text.includes(`Directory created: path=${target}`));
});

test("ensureDirectory records an existing directory as unchanged", () => {
  const target = path.join(scratch, "made", "nested");
  assert.equal(ensureDirectory(target), target);
  assert.ok(logText().includes(`Directory already present, nothing created: path=${target}`));
});

test("ensureDirectory leaves the failure to the caller and never records a creation", () => {
  const blocker = path.join(scratch, "blocker");
  fs.writeFileSync(blocker, "a file in the way");
  assert.throws(() => ensureDirectory(blocker), (error) => error.code === "EEXIST");
  const text = logText();
  assert.ok(text.includes(`Creating directory and any missing ancestors: path=${blocker}`));
  assert.ok(!text.includes(`Directory created: path=${blocker}`));
});
