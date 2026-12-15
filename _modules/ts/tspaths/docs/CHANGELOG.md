# Tspaths Changelog

Changes to the `tspaths` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2218] - Logger and paths documents describe name-only init_log in TypeScript and JavaScript
### Logger and paths documents describe name-only init_log in TypeScript and JavaScript
The logger contract, the tslogger, jslogger and tspaths READMEs and the paths contract describe the log-name form, the path script and loader each language uses, loadProjectPathsSync, and that an installed tslogger copy needs a tspaths copy beside it.

## [2026.12.13.2217] - Name-only init_log in TypeScript and JavaScript
### Name-only init_log in TypeScript and JavaScript
tslogger and jslogger accept a log name ("connexon.server") as pylogger does: a name has no separator and no .log suffix, and the file goes into LOGS of the project_paths script of the project that contains the calling file, or of options.start. A path script without LOGS is refused. tspaths adds loadProjectPathsSync, which requires project_paths.ts and returns the same instance as loadProjectPaths; tslogger imports it, so an installed copy of tslogger needs a tspaths copy of this version beside it. jslogger attributes a caller whose own file is named logger.js to that file.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.12.13.2187] - tspaths and jspaths read no project registry unless the caller passes one
tspaths and jspaths read no project registry unless the caller passes one

As pypaths does: roots come from filesystem indicators and MYELINDRITE_ROOT is not read; resolveProjectRoot and getProjectRoot honor options.registry when given.

## [2026.12.13.2185] - Paths pages state that joining restarts at a later absolute part
Paths pages state that joining restarts at a later absolute part

The shell, TypeScript and JavaScript API pages describe join behavior as pypaths has it and name it as no containment check.

## [2026.12.13.2183] - joinPath and join_path restart at a later absolute part, as pypaths.join_path does
joinPath and join_path restart at a later absolute part, as pypaths.join_path does

joinPath in tspaths and jspaths and join_path in shpaths now equal pypaths.join_path: a later absolute part replaces what came before it, so none of them is a containment check. shpaths normalization keeps exactly two leading slashes, as os.path.normpath does, and resolve_path never adds a second separator after "/". The shared path cases, join_absolute included, run in ts, js and sh. tsconfig resolveConfigPath drops leading separators after "~" so the result stays under the home directory.

## [2026.12.13.2180] - tspaths: the path-script loader has its own entry
tspaths: the path-script loader has its own entry

`loadProjectPaths`, `ProjectPathsNotFound` and `PROJECT_PATHS_FILE` live in `src/load-project-paths.ts` (`dist/load-project-paths.js`) and `index.js` does not export them, so importing tspaths, directly or through tslogger, carries no run-time `import()`. npm test passes 14 cases plus the smoke test; the tsconfig, tsidentity, tsprocess, tsmcp, tslogger and tsdates suites pass.

## [2026.12.13.2178] - Paths: tspaths API page, index and contract describe the current functions
Paths: tspaths API page, index and contract describe the current functions

The tspaths API page lists each function beside its pypaths name and marks `joinPath` as the one that differs. The paths contract records that TypeScript resolves project roots and project-relative paths the Python way. An unused import leaves the tsidentity log test, whose project fixture now carries a `_modules` folder.

## [2026.12.13.2177] - Paths: tspaths follows the pypaths behavior, proven by shared cases
Paths: tspaths follows the pypaths behavior, proven by shared cases

tspaths adds `realPath`, `containedRealPath`, `projectRelativePath`, `resolveProjectRoot`, `loadProjectPaths`, `PROJECT_PATHS_FILE`, `ProjectRootNotFound` and `ProjectPathsNotFound`. `getProjectRoot` asks the project registry first and then the `_modules` link, document links and `docs/`, so `package.json`, `pyproject.toml` and `.git` alone no longer mark a root. Normalized paths carry no trailing separator and keep a double leading one; existence checks answer false for non-strings; `getScriptRoot` resolves symlinks and refuses a blank path. `isAbsolutePath` is removed. `joinPath` still appends a later absolute part. `path_cases.json` drives both languages.

