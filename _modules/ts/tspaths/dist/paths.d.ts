export { realPathIfPresent } from "./real-path.js";
export type PathInput = unknown;
declare function normalizePath(value: PathInput): string;
declare function joinPath(...parts: PathInput[]): string;
declare function resolvePath(...parts: PathInput[]): string;
declare function fileExists(target: PathInput): boolean;
declare function directoryExists(target: PathInput): boolean;
/**
 * Create the directory and any missing ancestors, and return its resolved path. An existing
 * directory is left alone. A failure from the filesystem (a file in the way, a permission
 * refusal) propagates to the caller, which owns the error record; the intent line written
 * before the attempt names the path it concerned.
 */
declare function ensureDirectory(target: PathInput): string;
/**
 * Final component of a path under native rules, without touching disk. Mirrors
 * pypaths.leaf_name (Path(value).name): a trailing separator and "." segments are
 * ignored, so "/repo/app/" and "/repo/app/." give "app"; "", ".", a bare root such as
 * "/" or "C:\\", and a UNC share root give ""; ".." as the last segment stays "..".
 * Nothing is trimmed or translated, so spaces, ":17" and POSIX backslashes stay filename
 * text. Unlike the other path functions the empty string is valid. A non-string throws
 * TypeError.
 */
declare function leafName(value: string): string;
/**
 * True when the path is absolute under native rules, without touching disk. A trailing
 * separator does not change the answer. Empty or whitespace-only input throws TypeError,
 * like the other path functions.
 */
declare function isAbsolutePath(value: PathInput): boolean;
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
declare function normalizeRelativeName(value: string): string;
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
declare function joinPathList(entries: readonly string[]): string;
/**
 * Directory holding this module's own files (dist/ when compiled, src/ from
 * source). The package is ESM, where __dirname does not exist, so the location comes from
 * import.meta.url. This is the one place that may do so: it is the canonical paths module.
 */
declare function getModuleRoot(): string;
declare function getScriptRoot(scriptPath?: PathInput): string;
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
declare function getProjectRoot(start?: PathInput): string;
export { normalizePath, joinPath, resolvePath, fileExists, directoryExists, ensureDirectory, getModuleRoot, getScriptRoot, getProjectRoot, leafName, isAbsolutePath, normalizeRelativeName, joinPathList, };
