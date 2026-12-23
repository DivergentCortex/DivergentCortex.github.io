# Paths Module Technical Contract

`cortex-toolbox:module-standards` owns fleet path/consumption policy and
`cortex-toolbox:logging-standards` governs log destinations. This document
specifies the paths family's API responsibilities and platform semantics.
A listed conceptual capability is not a claim of implemented language parity;
inspect the actual entry/export before use.

## Purpose

The paths family exists to make filesystem handling consistent across the fleet.
It should remove ambiguity around roots, joins, normalization, and existence checks.

## Why Paths Are A Standard

Every project needs to know where it is running from, where related files live, and how to safely build paths.
If each repo handles those details differently, bugs show up in config loading, logging, scripts, and cleanup.
A shared paths contract keeps the base behavior consistent.

## Canonical Paths Behavior

The paths family should provide:
- script root detection
- repo or module root detection
- join helpers
- normalize helpers
- file existence checks
- directory existence checks
- ensure directory helpers
- safe path resolution helpers

## Core Expectations

### The family should be consistent
The same conceptual path operations should exist in every supported language.

### The family should be conservative
Path logic should prefer obvious, predictable behavior over clever shortcuts.

### The family should be portable
A module should work as a drop-in utility in a new project without rewriting its assumptions.

## Recommended Function Themes

Names can vary by language, but the conceptual responsibilities should remain aligned:
- script root
- module root
- repo root
- join path
- normalize path
- file exists
- directory exists
- ensure directory

## Shell Project Root Discovery

Shell `get_project_root [--registry FILE] [path]`, loaded by `sh/shpaths/index.sh`,
follows the project root contract in the next section.

The optional `path` is a filesystem-path string. An existing directory starts the
search there; any other path starts at its parent. Relative paths resolve against
the working directory. With no argument, discovery starts from the existing `$0`
path (its parent for a file), or the working directory when `$0` is absent or does
not exist. Resolution normalizes separators and dot segments lexically; it does
not resolve symlinks or provide a filesystem authorization boundary.

Success prints the normalized absolute root to stdout and returns 0. Empty or
whitespace-only input, or a search that finds no root, prints nothing to stdout,
explains the failure on stderr, and returns 1. Discovery reads
filesystem metadata and does not create directories.

The discovery and failure-stream assertions live in
`sh/shpaths/tests/test_paths.sh`. Consumers source the canonical family through
their project-root `_modules` link; already sourced shells must source the updated
family in a fresh process to receive it. This documents source behavior and does
not certify consumer activation.

## Project Root And Project Path Script

Every language resolves roots this way. Python implements it in `py/pypaths/project_root.py`, TypeScript in
`ts/tspaths/src/project-root.ts`, JavaScript in `js/jspaths/project-root.js`, shell in
`sh/shpaths/paths.sh` and PowerShell in `ps/pspaths/project-root.ps1`.

1. A registry is read only when the caller passes one; the paths families know no
   registry of their own. The registered project whose path contains the caller is then
   the root, and the deepest registered project wins where they nest.
2. Otherwise a project is discovered from filesystem indicators: the `_modules` link, the
   `README.md` and `CHANGELOG.md` symbolic links at the root, and the `docs/` folder.
3. Discovery accounts for nesting. A component inside a project can carry its own
   README, CHANGELOG and `docs/`, so the `_modules` link outweighs those three together,
   and the nearest folder wins between equals.
4. Each project has one path script at its root, `project_paths.py` for Python,
   `project_paths.ts` for TypeScript, `project_paths.js` for JavaScript (`project_paths.cjs`
   in a project whose `package.json` sets `"type": "module"`, where `require` cannot load a `.js` file),
   `project_paths.sh` for Shell and `project_paths.ps1` for PowerShell, that names where its own things live. Components read
   their paths from it and do not work out locations themselves. The paths family loads it
   (`pypaths.load_project_paths`, `loadProjectPaths` from the `load-project-paths` entry of
   `tspaths` and `jspaths`, `shpaths` `load_project_paths [path]`, `pspaths`
   `Import-ProjectPaths`); the project defines it.
   The TypeScript and JavaScript loaders are separate entries because a file imported at
   run time cannot be scanned ahead of execution.
5. A logger takes a log name and asks the paths family for the project's log folder.
   `pylogger` uses `pypaths.load_project_paths`, `shlogger` uses `shpaths load_project_paths`,
   `tslogger` uses `tspaths.loadProjectPathsSync` and `jslogger` uses `jspaths`
   `load-project-paths.js`.

The Python API, scoring and failure types are in the
[pypaths API](../../py/pypaths/docs/README.md).

