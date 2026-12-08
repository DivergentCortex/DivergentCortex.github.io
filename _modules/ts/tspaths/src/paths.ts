import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";
import { declareTarget, log } from "../../tslogger/dist/index.js";
export { realPathIfPresent } from "./real-path.js";

declare const process: { argv: string[]; cwd(): string };

// The host that opens this target (initLog(path, false, "tspaths.directories")) decides where
// directory records land; until it does, the records are dropped and no log file is created.
const DIRECTORY_LOG_TARGET = "tspaths.directories";
declareTarget(DIRECTORY_LOG_TARGET);

export type PathInput = unknown;

function assertText(value: PathInput, label = "Path"): string {
  if (value === null || value === undefined) {
    throw new TypeError(`${label} cannot be empty.`);
  }

  const text = String(value);
  if (!text.trim()) {
    throw new TypeError(`${label} cannot be empty.`);
  }

  return text;
}

function normalizeInput(value: PathInput): string {
  return assertText(value).replace(/[\\/]+/g, path.sep);
}

function normalizePath(value: PathInput): string {
  return path.normalize(normalizeInput(value));
}

function joinPath(...parts: PathInput[]): string {
  if (!parts.length) {
    throw new TypeError("joinPath requires at least one path part.");
  }

  return path.normalize(path.join(...parts.map((part) => normalizeInput(part))));
}

function resolvePath(...parts: PathInput[]): string {
  if (!parts.length) {
    throw new TypeError("resolvePath requires at least one path part.");
  }

  return path.normalize(path.resolve(...parts.map((part) => normalizeInput(part))));
}

function fileExists(target: PathInput): boolean {
  try {
    return fs.existsSync(String(target)) && fs.statSync(String(target)).isFile();
  } catch {
    return false;
  }
}

function directoryExists(target: PathInput): boolean {
  try {
    return fs.existsSync(String(target)) && fs.statSync(String(target)).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Create the directory and any missing ancestors, and return its resolved path. An existing
 * directory is left alone. A failure from the filesystem (a file in the way, a permission
 * refusal) propagates to the caller, which owns the error record; the intent line written
 * before the attempt names the path it concerned.
 */
function ensureDirectory(target: PathInput): string {
  const resolved = resolvePath(target);
  if (directoryExists(resolved)) {
    log(`Directory already present, nothing created: path=${resolved}`, "verbose", { target: DIRECTORY_LOG_TARGET });
    return resolved;
  }
  log(`Creating directory and any missing ancestors: path=${resolved}`, "info", { target: DIRECTORY_LOG_TARGET });
  fs.mkdirSync(resolved, { recursive: true });
  if (!directoryExists(resolved)) {
    throw new Error(`ensureDirectory: ${resolved} is not a directory after creation.`);
  }
  log(`Directory created: path=${resolved}`, "success", { target: DIRECTORY_LOG_TARGET });
  return resolved;
}

/**
 * Final component of a path under native rules, without touching disk. Mirrors
 * pypaths.leaf_name (Path(value).name): a trailing separator and "." segments are
 * ignored, so "/repo/app/" and "/repo/app/." give "app"; "", ".", a bare root such as
 * "/" or "C:\\", and a UNC share root give ""; ".." as the last segment stays "..".
 * Nothing is trimmed or translated, so spaces, ":17" and POSIX backslashes stay filename
 * text. Unlike the other path functions the empty string is valid. A non-string throws
 * TypeError.
 */
function leafName(value: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`Path must be a string, got ${value === null ? "null" : typeof value}.`);
  }
  const rest = value.slice(path.parse(value).root.length);
  const segments = rest.split(path.sep === "\\" ? /[\\/]+/ : /\/+/).filter((part) => part !== "" && part !== ".");
  return segments.length ? segments[segments.length - 1] : "";
}

/**
 * True when the path is absolute under native rules, without touching disk. A trailing
 * separator does not change the answer. Empty or whitespace-only input throws TypeError,
 * like the other path functions.
 */
function isAbsolutePath(value: PathInput): boolean {
  return path.isAbsolute(assertText(value));
}

