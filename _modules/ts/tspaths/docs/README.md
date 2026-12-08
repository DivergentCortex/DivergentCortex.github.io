# tspaths

Canonical TS path helpers: normalizePath, joinPath, resolvePath, fileExists,
directoryExists, ensureDirectory, getModuleRoot, getScriptRoot and getProjectRoot.

`getProjectRoot(start?: unknown): string` (parity with `sh/shpaths`
`get_project_root`; contract in `docs/architecture/paths-contract.md`) returns the
nearest enclosing directory, the starting directory and the filesystem root included,
that holds any existing marker: `_modules`, `package.json`, `pyproject.toml`, `.git`,
`docs/CHANGELOG.md` or `CHANGELOG.md`. A nested project wins over its parent, and a
dangling symlink does not count. An existing directory start begins there; any other
path begins at its parent; relative paths resolve against the working directory. With
no argument the search starts from `process.argv[1]` when it exists (its parent for a
file), else the working directory. Resolution is lexical (no symlink is resolved) and
read-only. Empty, whitespace-only or `null` input, or a search that finds no marker,
throws a plain `Error` stating the failure and the recovery. No logger is used.

`realPathIfPresent(value: unknown): string` resolves symlinks for an existing
file or directory. An absent target (ENOENT or ENOTDIR) returns the lexical
absolute path, including when an existing parent is a symlink. Non-string or
empty input throws TypeError; other filesystem failures, including symlink
loops, propagate. Input is not trimmed or separator-translated. This is not a
containment or race-safety guarantee. It is a named ESM export from both existing
dist entries, with implementation in src/real-path.ts. This read-only operation writes
no log record; callers log at their operational boundary. Python real_path resolves
existing parents even for missing targets, so that absent-target contract is deliberately
not claimed as parity.

Plain Node ESM can import `{ realPathIfPresent }` from the project-relative
`./_modules/ts/tspaths/dist/index.js` without a TS transform. Run the cross-family
`tests/path-capabilities.test.mjs` via axon_run_script from the modules root.

`ensureDirectory(target: unknown): string` creates the directory and any missing
ancestors and returns the resolved path. It is the one function here that mutates the
disk, so it writes records through the canonical `tslogger` on the declared target
`tspaths.directories`: Verbose when the directory already exists, Info before it
creates one (naming the path), Success after reading the directory back. A filesystem
failure (a file in the way, a permission refusal) propagates unchanged and the caller
owns its error record. The target is declared with `declareTarget`, so records are
dropped and no file appears until the host opens it, for example
`initLog(path, false, "tspaths.directories")`. The compiled entries therefore import
`../../tslogger/dist/index.js`, which resolves because the families sit side by side
under `ts/`, as in the vendored `@modules/*` layout.

Native leaf and path-list APIs (leaf and join mirror `pypaths.leaf_name` and
`join_path_list`), all without disk access:

- `leafName(value: string): string`: final path component under native rules,
  equal to Python `Path(value).name`. Trailing separators and `.` segments are
  ignored, so `"/repo/app/"` and `"/repo/app/."` give `"app"`; `""`, `"."`, a bare
  root such as `"/"` or `"C:\\"` and a UNC share root give `""`; a last segment of
  `".."` stays `".."`. Nothing is trimmed or translated: spaces, `:17` locators and
  POSIX backslashes remain filename text. The empty string is valid here, unlike the
  other path functions. A non-string throws `TypeError`. This replaces direct
  `path.basename`, which returns `"."` for `"."` and `"a/."`.
- `joinPathList(entries: readonly string[]): string`: joins entries with the native
  delimiter (`path.delimiter`, read from `node:path` directly; there is no separate
  delimiter export) exactly as given (no trim, normalization, absolute-path conversion or
  disk check; duplicates and relative entries stay). An empty array returns `""`. A
  non-array, a non-string entry, or an empty or whitespace-only entry (a path list
  reads it as the current directory) throws `TypeError`; an entry containing the
  delimiter or a NUL character throws `RangeError`, because it would split or truncate.
- `isAbsolutePath(value: unknown): boolean`: native absoluteness (`path.isAbsolute`), no
  disk access; a trailing separator does not change the answer. Blank input throws
  `TypeError`.
- `normalizeRelativeName(value: string): string` (TypeScript only so far; no
  `pypaths` mirror yet): canonical key for a name that must stay under a root. Either
  separator splits segments, empty and `.` segments are dropped, the rest joins with
  `"/"` (`"./sub//b.json"` and `"sub\\b.json"` give `"sub/b.json"`). A rooted name, a
  drive-lettered name, any `..` segment, or a name with no segment left throws
  `RangeError`; a non-string, blank value or NUL throws `TypeError`. Symlinks are not
  resolved. The result is safe for `joinPath(root, name)`.
- Shared cases live in `tests/leaf_path_list_cases.json`; `tests/paths.test.ts` and
  `py/pypaths/tests/test_path_list.py` both run them. The TypeScript run applies the
  POSIX cases only when `path.sep` is `/`.
- These functions live in `src/paths.ts` and ship through the existing `dist/paths.js` and
  `dist/index.js`; the package `exports` map is unchanged.

Import compiled JS/declarations from `_modules/ts/tspaths/dist/index.js` for
rootDir-limited consumers. The package is ESM (`"type": "module"`); the output is ESM and
`getModuleRoot()` derives its directory from `import.meta.url`, because `__dirname` does
not exist in ESM (the bare `__dirname` form throws ReferenceError). It returns
the directory of the module's own files: `dist/` when compiled, `src/` from source.

Run `npm ci && npm test`. It builds `src/` into `dist/`, compiles `tests/paths.test.ts`
with `tsconfig.tests.json` (its `rootDirs` resolve `../paths.js` to the built
declaration) and runs the inherited suite, which checks directory/file operations,
separator normalization, blank rejection, literal filename spaces and both root APIs,
then runs `node --test tests/*.test.mjs`, which reads the `tspaths.directories` log
file for new, existing and blocked directories. Source consumers import `src/index.ts`
and its explicit .js re-export.
