"use strict";

// Loads a project's path script. It has its own entry, outside index.js, because requiring a
// file chosen at run time cannot be scanned ahead of execution: a script that does not load
// path scripts must not carry that require in its import graph.
const fs = require("node:fs");
const path = require("node:path");

const { getProjectRoot } = require("./project-root");

const PROJECT_PATHS_FILE = "project_paths.js";
// The path script of a project whose package.json sets "type": "module". There a .js file is an ES
// module, which require cannot load on the fleet's Node 18, so such a project names it .cjs.
const COMMONJS_PROJECT_PATHS_FILE = "project_paths.cjs";

// The resolved project root has no path script.
class ProjectPathsNotFound extends Error {
  constructor(message) {
    super(message);
    this.name = "ProjectPathsNotFound";
  }
}

function isFile(target) {
  return fs.existsSync(target) && !fs.statSync(target).isDirectory();
}

// The path script (<root>/project_paths.js, or <root>/project_paths.cjs in an ES module project) of
// the project that contains start. require keeps one instance per real file, so it loads once per
// project. Throws ProjectRootNotFound when no root is found and ProjectPathsNotFound when the root
// has no path script.
function loadProjectPaths(start, options = {}) {
  const root = getProjectRoot(start, options);
  const script = [PROJECT_PATHS_FILE, COMMONJS_PROJECT_PATHS_FILE]
    .map((name) => path.join(root, name))
    .find(isFile);
  if (script === undefined) {
    throw new ProjectPathsNotFound(
      `Project root '${root}' has no ${PROJECT_PATHS_FILE} (or ${COMMONJS_PROJECT_PATHS_FILE} where package.json `
      + `sets "type": "module"). Each project defines its paths in that one file at its root.`,
    );
  }
  return require(script);
}

module.exports = { PROJECT_PATHS_FILE, COMMONJS_PROJECT_PATHS_FILE, ProjectPathsNotFound, loadProjectPaths };
