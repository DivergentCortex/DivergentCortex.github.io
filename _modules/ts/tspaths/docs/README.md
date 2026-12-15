# tspaths

The TypeScript paths family. It mirrors `py/pypaths`, the reference implementation, and
both run the cases in `tests/path_cases.json` and `tests/leaf_path_list_cases.json`. Rules
and reasons live in the [pypaths API](../../../py/pypaths/docs/README.md); this page states
the TypeScript names and the places where the language makes them differ.

| TypeScript | Python | Behavior |
|---|---|---|
| `normalizePath(value)` | `normalize_path` | Either separator, then `os.path.normpath` rules: no trailing separator, a POSIX double leading separator kept |
| `joinPath(...parts)` | `join_path` | A later absolute part restarts the path (`/a`, `/b` gives `/b`); not a containment check |
| `resolvePath(...parts)` | `resolve_path` | Absolute, lexical |
| `realPath(...parts)` | `real_path` | Absolute with every existing link followed |
| `containedRealPath(root, relative)` | `contained_real_path` | Real path under root, or `null` |
| `realPathIfPresent(value)` | `real_path_if_present` | Links followed for an existing target, lexical path for an absent one |
| `projectRelativePath(target, root)` | `project_relative_path` | Strict descendant as a relative path, else `null`; lexical |
| `normalizeRelativeName(value)` | `normalize_relative_name` | Canonical `/` key that stays under a root; `TypeError` or `RangeError` |
| `leafName(value)` | `leaf_name` | Final component, `""` when there is none |
| `joinPathList(entries)` | `join_path_list` | Native delimiter; entries kept as given |
| `fileExists`, `directoryExists` | `file_exists`, `directory_exists` | `false` for anything that is not an existing path string |
| `ensureDirectory(target)` | `ensure_directory` | Creates the directory and ancestors, returns the resolved path |
| `getModuleRoot()` | `get_module_root` | Directory of this module's own files (`dist/` when compiled) |
| `getScriptRoot(path?)` | `get_script_root` | Real directory of the script; defaults to `process.argv[1]` |
| `resolveProjectRoot(start?, { registry })` | `resolve_project_root` | `{ path, source, slug, indicators }` |
| `getProjectRoot(start?, { registry })` | `get_project_root` | The root's path |
| `loadProjectPaths(start?, { registry })` | `load_project_paths` | Asynchronous: imports `<root>/project_paths.ts` once per project |
| `loadProjectPathsSync(start?, { registry })` | `load_project_paths` | Same module instance, loaded with `require`; needs a Node that requires TypeScript and ES modules |

Where Python raises `ValueError`, TypeScript throws `RangeError`. Blank path input throws
`TypeError`; surrounding whitespace is part of a filename and is kept. There is no
`add_module_path` counterpart: TypeScript reaches families through the `@modules/*` alias.

## Project roots

A registry is read only when the caller passes `options.registry`; the deepest registered
project containing the start then wins. Otherwise a root is found by its indicators: the
`_modules` link, the `README.md` and `CHANGELOG.md` symbolic links and `docs/`. The link
outweighs the other three together, and the nearest folder wins between equals.
`package.json`, `pyproject.toml` and `.git` are not indicators. No root throws
`ProjectRootNotFound`; a root without `project_paths.ts` rejects with
`ProjectPathsNotFound`. `loadProjectPaths` imports the `.ts` file natively, so the script
uses erasable TypeScript syntax only.

`loadProjectPaths`, `loadProjectPathsSync`, `ProjectPathsNotFound` and `PROJECT_PATHS_FILE` have their own entry,
`_modules/ts/tspaths/dist/load-project-paths.js`, and `index.js` does not export them. An
import chosen at run time cannot be scanned ahead of execution, so only a script that loads
a path script carries it.

## Logging

`ensureDirectory` is the one function that writes to disk, so it records through
`tslogger` on the declared target `tspaths.directories`: Verbose when the directory
exists, Info before creating it, Success after reading it back. A filesystem failure
propagates and the caller records it. No file appears until the host opens the target with
`initLog(path, false, "tspaths.directories")`.

## Building and testing

The package is ESM. Consumers import `_modules/ts/tspaths/dist/index.js`; `dist/` is
tracked. `npm test` builds it, runs `tests/paths.test.ts` and then
`node --test tests/*.test.mjs`.
