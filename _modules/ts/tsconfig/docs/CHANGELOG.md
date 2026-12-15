# Tsconfig Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.12.13.2183] - joinPath and join_path restart at a later absolute part, as pypaths.join_path does
joinPath and join_path restart at a later absolute part, as pypaths.join_path does

joinPath in tspaths and jspaths and join_path in shpaths now equal pypaths.join_path: a later absolute part replaces what came before it, so none of them is a containment check. shpaths normalization keeps exactly two leading slashes, as os.path.normpath does, and resolve_path never adds a second separator after "/". The shared path cases, join_absolute included, run in ts, js and sh. tsconfig resolveConfigPath drops leading separators after "~" so the result stays under the home directory.

## [2026.12.13.2176] - Paths: blank script paths are refused, and config file sets call node:path directly
Paths: blank script paths are refused, and config file sets call node:path directly

`pypaths.get_script_root` raises TypeError for a blank path instead of returning the parent of the working directory. The pypaths README drops the removed `path_list_delimiter` section. `tsconfig` file sets check an absolute root with `node:path` `isAbsolute`, so they no longer import `isAbsolutePath` from tspaths.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.15.1981] - tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL
tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL

ts/tsconfig/tests/fileset.test.mjs and ts/tsprocess/tests/{diagnostics,input,process}.test.mjs assert Debug or Verbose records, which the default Info file gate does not write, so five tests failed unless CMLOG_LEVEL=debug was exported. Each file now opens its default target with initLog(path, false, "default", { level: "debug" }), the documented per-target override. The default gate, tslogger and the tsconfig and tsprocess sources are unchanged. With CMLOG_LEVEL unset, ts/tsconfig npm test passes 29 of 29 and ts/tsprocess npm test passes 74 of 74. The test run also rebuilt ts/tsprocess/dist/sessionbus.js, whose committed comment line differs from the source; the committed comment was restored by hand, so that file is unchanged.

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.11.04.1817] - 2026-11-04
Task #2754 R3 rework (huginn V3 findings, muninn Pass 2 note 6). ts/tspaths adds isAbsolutePath and normalizeRelativeName (confined, canonical forward-slash relative name; rooted, drive-lettered and ".." names throw RangeError; blank, non-string and NUL throw TypeError) with tests and README entries; additive exports, existing functions unchanged, dist rebuilt. No pypaths mirror exists yet, which is follow-up work. ts/tsconfig createConfigFileSet now calls these tspaths exports instead of local name handling, accepts a root with a trailing separator, and throws a new exported ConfigFileError (a TypeError carrying file, causeType, causeCode) for unreadable, malformed or non-object files; the terminal failure record logs the original exception name and native code without its message. Tests 29/29 in tsconfig and the tspaths suite passes.

