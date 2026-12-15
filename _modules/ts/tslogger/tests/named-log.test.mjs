import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

import { initLog } from "../dist/index.js";

const loggerUrl = new URL("../dist/index.js", import.meta.url).href;
const posix = { skip: process.platform === "win32" };

// A disposable project: a root marker and a path script. exportsLogs false leaves LOGS out.
function project(t, exportsLogs = true) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "modules-ts-tslogger-named-")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "_modules"));
  const body = exportsLogs ? `export const LOGS: string = ${JSON.stringify(path.join(root, "logs"))};` : "export {};";
  fs.writeFileSync(path.join(root, "project_paths.ts"), `${body}\n`);
  return root;
}

const dated = (folder, name) => fs.readdirSync(folder).find((file) => new RegExp(`^${name}_\\d{8}\\.log$`).test(file));

test("a log name lands in the LOGS folder of the project of the calling file", posix, async (t) => {
  const root = project(t);
  const script = path.join(root, "host.mjs");
  fs.writeFileSync(script, [
    `import { initLog, log } from ${JSON.stringify(loggerUrl)};`,
    "initLog(\"named.server\", false, \"named\");",
    "log(\"from the project\", \"info\", { target: \"named\" });",
    "",
  ].join("\n"));
  await import(pathToFileURL(script).href);
  const logs = path.join(root, "logs");
  const file = dated(logs, "named\\.server");
  assert.ok(file, "the named log is in the project's LOGS folder");
  assert.match(fs.readFileSync(path.join(logs, file), "utf8"), /LOG\[from the project\]/);
});

test("options.start names the project", posix, (t) => {
  const root = project(t);
  initLog("named.start", false, "start", { start: path.join(root, "host.ts") });
  assert.ok(dated(path.join(root, "logs"), "named\\.start"));
});

test("a path script without LOGS is refused", posix, (t) => {
  const root = project(t, false);
  assert.throws(() => initLog("named.missing", false, "missing", { start: root }), /exports no LOGS folder/);
});
