# tsconfig

Canonical Node configuration access. Import prebuilt JS and declarations from
`_modules/ts/tsconfig/dist/index.js`, not external TypeScript source.

## Dist contract

The consumer entry is `dist/index.js` and `dist/index.d.ts`, named by the
`package.json` exports map and tracked in git (CM-003). The source entry is
`src/index.ts`; the build compiles it to the dist entry, and no consumer resolves
source at runtime. `tests/dist-contract.test.mjs` fails if either dist entry is
missing or the exports entry does not load. Rebuild with `npm run build` after any
`src/` edit.

## API

- `getRawEnv(name)`: uppercase/trim the name and return the value unchanged, or
  undefined when absent. Use this instead of getEnv when whitespace and empty
  strings are meaningful parts of the existing contract.
- `getEnv(name, defaultValue?)`: uppercase/trim the name, trim a present value,
  treat blank values as absent, return the trimmed default when absent.
- `requireEnv(name)`: return a string or throw for a missing value.
- `getEnvBool(name, defaultValue?, {required?}?)`: true tokens 1/true/yes/y/on,
  false tokens 0/false/no/n/off; missing optional values return undefined.
- `getEnvNumber(name, defaultValue?, {required?}?)`: finite decimal JS numbers,
  including exponent notation; booleans and invalid text throw.
- `getEnvJson(name, defaultValue?, {required?}?)`: parse string JSON; non-string
  defaults pass through. The result is unknown and must be narrowed by the caller.
- `mergeConfig(...configs)`: deep merge objects left to right. Later values win;
  arrays replace rather than concatenate. Null/undefined inputs are skipped.
- `loadConfig(path, defaults?)`: read a JSON object and merge it over defaults.
  Missing files return defaults; unreadable/invalid files throw. Home paths expand.
- `createConfigFileSet({root, files, assemble})`: explicit-file-set loader returning
  `{load(), current()}`. `root` must be absolute; `files` are explicit root-relative
  JSON names (normalized, sorted, duplicates and escapes rejected). `load()` stats
  every file and computes a signature over sorted `[name, mtimeMs, size]`; an equal
  signature returns the cached snapshot object. Otherwise every file is read as a
  JSON object, the project-owned synchronous `assemble(Map<name, object>)` validates
  and builds the value, the signature is re-checked, and one frozen
  `{signature, value}` snapshot is published. Any missing, malformed, non-object or
  rejected file, or a tree change during the load, throws and `current()` keeps the
  last good snapshot, so a whole-tree reload never half-applies. Domain validation
  belongs in `assemble` (until `tsvalidate` exists). `assemble` must not call `load()`.
  **Limit:** the signature is metadata only; an edit that leaves
  path, mtime and size unchanged is not detected. It is not a content hash. Symlinks
  inside the root are followed, not confined. Names are canonicalized and confined by
  `tspaths.normalizeRelativeName`; a trailing separator on `root` is accepted. A file
  that cannot be read, parsed or accepted as an object throws `ConfigFileError` (a
  `TypeError`) with `file`, `causeType` and `causeCode` (the original exception name and
  native code, never its message, which can quote content); a vanished file surfaces as
  the raw `statSync` `ENOENT`. The terminal error record logs phase, file, type, code and
  cause metadata.
- `detectRuntimeMode(defaultValue = "development")`: TS_RUNTIME_MODE, RUNTIME_MODE,
  APP_MODE, NODE_ENV, ENV precedence; prod/dev/local/test/testing/ci/stage aliases.
- `getTempWorkspace(name = "tsconfig", create = false)`: TS_TEMP_WORKSPACE,
  TEMP_WORKSPACE, TMP_WORKSPACE precedence, then OS temp/name.
- `getRuntimeContext(workspaceName?, createWorkspace?)`: host, user, pid, platform,
  runtime_mode, temp_workspace. Field names match the Python reference.

Environment error messages name the variable, never its value. Config disk
diagnostics carry path/category/native failure code, not parsed content.
This is not a credential reader. Credentials retain the fleet secrets delivery path.

## Python comparison

The contracts mirror py/pyconfig/config.py. TypeScript uses camelCase function
names, undefined for absent values, JS finite decimal numbers and unknown JSON
instead of Python's unconstrained values. Runtime/workspace language prefixes are
TS rather than PY. Merge only accepts plain/null-prototype objects, preserves all
own keys safely and never mutates Object.prototype.

## Build and verify

Build tspaths and tslogger before this family: each has its own `npm ci` and
`npm run build`. Then run `npm ci && npm test` here. Tests check strict
declarations, invalid inputs, failure branches, merge safety and file/runtime behavior.
The pure env regression also runs through Axon's sanctioned script runner.
Its comprehensive fixture is blocked by a reported classifier false positive that
treats process.env plus temp JSON writes as credential-file access; npm execution
is separately recorded, not relabeled as runner acceptance.

Pure environment reads intentionally do not log: tslogger uses them to bootstrap
its own destination. Disk operations call canonical tslogger directly.
Compiled consumers need only declarations under their rootDir, not this source.
