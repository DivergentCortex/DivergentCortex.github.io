"use strict";

// Path operations matching pypaths. This file has no logger dependency: jslogger is built on it.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { followLinks, osJoin, realPath, containedRealPath, realPathIfPresent } = require("./real-path");
const projectRoot = require("./project-root");
const { assertText, hasDoubleRoot, normalizeInput, normpath } = require("./text");

function normalizePath(value) {
  return normpath(normalizeInput(value));
}

// A later absolute part restarts the path, so joinPath is not a containment check. Mirrors pypaths.join_path.
function joinPath(...parts) {
  if (!parts.length) {
    throw new TypeError("joinPath requires at least one path part.");
  }

  return normpath(osJoin(parts.map((part) => normalizeInput(part))));
}

function resolvePath(...parts) {
  if (!parts.length) {
    throw new TypeError("resolvePath requires at least one path part.");
  }

  const texts = parts.map((part) => normalizeInput(part));
  const resolved = path.resolve(...texts);
  const anchor = [...texts].reverse().find((text) => path.isAbsolute(text));
  return anchor !== undefined && hasDoubleRoot(anchor) ? `/${resolved}` : resolved;
}

// A leading "~" (alone, or followed by a separator) becomes the user's home directory. "~name" is another
// user's home and is left as written, as is anything that does not start with "~". An empty or missing
// value comes back unchanged, because a setting that is not filled in is not an error.
function expandHome(value) {
  if (typeof value !== "string" || !value) {
    return value;
  }
  if (value === "~" || value.startsWith("~/") || value.startsWith("~\\")) {
    return path.join(os.homedir(), value.slice(1));
  }
  return value;
}

// Only text names a file here: a blank or non-string value is false, never the working directory.
function statOf(target) {
  if (typeof target !== "string" || target === "") return undefined;
  try {
    return fs.statSync(target);
  } catch {
    return undefined;
  }
}

function fileExists(target) {
  return statOf(target)?.isFile() ?? false;
}

function directoryExists(target) {
  return statOf(target)?.isDirectory() ?? false;
}

// The native path of an absolute target strictly below an absolute root, relative to it, or
// null for a relative argument, the root itself and anything outside it. Lexical only: no
// disk access, no symlink resolution, not a containment or authorization check. Mirrors
// pypaths.project_relative_path.
function projectRelativePath(target, root) {
  if (typeof target !== "string" || typeof root !== "string") {
    throw new TypeError("Target and project root must be strings.");
  }
  const normalizedTarget = normpath(target);
  const normalizedRoot = normpath(root);
  if (!path.isAbsolute(normalizedTarget) || !path.isAbsolute(normalizedRoot)) return null;
  const relative = path.relative(normalizedRoot, normalizedTarget);
  if (relative === "" || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return null;
  }
  return relative;
}

// Create the directory and any missing ancestors, and return its resolved path. An existing
// directory is left alone. A failure from the filesystem propagates to the caller, which owns
// the error record.
function ensureDirectory(target) {
  const resolved = resolvePath(target);
  fs.mkdirSync(resolved, { recursive: true });
  return resolved;
}

// Final component of a path under native rules, without touching disk. Mirrors
// pypaths.leaf_name: a trailing separator and "." segments are ignored; "", ".", a bare root
// and a UNC share root give ""; ".." as the last segment stays "..". Nothing is trimmed or
// translated. The empty string is valid; a non-string throws TypeError.
function leafName(value) {
  if (typeof value !== "string") {
    throw new TypeError(`Path must be a string, got ${value === null ? "null" : typeof value}.`);
  }
  const rest = value.slice(path.parse(value).root.length);
  const segments = rest.split(path.sep === "\\" ? /[\\/]+/ : /\/+/).filter((part) => part !== "" && part !== ".");
  return segments.length ? segments[segments.length - 1] : "";
}

// Canonical form of a relative name that must stay under some root, without touching disk:
// either separator splits segments, empty and "." segments are dropped and the rest join
// with "/". A rooted name, a drive-lettered name, any ".." segment or a name with no segment
// left throws RangeError; a non-string, a blank value or a NUL character throws TypeError.
// Symlinks are not resolved. Mirrors pypaths.normalize_relative_name.
function normalizeRelativeName(value) {
  if (typeof value !== "string") {
    throw new TypeError(`Relative name must be a string, got ${value === null ? "null" : typeof value}.`);
  }
  if (!value.trim()) {
    throw new TypeError("Relative name cannot be empty.");
  }
  if (value.includes("\0")) {
    throw new TypeError("Relative name cannot contain a NUL character.");
  }
  const segments = value.split(/[\\/]+/).filter((part) => part !== "" && part !== ".");
  if (/^[\\/]/.test(value) || /^[A-Za-z]:/.test(value) || segments.includes("..") || segments.length === 0) {
    throw new RangeError(`Relative name must stay under its root: ${JSON.stringify(value)}`);
  }
  return segments.join("/");
}

// Join path entries with the native delimiter into one path-list string. Mirrors
// pypaths.join_path_list. Entries are kept exactly as given. An empty array returns "". A
// non-array, a non-string entry or a blank entry throws TypeError; an entry containing the
// delimiter or a NUL character throws RangeError, because it would split or truncate.
function joinPathList(entries) {
  if (!Array.isArray(entries)) {
    throw new TypeError("entries must be an array of path strings.");
  }
  const delimiter = path.delimiter;
  for (const entry of entries) {
    if (typeof entry !== "string") {
      throw new TypeError(`Path list entry must be a string, got ${entry === null ? "null" : typeof entry}.`);
    }
    if (!entry.trim()) {
      throw new TypeError("Path list entry cannot be empty.");
    }
    if (entry.includes(delimiter)) {
      throw new RangeError(`Path list entry contains the delimiter '${delimiter}': ${JSON.stringify(entry)}`);
    }
    if (entry.includes("\0")) {
      throw new RangeError(`Path list entry contains a NUL character: ${JSON.stringify(entry)}`);
    }
  }
  return entries.join(delimiter);
}

function getModuleRoot() {
  return normalizePath(__dirname);
}

// Directory of the script, symlinks resolved. Defaults to the running script, then this file.
function getScriptRoot(scriptPath) {
  const candidate = scriptPath === undefined || scriptPath === null
    ? process.argv[1] || __filename
    : assertText(scriptPath);
  return normpath(path.dirname(followLinks(candidate)));
}

module.exports = {
  ...projectRoot,
  normalizePath,
  joinPath,
  resolvePath,
  expandHome,
  fileExists,
  directoryExists,
  ensureDirectory,
  getModuleRoot,
  getScriptRoot,
  realPath,
  containedRealPath,
  realPathIfPresent,
  projectRelativePath,
  leafName,
  normalizeRelativeName,
  joinPathList,
};
