# jspaths Architecture

## Role

`jspaths` is the canonical JavaScript paths family. It provides lexical path
operations, filesystem existence and real-path reads, and the CommonJS alias
bootstrap that lets a consumer load `@modules/*` names. It has no logger
dependency; callers log at their own operation boundary.

## Components

- `paths.js`: normalize, join, resolve, expand-home, existence checks,
  ensure-directory, module and script roots, native path operations and
  `realPath`.
- `bootstrap.js`: `registerModuleAlias(projectRoot)`, the process-wide CommonJS
  `@modules/*` mapping onto `<projectRoot>/_modules/js/*`.
- `index.js`: CommonJS entry re-exporting `paths.js` and `bootstrap.js`.
- `tests/`: native path cases and linked, materialized and rollback bootstrap
  fixtures.

## Boundaries

The lexical operations (`normalizePath`, `joinPath`, `resolvePath`,
`isAbsolutePath`, `posixRelative`, `pathSeparator`) do not touch disk and do not
trim input beyond the documented home expansion. `fileExists`,
`directoryExists`, `ensureDirectory` and `realPath` read or mutate the
filesystem and let native errors propagate; `realPath` requires an existing
target. `registerModuleAlias` is a CommonJS loader hook, not an ESM loader and
not a filesystem sandbox. It is registered once per process; a different root or
a replaced resolver throws `ERR_MODULE_ALIAS_CONFLICT`.

`expandHome` accepts a leading `~`, `~/` or `~\`; `~name`, empty and non-string
values are returned unchanged. `getModuleRoot` returns the family directory;
`getScriptRoot` returns the running script's directory.

## Activation

Source behavior is proven by the test entrypoints the README lists. Consumer
integration and packaged-extension activation require their own evidence.