## [2026.11.04.1782] - 2026-11-04
ts/tsconfig createConfigFileSet rework (task #2754, huginn V1 findings 1-3 and 5): file-name validation no longer uses node:path posix operations; names are checked as text segments and joined only through tspaths joinPath. load() now logs intent before the stat, each file read, assembly and publication, and the failure record carries phase, file name, error type and native code (never config content). The mid-load mutation test now runs on an instance that already holds a good snapshot and asserts that snapshot survives. Added tests for failure-record context, dot-segment names and escape rejection. dist rebuilt; npm test 28/28.

## [2026.11.04.1748] - 2026-11-04
ts/tsconfig: add createConfigFileSet, an explicit-file-set JSON config loader (task #2754, Axon #2747 W7 item 4). load() stats the declared files, signs sorted [name, mtimeMs, size], returns the cached frozen snapshot on a signature hit, otherwise parses every file as a JSON object, runs the project-owned synchronous assemble callback, re-checks the signature and publishes atomically. Any missing, malformed, non-object or rejected file, or a tree change during load, throws and current() keeps the last good snapshot. The signature is metadata-only: edits that keep path, mtime and size are undetected (README states this). isConfig is now exported from config.ts for internal reuse. Added src/fileset.ts, tests/fileset.test.mjs (cache hit, sorted signature, changed file, same-metadata limit, malformed, non-object, missing, rejection, mid-load mutation, re-entrancy, construction errors), type tests and README API entry. dist rebuilt; npm test 26/26. A Node16/rootDir=src consumer compiled against dist with tsc exit 0 (no TS6059).

## [2026.11.02.1567] - 2026-11-02
tsdates adds utcIsoTimestamp(), a UTC ISO 8601 "now" instant export (jobclock.ts already covered filename-safe and compact variants, not this one); no Python mirror exists yet. tsconfig adds getRawEnvironment(), a full-environment snapshot export mirroring pyconfig.get_raw_environment: a plain copy of process.env with no filtering or logging. tsprocess adds spawnManaged()/ManagedProcess: a streamed child-process wrapper that exposes the PID as soon as the OS spawn succeeds, takes an explicit env (never inherits ambient process.env unless the caller passes it), streams stdout/stderr to caller-supplied callbacks, and terminates gracefully (SIGTERM, a configurable grace period, then SIGKILL); a detached option (default true on POSIX, matching the originally hardcoded behavior) lets a caller keep a short-lived child out of its own process group so termination signals reach only that child, never a group. Mirrors pyprocess's spawn_managed contract, without its output-limit and multi-mode cleanup options since no current caller needs them. Built because myelindrite's Proving Grounds review-dispatch adapters (base.ts/codex.ts) needed all three capabilities and had been working around their absence with native code and gap comments; consumed there in the same change. Tests: tsdates 45 pass, tsconfig 14 pass, tsprocess 54 pass (10 new, covering pid exposure, stdout/stderr streaming, env isolation, spawn-failure rejection, cwd, timeout and cancel termination, SIGTERM-resistant SIGKILL escalation, the detached:false scope, and idempotent result re-await).

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1475] - 2026-11-01
Task #2728 (handoff H3, Huginn F2, Muninn backlog): the dead root re-exports ts/tsconfig/index.ts, ts/tsidentity/index.ts and ts/tsprocess/index.ts are archived with axon_archive_file (archive zips .archive_2026-11-01_134917_568, _134917_835 and _134936_985). Confirmed first that nothing references them: no package.json exports or main names them (tsconfig and tsprocess use exports to dist/index.js, tsidentity main and types point at dist), no tsconfig include compiles them (rootDir src), and a search of ~/projects found no import of them; the only mention was a docs example, tsidentity docs/README.md, which imported @modules/tsidentity/index.js and @modules/tslogger/index.js and now uses the bare @modules/tsidentity and @modules/tslogger specifiers (and imports configureCaller). New tests/dist-contract.test.mjs in tsidentity and tsprocess assert the tracked dist/index.js and index.d.ts exist and load (same contract as tsconfig), so a future re-ignore of dist fails a test. tsprocess docs/ARCHITECTURE.md and tsidentity docs/README.md state that consumers load dist and that there is no root index.ts. No package-scope or module-format change.

## [2026.11.01.1459] - 2026-11-01
Task #2728 (advisor 79776): ts/tsidentity/dist and ts/tsmcp/dist are now tracked in git like tslogger, tspaths, tsdates, tsconfig and tsprocess, because Axon loads both from their built dist at runtime and a fresh checkout without a build failed at import. Removed the dist ignore from ts/tsidentity/.gitignore and ts/tsmcp/.gitignore (tsmcp keeps /dist/tests and /dist/examples ignored), added negations in the root .gitignore, rebuilt both dists (declared surface unchanged; tsidentity npm test 37/37, tsmcp 3/3). The root .gitignore also stops hiding ts/tsidentity/tests and py/pyidentity/tests, which held the #2902 suites and shared parity fixtures. tsconfig dist re-export resolved as a documented dist contract (docs/README.md) plus tests/dist-contract.test.mjs asserting dist/index.js and index.d.ts exist and load (tsconfig 12/12). No package-scope or module-format change.

## [2026.10.30.1338] - 2026-10-30
Task #2979 R2: tsconfig names its shared technical contract CONTRACT.md.

## [2026.10.30.1337] - 2026-10-30
Task #2979 R2: restore tsconfig contract link after the master rename.

## [2026.10.25.631] - 2026-10-25
#2710: Document when raw environment access is required instead of normalized getEnv.

## [2026.10.25.630] - 2026-10-25
#2710: Pin the exact whitespace fixture literally in the raw environment assertion.

## [2026.10.25.629] - 2026-10-25
#2710: Test raw environment whitespace, empty strings, absent names and invalid names while restoring the fixture value.

## [2026.10.25.628] - 2026-10-25
#2710: Export getRawEnv from the compiled tsconfig public entry.

## [2026.10.25.627] - 2026-10-25
#2710: Add getRawEnv to preserve environment values exactly, including whitespace and empty strings, without changing getEnv normalization.

## [2026.10.25.598] - 2026-10-25
Index TS configuration API, architecture and source history (#2718).

## [2026.10.25.597] - 2026-10-25
Record TS configuration responsibility boundaries, pure bootstrap env access and compiled sibling dependency layout (#2718).

## [2026.10.25.596] - 2026-10-25
Document tsconfig APIs, Python parity/differences, value-safe diagnostics, build order and bounded execution evidence (#2718).

## [2026.10.25.595] - 2026-10-25
Retain native workspace creation failure codes alongside the attempted path, preserving the original exception (#2718).

## [2026.10.25.594] - 2026-10-25
Distinguish JSON syntax and object-shape failures while excluding sensitive parse text (#2718).

## [2026.10.25.593] - 2026-10-25
Preserve native read-failure category/code in configuration diagnostics without echoing config contents (#2718).

## [2026.10.25.591] - 2026-10-25
Add a pure configuration fallback regression executable without environment mutation or file writes (#2718).

## [2026.10.25.590] - 2026-10-25
Run configuration declaration-boundary checks as part of the normal test suite (#2718).

## [2026.10.25.571] - 2026-10-25
Pin configuration declaration type boundaries: optional values, required strings and unknown JSON needing narrowing (#2718).

## [2026.10.25.567] - 2026-10-25
Test canonical configuration env coercion, safe diagnostics, deep merge/prototype safety, JSON loading, mode precedence and workspace outcomes (#2718).

## [2026.10.25.566] - 2026-10-25
Compile canonical configuration source to stable sibling-import-compatible dist JS and declarations (#2718).

## [2026.10.25.565] - 2026-10-25
Declare tsconfig compiled JS/declaration exports and reproducible build/test dependencies (#2718).

## [2026.10.25.564] - 2026-10-25
Add the TS configuration family entry forwarding its compiled runtime/declaration API (#2718).

## [2026.10.25.563] - 2026-10-25
Export canonical configuration APIs and strict unknown-valued configuration/runtime types through a lean entry (#2718).

## [2026.10.25.562] - 2026-10-25
Implement TS runtime mode/context and canonical temporary-workspace resolution with direct operation logging (#2718).

## [2026.10.25.561] - 2026-10-25
Implement JSON configuration loading and left-to-right deep merging without prototype mutation; log file operations without configuration values (#2718).

## [2026.10.25.560] - 2026-10-25
Centralize config-family home expansion and path resolution on canonical prebuilt tspaths, with no runtime parent crawling (#2718).

## [2026.10.25.559] - 2026-10-25
Implement canonical TS environment reads, required values, boolean/number/JSON coercion and value-free validation diagnostics (#2718).

## [2026.10.25.558] - 2026-10-25
Create the canonical TypeScript configuration family source, documentation and test directories (#2718).

