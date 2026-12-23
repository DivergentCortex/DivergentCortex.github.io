# jspaths

The canonical JavaScript paths family. It mirrors `py/pypaths`, the reference implementation, and
runs the cases in `ts/tspaths/tests/path_cases.json` that pypaths and tspaths run. Rules and reasons
live in the [pypaths API](../../../py/pypaths/docs/README.md); this page states the JavaScript names
and the places where the language makes them differ.

Import: `require("../_modules/js/jspaths")` through the project's `_modules` link, or
`require("@modules/jspaths")` after the bootstrap below.

| JavaScript | Python | Behavior |
|---|---|---|
| `normalizePath(value)` | `normalize_path` | Either separator, then `os.path.normpath` rules: no trailing separator, a POSIX double leading separator kept |
| `joinPath(...parts)` | `join_path` | A later absolute part restarts the path (`/a`, `/b` gives `/b`); not a containment check |
| `resolvePath(...parts)` | `resolve_path` | Absolute, lexical |
| `realPath(...parts)` | `real_path` | Absolute with every existing link followed; an absent target is not an error |
| `containedRealPath(root, relative)` | `contained_real_path` | Real path under root, or `null` |
| `realPathIfPresent(value)` | `real_path_if_present` | Links followed for an existing target, lexical path for an absent one |
| `projectRelativePath(target, root)` | `project_relative_path` | Strict descendant as a relative path, else `null`; lexical |
| `normalizeRelativeName(value)` | `normalize_relative_name` | Canonical `/` key that stays under a root; `TypeError` or `RangeError` |
| `leafName(value)` | `leaf_name` | Final component, `""` when there is none |
| `joinPathList(entries)` | `join_path_list` | Native delimiter; entries kept as given |
| `fileExists`, `directoryExists` | `file_exists`, `directory_exists` | `false` for anything that is not an existing path string |
| `ensureDirectory(target)` | `ensure_directory` | Creates the directory and ancestors, returns the resolved path |
| `getModuleRoot()` | `get_module_root` | Directory of this module's own files |
| `getScriptRoot(path?)` | `get_script_root` | Real directory of the script; defaults to `process.argv[1]` |
| `resolveProjectRoot(start?, { registry })` | `resolve_project_root` | `{ path, source, slug, indicators }` |
| `getProjectRoot(start?, { registry })` | `get_project_root` | The root's path |
| `loadProjectPaths(start?, { registry })` | `load_project_paths` | Its own entry: requires `<root>/project_paths.js` (or `project_paths.cjs` in an ES module project) once per project |

Where Python raises `ValueError`, JavaScript throws `RangeError`. Blank path input throws
`TypeError`; surrounding whitespace is part of a filename and is kept. There is no
`add_module_path` counterpart: the `@modules/*` alias below does that work.