## [2026.12.13.2174] - pypaths: keep filename whitespace, refuse empty paths in existence checks, add two TypeScript-parity functions, drop three unused wrappers
pypaths: keep filename whitespace, refuse empty paths in existence checks, add two TypeScript-parity functions, drop three unused wrappers
- paths.py and project_root.py keep surrounding whitespace in path input; blank input is still refused.
- file_exists and directory_exists answer False for an empty string instead of testing the working directory.
- Added normalize_relative_name and real_path_if_present, matching ts/tspaths.
- Removed create_link, set_permissions and path_list_delimiter: each only renamed a standard-library call and no project imports them. mutations.py and its test are archived.
- Added ts/tspaths/tests/path_cases.json, run by py/pypaths/tests/test_shared_cases.py.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.15.1984] - paths contract: ensureDirectory logging and the tslogger sibling requirement stated; log test matches paths literally
paths contract: ensureDirectory logging and the tslogger sibling requirement stated; log test matches paths literally

docs/architecture/paths-contract.md (ts/tspaths/CONTRACT.md links to it): the Native additions paragraph no longer says the bootstrap primitives have no logging dependency. It states that TypeScript ensureDirectory logs through ts/tslogger on the declared target tspaths.directories (Verbose when present, Info before creating, Success after read-back, failures propagate, dropped until a host opens the target), that the other primitives stay logger-free, and that ts/tspaths/dist/paths.js needs ts/tslogger and through it ts/tsconfig/dist/env.js and ts/tsdates beside it. The getProjectRoot sentence names the function instead of saying the whole family adds no logger dependency.
ts/tspaths/tests/ensure-directory-log.test.mjs: the three assertions that built RegExp objects from the scratch path now use String.includes, so a temp directory with a regular-expression metacharacter or a backslash path cannot mismatch or throw. ts/tspaths npm test passes, 3 of 3 log tests.

## [2026.11.15.1978] - tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)
tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)

