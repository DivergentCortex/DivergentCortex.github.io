"use strict";

// DivergentCortex.github.io path interface, loaded by jspaths loadProjectPaths.
// The project root is the folder holding _modules; Node scripts read every anchor from here.
const { getScriptRoot, joinPath } = require("./_modules/js/jspaths");

const PROJECT_ROOT = getScriptRoot(__filename);
const LOGS = joinPath(PROJECT_ROOT, "logs");
const RUNTIME = joinPath(PROJECT_ROOT, ".runtime");
const WEB = joinPath(PROJECT_ROOT, "web");
const FOUNDATION = joinPath(PROJECT_ROOT, "foundation");

module.exports = { PROJECT_ROOT, LOGS, RUNTIME, WEB, FOUNDATION };