## JavaScript CommonJS Bootstrap

`js/jspaths.registerModuleAlias(projectRoot)` installs the explicit project-root
`_modules/js` bridge as the single process-wide `@modules/*` CommonJS alias.
The [JavaScript API](../../js/jspaths/README.md#commonjs-alias-bootstrap) owns
its arguments, return value, error codes, registration lifetime and runtime
limitations. The [consumption recipe](language-consumption-rules.md#javascript)
shows logger initialization and the one-time bridge imports before native
alias imports. This is JavaScript's native loading capability alongside
Python's existing add_module_path, not a new family or an ESM loader.

## Lexical Project Mapping

The Python-first `project_relative_path(target, project_root)` API, mirrored as
`projectRelativePath` in `ts/tspaths` and `js/jspaths`, maps absolute
native-platform paths strictly below an absolute root to a project-relative
string. Dot segments are normalized lexically. Relative arguments, root equality
and outside paths return no mapping. It preserves filename text and does not
require existence, resolve symlinks or strip consumer-specific line locators.
This naming operation is not a filesystem containment or authorization check.
See [pypaths API](../../py/pypaths/docs/README.md) for types and examples.
`sh/shpaths` parity is open work.

## Native Leaf Name and Path Lists

These operations are pure string functions over the native path rules, with
no disk access:
- Leaf name: Python `leaf_name(path)` and TypeScript and JavaScript `leafName(value)` return the
  final component, equal to Python `Path(path).name`. A trailing separator and `.`
  segments are ignored; the empty string, `.`, a bare or UNC root give an empty
  string; a last segment of `..` stays `..`. Nothing is trimmed or translated. The
  empty string is valid; a non-string raises `TypeError`.
- Path-list join: `join_path_list(entries)` and `joinPathList(entries)` join entries
  with the native delimiter exactly as given and return an empty string for no
  entries. An empty or whitespace-only entry, or a non-path entry, is a type error; an
  entry containing the delimiter or a NUL is a value error (`ValueError`, `RangeError`),
  because it would split or truncate.

Python defines these first and `ts/tspaths` and `js/jspaths` mirror them.
pypaths and tspaths run `ts/tspaths/tests/leaf_path_list_cases.json`; `sh/shpaths` parity
is open work. See [pypaths API](../../py/pypaths/docs/README.md)
and [tspaths API](../../ts/tspaths/docs/README.md).

## TypeScript real path when present

realPathIfPresent(value) is one of the tspaths named ESM entries.
It requires non-empty string input. Existing targets resolve symlinks; ENOENT or
ENOTDIR returns the lexical absolute path without resolving existing parents.
Other filesystem errors propagate. This is not an authorization/containment
boundary, and differs from `realPath`, which resolves a missing target's linked
parents. Python's `real_path_if_present` behaves the same. See the
[TypeScript API](../../ts/tspaths/docs/README.md).

## Logging

Path functions write no log records and leave operational intent, result and failure
records to their callers, with one exception: TypeScript `ensureDirectory` mutates the
disk, so it logs through `ts/tslogger` on the declared target
`tspaths.directories` (Verbose when the directory exists, Info before creating it,
Success after reading it back; a filesystem failure propagates to the caller). The
target is dropped until a host opens it with `initLog(path, false, "tspaths.directories")`.
That makes `ts/tspaths/dist/paths.js` import `../../tslogger/dist/index.js`, so
`ts/tslogger` and, through it, `ts/tsconfig/dist/env.js` and `ts/tsdates` must sit
beside `ts/tspaths` (the repository tree or a vendored `@modules/*` set); a tspaths
copy installed alone fails at import. `ts/tslogger` imports `ts/tspaths/dist/load-project-paths.js`
for a log name, so an installed set carries both at matching versions. No consumer activation is
implied.

## Cross-Language Expectations

Each language should expose the same kind of path functionality, even if the syntax differs.
The goal is one portable path model that agents can trust everywhere.

That means path modules should:
- document platform-specific behavior
- normalize separators where appropriate
- avoid hidden repo assumptions
- centralize root discovery logic
- avoid ad hoc local helpers for the same task

## What Paths Should Influence

A strong paths standard helps with:
- logging targets
- config discovery
- cleanup routines
- bundled assets
- template loading
- test fixtures

## Implementation Rule

If a path operation is repeated across projects, it belongs here.
If the operation is platform-sensitive, the sensitivity should be documented clearly.

## Success Condition

The paths standard is successful when every supported language can find roots, build paths, and verify filesystem targets through one predictable family.