ts/tspaths: tests/paths.test.ts drops the pathListDelimiter case; tests/ensure-directory-log.test.mjs opens the tspaths.directories target in a scratch folder and reads the log file back for a new directory (Info intent and Success), an existing one (Verbose) and a blocked one (intent only, EEXIST propagates, no Success). npm test builds src, compiles the tests, runs the original suite and node --test tests/*.test.mjs. README, ARCHITECTURE and INDEX describe the src layout, the ensureDirectory records and the tslogger import.
ts/tsvalidate: npm test now builds and runs ../../tests/path-capabilities.test.mjs with node --test, so the package test command executes the acceptance assertions; README Verification states it.
docs/architecture/paths-contract.md and py/pypaths/docs/README.md: the TypeScript mirror list drops pathListDelimiter; Python path_list_delimiter stays, and TypeScript callers read path.delimiter from node:path.
Observed: ts/tspaths npm test passes (original suite plus 3 log tests); ts/tsvalidate npm test passes 5 of 5; tests/path-capabilities.test.mjs passes 5 of 5 through axon_run_script; both dist entries import under plain Node ESM. Consumer suites: tsmcp 8 of 8; tsconfig 29 and tsprocess 74 pass with CMLOG_LEVEL=debug, and at the default Info file gate 1 and 4 tests that assert Debug and Verbose lines fail, as before this change.

## [2026.11.15.1977] - tspaths: ensureDirectory logs its mutation; source moves to src/; pathListDelimiter retired (task 3162 rework, part 1)
tspaths: ensureDirectory logs its mutation; source moves to src/; pathListDelimiter retired (task 3162 rework, part 1)

ts/tspaths/src/paths.ts: ensureDirectory now records what it does through the canonical tslogger on the declared target tspaths.directories: a Verbose line when the directory already exists, an Info line naming the path before it creates the directory and any missing ancestors, and a Success line after the directory is read back. A filesystem failure still propagates to the caller, which owns the error record. The target is declared with declareTarget, so no log file exists until a host opens it with initLog(path, false, "tspaths.directories").
Layout: index.ts, paths.ts and real-path.ts moved from the family root to src/ (tsconfig rootDir src), the layout tsconfig and tsprocess use, so the cross-family import ../../tslogger/dist/index.js is valid from both src/ and dist/. dist/ keeps the same files and exports. tsconfig.tests.json compiles tests/ into dist/tests with rootDirs resolving ../paths.js to the built declaration; package.json test builds, compiles the tests, runs the original suite and node --test tests/*.test.mjs.
pathListDelimiter removed: it only returned path.delimiter, a thin wrapper over a runtime constant. No caller exists in any project; joinPathList is unchanged and callers read path.delimiter from node:path. pypaths.path_list_delimiter is untouched.

## [2026.11.08.1855] - Task #3286 rework: tspaths test fixtures move to os.tmpdir, search start helper
Task #3286 rework: tspaths test fixtures move to os.tmpdir, search start helper
The tspaths smoke test now builds its fixture directory under os.tmpdir and removes it on exit, so a run leaves nothing in the project tree. getProjectRoot's directory-or-parent start resolution is one helper shared by the explicit and process.argv[1] branches; behavior is unchanged. Rebuilt dist; tests pass.

## [2026.11.08.1851] - Task #3286: ts/tspaths adds getProjectRoot(start?), exact parity with sh/shpaths get_project_root, closing the TypeScript gap found in task 3030's review (unblocks cortex-axon #3039). Returns the nearest enclosing directory, start and filesystem root included, holding _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md or CHANGELOG.md; nested project wins; a dangling symlink does not count; directory start begins there, any other path at its parent; relative paths resolve against cwd; no argument starts from process.argv[1] else cwd. Lexical and read-only. Empty or null input and a no-marker search throw a plain Error with failure and recovery. Additive export through paths.ts and the existing index.ts re-export; package scope, exports map and module format unchanged; dist rebuilt. Tests added to tests/paths.test.ts mirror sh/shpaths/tests/test_paths.sh (all six markers, nested, dangling and live symlinks, file and missing-path starts, relative start, no-argument, unmarked and empty failures). paths-contract.md and tspaths README updated. pypaths parity remains separate.
Task #3286: ts/tspaths adds getProjectRoot(start?), exact parity with sh/shpaths get_project_root, closing the TypeScript gap found in task 3030's review (unblocks cortex-axon #3039). Returns the nearest enclosing directory, start and filesystem root included, holding _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md or CHANGELOG.md; nested project wins; a dangling symlink does not count; directory start begins there, any other path at its parent; relative paths resolve against cwd; no argument starts from process.argv[1] else cwd. Lexical and read-only. Empty or null input and a no-marker search throw a plain Error with failure and recovery. Additive export through paths.ts and the existing index.ts re-export; package scope, exports map and module format unchanged; dist rebuilt. Tests added to tests/paths.test.ts mirror sh/shpaths/tests/test_paths.sh (all six markers, nested, dangling and live symlinks, file and missing-path starts, relative start, no-argument, unmarked and empty failures). paths-contract.md and tspaths README updated. pypaths parity remains separate.

## [2026.11.04.1817] - 2026-11-04
Task #2754 R3 rework (huginn V3 findings, muninn Pass 2 note 6). ts/tspaths adds isAbsolutePath and normalizeRelativeName (confined, canonical forward-slash relative name; rooted, drive-lettered and ".." names throw RangeError; blank, non-string and NUL throw TypeError) with tests and README entries; additive exports, existing functions unchanged, dist rebuilt. No pypaths mirror exists yet, which is follow-up work. ts/tsconfig createConfigFileSet now calls these tspaths exports instead of local name handling, accepts a root with a trailing separator, and throws a new exported ConfigFileError (a TypeError carrying file, causeType, causeCode) for unreadable, malformed or non-object files; the terminal failure record logs the original exception name and native code without its message. Tests 29/29 in tsconfig and the tspaths suite passes.

## [2026.11.03.1691] - 2026-11-03
Task #3162: align ts/tspaths/docs/INDEX.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1690] - 2026-11-03
Task #3162: align ts/tspaths/docs/ARCHITECTURE.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1685] - 2026-11-03
Task #3162: document realPathIfPresent existing/absent/symlink/error behavior, unchanged native spelling, caller-owned logging, ESM consumption and Python absent-parent semantic distinction.

## [2026.11.03.1671] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/dist/paths.d.ts for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.03.1670] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/dist/paths.js for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.03.1669] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/dist/real-path.d.ts for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.03.1668] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/dist/real-path.js for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.03.1667] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/paths.ts for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.03.1666] - 2026-11-03
Task #3162: land candidate-verified ts/tspaths/real-path.ts for additive realPathIfPresent while preserving existing ESM scope, rootDir and exports map.

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1489] - 2026-11-01
tspaths: task #2929 version finalization at the DOCUMENTATION stage. ts/tspaths/package.json (version and canonicalVersion) and package-lock.json (root version and packages[""].version) move from 2026.10.25-568 to the npm form of this slot, covering the tspaths leafName, pathListDelimiter and joinPathList APIs (entries 2026.11.01.1483, 1485) that passed Huginn and Muninn review. pypaths ships no native manifest (no pyproject.toml in py/pypaths), so its version is carried by the changelog slots alone (entries 1481, 1482, 1484). Slot 1487 belongs to task #2925, not #2929: the work receipt range 1481-1487 should read 1481-1486. No source or behavior change.

## [2026.11.01.1485] - 2026-11-01
tspaths: task #2929 part 5, tspaths docs. docs/README.md documents leafName, pathListDelimiter and joinPathList (native leaf rules, path.basename differences for "." and "a/.", entry handling, TypeError and RangeError cases, shared fixture, unchanged exports map); docs/ARCHITECTURE.md now describes the ESM build and the pure leaf and path-list functions kept in paths.ts so dist gains no file, replacing the stale CommonJS wording that contradicted the ESM package (task 2728); docs/INDEX.md lists the shared fixture and smoke test and drops the CommonJS label.

## [2026.11.01.1484] - 2026-11-01
pypaths/tspaths: task #2929 part 4, pypaths docs. py/pypaths/docs/README.md documents path_list_delimiter and join_path_list (entry handling, the empty-iterable result, TypeError and ValueError cases) and names the tspaths mirror and shared fixture; docs/INDEX.md lists path_list.py and tests/test_path_list.py; docs/ARCHITECTURE.md gains a Native Leaf Name and Path Lists section for leaf.py and path_list.py (pure, filesystem-free, no logger, independent of lexical.py and paths.py; js/jspaths and sh/shpaths parity is separate work). The tspaths mirror itself was verified in part 3: cd ts/tspaths && npm test prints "ts/tspaths smoke test passed", and a separate run through the built dist/index.js consumer entry matched all 24 valid shared cases and threw the expected TypeError or RangeError for all 13 invalid ones.

## [2026.11.01.1483] - 2026-11-01
tspaths: task #2929 part 3, TypeScript mirror of pypaths leaf_name, path_list_delimiter and join_path_list. ts/tspaths/paths.ts adds leafName(value), pathListDelimiter() and joinPathList(entries), exported through the existing paths.js and index.js surface (no new file, no sibling dist import, no package.json exports or module-format change, so the reviewed NodeNext import surface of #2559 is unchanged). leafName follows Path(value).name: trailing separators and "." segments ignored, "" for "", ".", bare and UNC roots, ".." kept, nothing trimmed or translated, empty string valid, non-string TypeError; it strips the root with path.parse and splits on the native separator. joinPathList keeps entries as given with path.delimiter, returns "" for an empty array, TypeError for a non-array, non-string or empty/whitespace-only entry, RangeError for an entry holding the delimiter or NUL. tests/paths.test.ts runs the shared tests/leaf_path_list_cases.json (POSIX cases only when path.sep is "/"; invalid cases on every platform) plus delimiter and joined-path checks. Windows rules for leafName follow path.parse and are covered in Python through PureWindowsPath; not separately exercised in TypeScript on this POSIX host. Build, dist rebuild, docs and verification follow in the next entry.

## [2026.11.01.1482] - 2026-11-01
pypaths: task #2929 part 2. pypaths __init__ exports join_path_list and path_list_delimiter. New py/pypaths/tests/test_path_list.py runs the shared ts/tspaths/tests/leaf_path_list_cases.json (seven path-list cases, nine invalid path-list cases, seventeen leaf cases checked against both leaf_name and Path(value).name, four invalid leaf inputs) plus delimiter-per-call, Windows-style ';' joins via a patched os.pathsep, path-like and generator input, bytes and single-path rejection, and a no-disk-access check. Fixture typo corrected before use (/a/b/ joined with /c//d is /a/b/:/c//d). Verified from the modules root: PYTHONPATH=py pytest -q py/pypaths/tests 108 passed (66 before, 42 new), ruff check on path_list.py, __init__.py and the new test clean.

## [2026.11.01.1481] - 2026-11-01
pypaths: task #2929 part 1 (Python first). New py/pypaths/path_list.py adds path_list_delimiter() (native os.pathsep, read per call) and join_path_list(entries), the native path-list composition MyelinDrite #2832 needs for PYTHONPATH in place of direct os.pathsep.join. join_path_list keeps entries exactly as given (no trim, normalize, absolutize or disk check; duplicates and relative entries stay) and returns "" for an empty iterable; it raises TypeError for a bare string/bytes/path argument, a non-string non-path-like entry, or an empty or whitespace-only entry (a path list reads it as the current directory), and ValueError for an entry containing the delimiter or a NUL (it would split or truncate). Exported from pypaths. Shared fixture ts/tspaths/tests/leaf_path_list_cases.json (leaf, leaf_invalid, path_list, path_list_invalid) added for the py and ts tests that follow; leaf_name from #2927 is unchanged. Tests, docs and the tspaths mirror land in the next entries.

## [2026.11.01.1465] - 2026-11-01
Task #2728 rework (Muninn REWORK of 2026-11-01). tspaths: getModuleRoot() threw ReferenceError ("__dirname is not defined") when called from the shipped ESM dist (reproduced under node, then fixed): it now derives the module directory from import.meta.url via fileURLToPath, API and signatures unchanged, dist rebuilt, and getScriptRoot() with no argument is unaffected. tests/paths.test.ts is now valid ESM (its own __filename/__dirname come from import.meta.url). package.json gains scripts.build and scripts.test and the devDependencies its lockfile already carried, so `npm ci && npm test` runs as the README says (smoke test passes). README no longer claims CommonJS output. Docs that deferred the Axon proof to #2706 (tsprocess docs/README.md, tslogger docs/ARCHITECTURE.md, tsmcp README.md) now cite the #2728 matrix (W23 Axon build and 13/13 import gate, W24 startup tests 7/7). No package-scope or module-format change.

## [2026.10.30.1344] - 2026-10-30
Task #2979 R2: tspaths exposes the shared paths technical contract through CONTRACT.md.

## [2026.10.30.1343] - 2026-10-30
Task #2979 R2: restore tspaths technical-contract link.

## [2026.10.25.605] - 2026-10-25
Index tspaths source/build documentation (#2718).

## [2026.10.25.604] - 2026-10-25
Record the unchanged tspaths implementation boundary and CommonJS build rationale (#2718).

## [2026.10.25.603] - 2026-10-25
Document tspaths prebuilt CommonJS/declaration consumption and unchanged root-resolution behavior (#2718).

## [2026.10.25.580] - 2026-10-25
chore(2708): Synchronize ts/tspaths/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.579] - 2026-10-25
chore(2708): Synchronize ts/tspaths/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.557] - 2026-10-25
Build tspaths strict JS and declarations with its existing __dirname/getScriptRoot regression tests (#2718).

## [2026.10.25.556] - 2026-10-25
Add the approved tspaths CommonJS prebuilt package/declaration entry while preserving source behavior and __dirname (#2718 item0).

## [2026.10.25.428] - 2026-10-25
docs(2708): Correct tspaths ownership consumption to the whole-repository link.

## [2026.10.20.005] - 2026-10-20
### test(tspaths): Make the paths smoke test import compatible with NodeNext

What changed:
- tests/paths.test.ts imports ../paths.js; all filesystem, whitespace and separator assertions are unchanged

Why:
- Task 2559: linked consumers compile the family tests along with the module source


## [2026.10.20.004] - 2026-10-20
### fix(tspaths): Use the JavaScript extension on the public barrel export

What changed:
- index.ts re-exports paths.js so TypeScript resolves the source under NodeNext and emitted JavaScript resolves at runtime

Why:
- Task 2559: NodeNext ESM requires an explicit relative import extension


## [2026.10.20.003] - 2026-10-20
### fix(tspaths): Remove the parent-folder Node shim reference for linked consumers

What changed:
- paths.ts now uses consumer-provided Node types, matching tslogger, without referencing a file outside its family folder

Why:
- Task 2559: linking only tspaths into a NodeNext consumer must not require ts/node-shims.d.ts


## [2026.10.20.002] - 2026-10-20
### fix(tspaths): Stop trimming returned path text; trim only for the empty check

What changed:
- paths.ts assertText checks emptiness on the trimmed value but returns the original text, so joinPath, resolvePath and normalizePath keep leading and trailing spaces in names
- tests/paths.test.ts: added checks that spaces are preserved and that empty, whitespace-only, null and undefined input still throw TypeError
- Backslash handling in normalizeInput is unchanged: tool input and literal filenames share one code path with no flag to tell them apart, so separating them needs a new opt-in API (operator 45571)

Why:
- A filename with leading or trailing spaces lost them on every call, which broke cortex-axon 2515 item B. Task 2557 (moved from cortex-axon 2555).


## [2026.09.05.001] - 2026-09-05

### chore(tspaths): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `tspaths` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, index.ts, paths.ts, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `ts/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
