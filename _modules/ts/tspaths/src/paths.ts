import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";
import { declareTarget, log } from "../../tslogger/dist/index.js";
import { followLinks, osJoin, realPathIfPresent, realPath, containedRealPath } from "./real-path.js";
import { getProjectRoot, resolveProjectRoot, ProjectRootNotFound } from "./project-root.js";
import { assertText, hasDoubleRoot, normalizeInput, normpath, type PathInput } from "./text.js";
export type { PathInput } from "./text.js";
export type { ProjectRoot, ProjectRootOptions } from "./project-root.js";

// The host that opens this target (initLog(path, false, "tspaths.directories")) decides where
// directory records land; until it does, the records are dropped and no log file is created.
const DIRECTORY_LOG_TARGET = "tspaths.directories";
declareTarget(DIRECTORY_LOG_TARGET);

function normalizePath(value: PathInput): string {
  return normpath(normalizeInput(value));
}

// A later absolute part restarts the path, so joinPath is not a containment check. Mirrors pypaths.join_path.
function joinPath(...parts: PathInput[]): string {
  if (!parts.length) {
    throw new TypeError("joinPath requires at least one path part.");
  }

  return normpath(osJoin(parts.map((part) => normalizeInput(part))));
}

function resolvePath(...parts: PathInput[]): string {
  if (!parts.length) {
    throw new TypeError("resolvePath requires at least one path part.");
  }

  const texts = parts.map((part) => normalizeInput(part));
  const resolved = path.resolve(...texts);
  const anchor = [...texts].reverse().find((text) => path.isAbsolute(text));
  return anchor !== undefined && hasDoubleRoot(anchor) ? `/${resolved}` : resolved;
}

// Only text names a file here: a blank or non-string value is false, never the working directory.
function statOf(target: PathInput): fs.Stats | undefined {
  if (typeof target !== "string" || target === "") return undefined;
  try {
    return fs.statSync(target);
  } catch {
    return undefined;
  }
}

function fileExists(target: PathInput): boolean {
  return statOf(target)?.isFile() ?? false;
}

function directoryExists(target: PathInput): boolean {
  return statOf(target)?.isDirectory() ?? false;
}

/**
 * The native path of an absolute target strictly below an absolute root, relative to it, or
 * null for a relative argument, the root itself and anything outside it. Lexical only: no
 * disk access, no symlink resolution, not a containment or authorization check. Mirrors
 * pypaths.project_relative_path.
 */
function projectRelativePath(target: string, projectRoot: string): string | null {
  if (typeof target !== "string" || typeof projectRoot !== "string") {
    throw new TypeError("Target and project root must be strings.");
  }
  const normalizedTarget = normpath(target);
  const normalizedRoot = normpath(projectRoot);
  if (!path.isAbsolute(normalizedTarget) || !path.isAbsolute(normalizedRoot)) return null;
  const relative = path.relative(normalizedRoot, normalizedTarget);
  if (relative === "" || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return null;
  }
  return relative;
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

/** Directory of the script, symlinks resolved. Defaults to the running script, then this file. */
function getScriptRoot(scriptPath?: PathInput): string {
  const candidate = scriptPath === undefined || scriptPath === null
    ? process.argv[1] || fileURLToPath(import.meta.url)
    : assertText(scriptPath);
  return normpath(path.dirname(followLinks(candidate)));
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
  resolveProjectRoot,
  ProjectRootNotFound,
  realPath,
  containedRealPath,
  realPathIfPresent,
  projectRelativePath,
  leafName,
  normalizeRelativeName,
  joinPathList,
};