`expandHome(value)` has no Python counterpart, because Node has no `os.path.expanduser`. It turns a
leading `~` (alone, or followed by `/` or `\`) into the user's home directory. `~name` and values that
do not start with `~` are returned as written; an empty or non-string value is returned unchanged.

Ordinary path operations (`path.isAbsolute`, `path.sep`, `path.dirname`, `path.basename`,
`path.posix`) are called on `node:path` directly. These primitives have no logger dependency, because
`jslogger` is built on them; the calling operation owns intent, result and failure records.

## Project roots

A registry is read only when the caller passes `options.registry`; the deepest registered
project containing the start then wins. Otherwise a root is found by its indicators: the
`_modules` link, the `README.md` and `CHANGELOG.md` symbolic links and `docs/`. The link
outweighs the other three together, and the nearest folder wins between equals. No root
throws `ProjectRootNotFound`.

`loadProjectPaths`, `ProjectPathsNotFound`, `PROJECT_PATHS_FILE` and `COMMONJS_PROJECT_PATHS_FILE`
come from `require("../_modules/js/jspaths/load-project-paths")` and are not exported by `index.js`.
A file required at run time cannot be scanned ahead of execution, so only a script that loads a path
script carries it. The path script is `<root>/project_paths.js`. A project whose `package.json` sets
`"type": "module"` names it `project_paths.cjs` instead, because there a `.js` file is an ES module and
`require` cannot load one on Node 18; `project_paths.js` wins when a root carries both. A root with
neither throws `ProjectPathsNotFound`.

## CommonJS alias bootstrap

`registerModuleAlias(projectRoot)` installs the canonical process-wide
`@modules/*` mapping to `projectRoot/_modules/js/*`. The required argument is
an absolute project-root string; the return value is that absolute JavaScript
bridge directory. No root is inferred by walking from a module file.

For a project-root extension.js, perform this once before any alias import:

```javascript
const paths = require("./_modules/js/jspaths");
const { initLog } = require("./_modules/js/jslogger");

initLog(paths.joinPath(__dirname, "logs", "srv.startup.log"));
paths.registerModuleAlias(__dirname);

const { getEnvInteger } = require("@modules/jsconfig");
const { requirePositiveInteger } = require("@modules/jsvalidate");
const threshold = requirePositiveInteger(getEnvInteger("STAGING_THRESHOLD", 100));
```

The two bridge imports above are the one-time bootstrap, not application-local
resolver code. Application modules thereafter use native require through the
single alias. Initialize jslogger first so installation and resolution records
share the host startup target, logs/srv.startup_YYYYMMDD.log. The logger owns the
date suffix and rotation. This function never initializes or changes that target.

Repeated registration for the same normalized root reuses the installed hook.
A different root or replaced resolver throws ERR_MODULE_ALIAS_CONFLICT.
This includes a third-party wrapper installed after registration, even if it
chains to the original hook; reuse deliberately checks hook ownership.
A missing _modules/js directory throws MODULE_NOT_FOUND; invalid root types or
relative roots throw TypeError. If the registry write fails, the prior resolver is
restored, a registration failed record is logged and no completed (reused=false)
record exists. The completed record is written after the registry write; a logger
fault at that point leaves the hook installed, propagates the logger error, and a
retry returns reused=true. A logger fault during a resolution fails that require and
is logged as a resolution failure.
Requests with empty, dot, parent, backslash or non-name segments are rejected
with MODULE_NOT_FOUND. Missing families retain native MODULE_NOT_FOUND errors.
Unrelated builtins, packages, relative imports, resolution options and error
objects delegate to the original resolver. Family subpaths are supported.
Only CommonJS require/require.resolve is covered, not ESM import.

There is deliberately one immutable registration per Node process, shared by
separately loaded copies through a symbol on node:module. Register before the
first alias load. It lasts for the process lifetime; consumers sharing a process
must agree on one bridge root. The bridge can be the sole whole-repository
symlink in a working project or materialized files in a packaged distribution.
Path-name checks are import hygiene, not a filesystem sandbox.

Runtime target: Node 20.9-era CommonJS and newer. This implementation uses
Module._resolveFilename, an internal Node API present in the
[Node 20.9 source](https://github.com/nodejs/node/blob/v20.9.0/lib/internal/modules/cjs/loader.js).
It does not require newer registerHooks APIs or any external package.
Execution here is proven on Node 22.21.0, not yet in VS Code 1.90's extension
host. The Local Commit owner verifies its actual supported host runtime.

## Verification

`npm test` in `js/jspaths` runs every `tests/*.test.js` from the modules project root. The
bootstrap tests perform literal native alias imports against linked and materialized
temporary fixtures, verify delegated behavior and failure paths, and exercise
installation rollback. The materialized fixture covers the participating
JavaScript families; it is not proof of the full repository packager.
Every suite and the fixture helper open their log target in a fresh mkdtemp directory
under the OS temp directory, so simultaneous runs never share a log file.
No transpilation step is required.
