"use strict";

const fs = require("node:fs");
const os = require("node:os");
const { joinPath, resolvePath, ensureDirectory, fileExists } = require("../paths");
const { initLog, log } = require("../../jslogger");

initLog(joinPath(fs.mkdtempSync(joinPath(os.tmpdir(), "modules-alias-log-")), "tool.modules.alias.fixture.log"));

function createConsumerFixture(packaged) {
  const sourceRoot = resolvePath(process.cwd());
  const destinationRoot = os.tmpdir();
  let root;
  log(`CommonJS consumer fixture creation requested (packaged=${packaged}, source=${JSON.stringify(sourceRoot)}, destination=${JSON.stringify(destinationRoot)})`, "verbose");
  try {
    if (!fileExists(joinPath(sourceRoot, "js", "jspaths", "bootstrap.js"))) {
      throw new Error("Run alias tests from the modules project root.");
    }
    root = fs.mkdtempSync(joinPath(destinationRoot, "modules-commonjs-"));
    if (packaged) {
      ensureDirectory(joinPath(root, "_modules"));
      for (const family of ["jspaths", "jslogger", "jsdates", "jsconfig", "jsvalidate"]) {
        const destination = ensureDirectory(joinPath(root, "_modules", "js", family));
        for (const name of fs.readdirSync(joinPath(sourceRoot, "js", family))) {
          const source = joinPath(sourceRoot, "js", family, name);
          if (fileExists(source) && (name.endsWith(".js") || name === "package.json")) {
            fs.copyFileSync(source, joinPath(destination, name));
          }
        }
      }
    } else {
      fs.symlinkSync(sourceRoot, joinPath(root, "_modules"), "dir");
    }
    log(`CommonJS consumer fixture creation completed (packaged=${packaged}, source=${JSON.stringify(sourceRoot)}, root=${JSON.stringify(root)}, bridge=${JSON.stringify(joinPath(root, "_modules"))})`, "verbose");
    return { root };
  } catch (error) {
    log(`CommonJS consumer fixture creation failed (packaged=${packaged}, source=${JSON.stringify(sourceRoot)}, destination=${JSON.stringify(destinationRoot)}, root=${JSON.stringify(root)}, error_type=${JSON.stringify(error.name)}, error_code=${JSON.stringify(error.code)}, error=${JSON.stringify(error.message)})`, "error");
    throw error;
  }
}

module.exports = { createConsumerFixture };