/**
 * Canonical form of a relative name that must stay under some root, without touching
 * disk: either separator splits segments, empty and "." segments are dropped, and the
 * result joins the rest with "/" so the same name gives the same key on every platform
 * ("./sub//b.json" and "sub\\b.json" both give "sub/b.json"). Spaces inside a segment are
 * kept. Confinement is rejected, not repaired: a rooted name ("/x", "\\x"), a drive-lettered
 * name ("C:x"), any ".." segment, or a name with no segment left throws RangeError; a
 * non-string, an empty or whitespace-only value, or a NUL character throws TypeError. The
 * result is safe to pass to joinPath(root, name) and stays under root. Symlinks are not
 * resolved, so a link inside the root can still point out of it.
 */
function normalizeRelativeName(value: string): string {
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

/**
 * Join path entries with the native delimiter (path.delimiter, which callers read from
 * node:path directly) into one path-list string. Mirrors pypaths.join_path_list. Entries
 * are kept exactly as given: nothing is trimmed, normalized, made absolute or checked on
 * disk, and duplicates and relative entries stay.
 * An empty array returns "". Ambiguous input is rejected, not repaired: a non-array, a
 * non-string entry, or an empty or whitespace-only entry (a path list reads it as the
 * current directory) throws TypeError; an entry containing the delimiter or a NUL
 * character throws RangeError, because it would split or truncate.
 */
function joinPathList(entries: readonly string[]): string {
  if (!Array.isArray(entries)) {
    throw new TypeError("entries must be an array of path strings.");
  }
  const delimiter = path.delimiter;
  const parts: string[] = [];
  for (const entry of entries as readonly unknown[]) {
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
    parts.push(entry);
  }
  return parts.join(delimiter);
}

/**
 * Directory holding this module's own files (dist/ when compiled, src/ from
 * source). The package is ESM, where __dirname does not exist, so the location comes from
 * import.meta.url. This is the one place that may do so: it is the canonical paths module.
 */
function getModuleRoot(): string {
  return normalizePath(path.dirname(fileURLToPath(import.meta.url)));
}

function getScriptRoot(scriptPath: PathInput = process.argv[1]): string {
  if (!scriptPath) {
    return getModuleRoot();
  }

  return normalizePath(path.dirname(resolvePath(scriptPath)));
}

const PROJECT_MARKERS = ["_modules", "package.json", "pyproject.toml", ".git", path.join("docs", "CHANGELOG.md"), "CHANGELOG.md"];

function hasProjectMarker(directory: string): boolean {
  return PROJECT_MARKERS.some((marker) => fs.existsSync(path.join(directory, marker)));
}

function searchStartDirectory(candidate: PathInput): string {
  const resolved = resolvePath(candidate);
  return directoryExists(resolved) ? resolved : path.dirname(resolved);
}

/**
 * Nearest enclosing project root: the closest directory, the starting one and the
 * filesystem root included, holding any existing marker (_modules, package.json,
 * pyproject.toml, .git, docs/CHANGELOG.md or CHANGELOG.md). A nested project wins over
 * its parent, and a dangling symlink does not count as a marker. Mirrors shpaths
 * get_project_root.
 *
 * An existing directory start begins there; any other path begins at its parent.
 * Relative paths resolve against the working directory. With no argument the search
 * starts from process.argv[1] when it exists (its parent for a file), else the working
 * directory. Resolution is lexical: no symlink is resolved, and the search only reads
 * filesystem metadata. Empty or whitespace-only input, or a search that finds no
 * marker, throws an Error naming the failure and the recovery.
 */
function getProjectRoot(start?: PathInput): string {
  let startDir: string;
  if (start !== undefined) {
    if (start === null || !String(start).trim()) {
      throw new Error("getProjectRoot: path cannot be empty. Supply a valid, non-empty filesystem path.");
    }
    startDir = searchStartDirectory(start);
  } else if (process.argv[1] && fs.existsSync(process.argv[1])) {
    startDir = searchStartDirectory(process.argv[1]);
  } else {
    startDir = resolvePath(process.cwd());
  }

  let current = startDir;
  for (;;) {
    if (hasProjectMarker(current)) {
      return normalizePath(current);
    }
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    current = parent;
  }

  throw new Error(
    `getProjectRoot: failed to locate project root from '${startDir}'. No project markers (${PROJECT_MARKERS.join(", ")}) found. Run from within a project or provide an explicit path.`,
  );
}

export {
  normalizePath,
  joinPath,
  resolvePath,
  fileExists,
  directoryExists,
  ensureDirectory,
  getModuleRoot,
  getScriptRoot,
  getProjectRoot,
  leafName,
  isAbsolutePath,
  normalizeRelativeName,
  joinPathList,
};
