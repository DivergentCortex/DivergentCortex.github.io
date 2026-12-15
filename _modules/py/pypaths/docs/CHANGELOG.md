# Pypaths Changelog

Changes to the `pypaths` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2189] - Paths pages state that a registry is read only when the caller passes one
Paths pages state that a registry is read only when the caller passes one

## [2026.12.13.2186] - pypaths reads no project registry unless the caller passes one
pypaths reads no project registry unless the caller passes one

Project roots come from filesystem indicators; MYELINDRITE_ROOT and MyelinDrite's projects.json are no longer read on the module's own initiative. get_project_root and resolve_project_root still honor a registry given as an argument. Seven registered projects that depended on the variable now carry a _modules link: cortex-codex, liber-aerie, mathematician, warden, mindmap, img_gen and SccmScripts/SccmToolkit.

## [2026.12.13.2177] - Paths: tspaths follows the pypaths behavior, proven by shared cases
Paths: tspaths follows the pypaths behavior, proven by shared cases

tspaths adds `realPath`, `containedRealPath`, `projectRelativePath`, `resolveProjectRoot`, `loadProjectPaths`, `PROJECT_PATHS_FILE`, `ProjectRootNotFound` and `ProjectPathsNotFound`. `getProjectRoot` asks the project registry first and then the `_modules` link, document links and `docs/`, so `package.json`, `pyproject.toml` and `.git` alone no longer mark a root. Normalized paths carry no trailing separator and keep a double leading one; existence checks answer false for non-strings; `getScriptRoot` resolves symlinks and refuses a blank path. `isAbsolutePath` is removed. `joinPath` still appends a later absolute part. `path_cases.json` drives both languages.

## [2026.12.13.2176] - Paths: blank script paths are refused, and config file sets call node:path directly
Paths: blank script paths are refused, and config file sets call node:path directly

`pypaths.get_script_root` raises TypeError for a blank path instead of returning the parent of the working directory. The pypaths README drops the removed `path_list_delimiter` section. `tsconfig` file sets check an absolute root with `node:path` `isAbsolute`, so they no longer import `isAbsolutePath` from tspaths.

## [2026.12.13.2175] - pypaths: tests, API docs and paths contract match the current exports
pypaths: tests, API docs and paths contract match the current exports
- Removed the obsolete delimiter test and ordered imports so ruff passes.
- README, paths contract and py/INDEX.md describe normalize_relative_name and real_path_if_present and no longer describe removed or nonexistent functions, including the TypeScript functions the contract listed that tspaths never exported.
- Verified: PYTHONPATH=py pytest py/pypaths/tests 171 passed; ruff check py/pypaths clean.

## [2026.12.13.2174] - pypaths: keep filename whitespace, refuse empty paths in existence checks, add two TypeScript-parity functions, drop three unused wrappers
pypaths: keep filename whitespace, refuse empty paths in existence checks, add two TypeScript-parity functions, drop three unused wrappers
- paths.py and project_root.py keep surrounding whitespace in path input; blank input is still refused.
- file_exists and directory_exists answer False for an empty string instead of testing the working directory.
- Added normalize_relative_name and real_path_if_present, matching ts/tspaths.
- Removed create_link, set_permissions and path_list_delimiter: each only renamed a standard-library call and no project imports them. mutations.py and its test are archived.
- Added ts/tspaths/tests/path_cases.json, run by py/pypaths/tests/test_shared_cases.py.

## [2026.11.15.1978] - tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)
tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)

ts/tspaths: tests/paths.test.ts drops the pathListDelimiter case; tests/ensure-directory-log.test.mjs opens the tspaths.directories target in a scratch folder and reads the log file back for a new directory (Info intent and Success), an existing one (Verbose) and a blocked one (intent only, EEXIST propagates, no Success). npm test builds src, compiles the tests, runs the original suite and node --test tests/*.test.mjs. README, ARCHITECTURE and INDEX describe the src layout, the ensureDirectory records and the tslogger import.
ts/tsvalidate: npm test now builds and runs ../../tests/path-capabilities.test.mjs with node --test, so the package test command executes the acceptance assertions; README Verification states it.
docs/architecture/paths-contract.md and py/pypaths/docs/README.md: the TypeScript mirror list drops pathListDelimiter; Python path_list_delimiter stays, and TypeScript callers read path.delimiter from node:path.
Observed: ts/tspaths npm test passes (original suite plus 3 log tests); ts/tsvalidate npm test passes 5 of 5; tests/path-capabilities.test.mjs passes 5 of 5 through axon_run_script; both dist entries import under plain Node ESM. Consumer suites: tsmcp 8 of 8; tsconfig 29 and tsprocess 74 pass with CMLOG_LEVEL=debug, and at the default Info file gate 1 and 4 tests that assert Debug and Verbose lines fail, as before this change.

## [2026.11.03.1730] - 2026-11-03
Task #3187: index pypaths mutation implementation and regression suite.

## [2026.11.03.1729] - 2026-11-03
Task #3187: record mutation responsibility and Python/TypeScript async distinction in pypaths architecture.

## [2026.11.03.1728] - 2026-11-03
Task #3187: document pypaths link and permission signatures, native error and symlink semantics, and bootstrap-safe caller audit boundary.

## [2026.11.03.1725] - 2026-11-03
Task #3187: format mutation regression cases for Ruff without changing assertions.

## [2026.11.03.1724] - 2026-11-03
Task #3187: format mutation regression cases for Ruff without changing assertions.

## [2026.11.03.1723] - 2026-11-03
Task #3187: format relative-link regression signature for the repository Ruff configuration.

## [2026.11.03.1722] - 2026-11-03
Task #3187: keep py/pypaths/tests/test_mutations.py import/export ordering consistent with Ruff.

## [2026.11.03.1721] - 2026-11-03
Task #3187: keep py/pypaths/__init__.py import/export ordering consistent with Ruff.

## [2026.11.03.1720] - 2026-11-03
Task #3187: keep py/pypaths/__init__.py import/export ordering consistent with Ruff.

## [2026.11.03.1719] - 2026-11-03
Task #3187: test pypaths relative/directory/dangling links, no overwrite or parent creation, permission changes and symlink following, native failure identity and invalid input types.

## [2026.11.03.1718] - 2026-11-03
Task #3187: list create_link and set_permissions in pypaths __all__.

## [2026.11.03.1717] - 2026-11-03
Task #3187: expose pypaths mutation functions through the package entry for direct canonical consumption.

## [2026.11.03.1716] - 2026-11-03
Task #3187: add pypaths create_link and set_permissions native mutation primitives. They create no parents, never overwrite a link destination, and propagate OS failures; caller operational boundaries retain audit ownership.

## [2026.11.01.1484] - 2026-11-01
pypaths/tspaths: task #2929 part 4, pypaths docs. py/pypaths/docs/README.md documents path_list_delimiter and join_path_list (entry handling, the empty-iterable result, TypeError and ValueError cases) and names the tspaths mirror and shared fixture; docs/INDEX.md lists path_list.py and tests/test_path_list.py; docs/ARCHITECTURE.md gains a Native Leaf Name and Path Lists section for leaf.py and path_list.py (pure, filesystem-free, no logger, independent of lexical.py and paths.py; js/jspaths and sh/shpaths parity is separate work). The tspaths mirror itself was verified in part 3: cd ts/tspaths && npm test prints "ts/tspaths smoke test passed", and a separate run through the built dist/index.js consumer entry matched all 24 valid shared cases and threw the expected TypeError or RangeError for all 13 invalid ones.

## [2026.11.01.1482] - 2026-11-01
pypaths: task #2929 part 2. pypaths __init__ exports join_path_list and path_list_delimiter. New py/pypaths/tests/test_path_list.py runs the shared ts/tspaths/tests/leaf_path_list_cases.json (seven path-list cases, nine invalid path-list cases, seventeen leaf cases checked against both leaf_name and Path(value).name, four invalid leaf inputs) plus delimiter-per-call, Windows-style ';' joins via a patched os.pathsep, path-like and generator input, bytes and single-path rejection, and a no-disk-access check. Fixture typo corrected before use (/a/b/ joined with /c//d is /a/b/:/c//d). Verified from the modules root: PYTHONPATH=py pytest -q py/pypaths/tests 108 passed (66 before, 42 new), ruff check on path_list.py, __init__.py and the new test clean.

## [2026.11.01.1481] - 2026-11-01
pypaths: task #2929 part 1 (Python first). New py/pypaths/path_list.py adds path_list_delimiter() (native os.pathsep, read per call) and join_path_list(entries), the native path-list composition MyelinDrite #2832 needs for PYTHONPATH in place of direct os.pathsep.join. join_path_list keeps entries exactly as given (no trim, normalize, absolutize or disk check; duplicates and relative entries stay) and returns "" for an empty iterable; it raises TypeError for a bare string/bytes/path argument, a non-string non-path-like entry, or an empty or whitespace-only entry (a path list reads it as the current directory), and ValueError for an entry containing the delimiter or a NUL (it would split or truncate). Exported from pypaths. Shared fixture ts/tspaths/tests/leaf_path_list_cases.json (leaf, leaf_invalid, path_list, path_list_invalid) added for the py and ts tests that follow; leaf_name from #2927 is unchanged. Tests, docs and the tspaths mirror land in the next entries.

## [2026.11.01.1458] - 2026-11-01
Tasks #2919 and #2927 (pypaths). #2927: new py/pypaths/leaf.py exports leaf_name(path) -> str, the native final path component equal to Path(path).name: trailing separator ignored, "" for the empty string, ".", and bare or UNC roots, nothing trimmed or translated, no disk access, TypeError for non-path input. Exported from pypaths; tests/test_leaf.py covers POSIX boundaries, path objects, symlinks, no-disk-access and Windows rules; README and docs/INDEX.md document it. lexical.py and project_relative_path are untouched. #2919: py/INDEX.md inventory lines for pypaths (project_relative_path, leaf_name) and pyprocess (spawn_managed) updated. Verified through axon_run_script pytest on py/pypaths/tests with pythonpath=py: 66 passed (36 existing including all lexical tests, 30 new). Parity: ts/tspaths, js/jspaths and sh/shpaths need separate mirror work for project_relative_path and leaf_name; not started here.

## [2026.10.31.1436] - 2026-10-31
Task 2987 (Muninn finding 3): py/pypaths gains contained_real_path(root, relative), exported from pypaths. It returns the real path of relative under root only when relative is not absolute, has no '..' segment, passes through no symbolic link below the root, and resolves inside the real root (root itself may be reached through links); otherwise it returns None. Consumers that read documents named by data use it instead of resolving and testing containment locally. Covered by py/pypaths/tests/test_paths.py.

## [2026.10.30.1309] - 2026-10-30
Task #2979 R2: pypaths architecture references the renamed paths technical contract; lexical boundary semantics are preserved.

## [2026.10.30.1308] - 2026-10-30
Task #2979 R2: pypaths index resolves CONTRACT.md and describes module technical authority accurately.

## [2026.10.30.1307] - 2026-10-30
Task #2979 R2: expose pypaths technical contract as CONTRACT.md; relative symbolic link resolves to paths-contract.md without copying authority.

## [2026.10.30.1306] - 2026-10-30
Task #2979 R2: repair pypaths contract link to the renamed canonical paths technical contract before renaming the exposure.

## [2026.10.29.1245] - 2026-10-29
Task 2919: register the pypaths verification entry in the entry-point-only bootstrap regression.

## [2026.10.29.1243] - 2026-10-29
Task 2919: make path-object and symlink tests platform-native, scope POSIX cases explicitly and assert lexical mapping performs no stat, lstat or realpath calls.

## [2026.10.29.1241] - 2026-10-29
Task 2919: align the file map description with the corrected entry-point loading contract.

## [2026.10.29.1240] - 2026-10-29
Task 2919: distinguish legacy normalization input validation from lexical filename preservation in the architecture error contract.

## [2026.10.29.1239] - 2026-10-29
Task 2919: index the lexical implementation and focused boundary tests in the pypaths file map.

## [2026.10.29.1238] - 2026-10-29
Task 2919: document lexical mapping ownership, its filesystem-free dependency boundary and separate cross-language parity scope.

## [2026.10.29.1235] - 2026-10-29
Task 2919: document project_relative_path parameters, return cases, native-platform semantics, filename preservation and its explicit non-security and consumer-locator boundaries.

## [2026.10.29.1234] - 2026-10-29
Task 2919: correct pypaths loading documentation to require the whole-repository link, launcher PYTHONPATH and one no-argument entry-point bootstrap.

## [2026.10.29.1231] - 2026-10-29
Task 2919: align lexical test imports with the installed lint ordering.

## [2026.10.29.1230] - 2026-10-29
Task 2919: make package exports explicit so static export checks recognize every existing function and the lexical mapping addition.

## [2026.10.29.1226] - 2026-10-29
Task 2919: use the active path implementation separator for lexical parent rejection, keeping native and Windows-semantic tests aligned.

## [2026.10.29.1225] - 2026-10-29
Task 2919: cover lexical mapping boundaries, dot segments, relative inputs, root equality, symlinks, filename text, public exports and Windows drive/UNC semantics in focused tests.

## [2026.10.29.1224] - 2026-10-29
Task 2919: expose project_relative_path through the public pypaths package without changing existing exports.

## [2026.10.29.1223] - 2026-10-29
Task 2919: add native-platform project_relative_path lexical strict-descendant mapping without filesystem access. Preserve filename whitespace and locator text; relative inputs, root equality and outside paths return None.

## [2026.10.26.1041] - 2026-10-26
#2741 rework H4, H5, H7 and the start of H8. H4: the canonical bootstrap (from pypaths import add_module_path, then add_module_path()) now runs before the first project import at both entry points, synapse/src/wake_bridge.py and mcp/connexon/connexon/server.py. H5: agent_launch/identity.py logs intent before each identity-command launch and before establish and release, and records every terminal failure (child could not run, non-zero exit, invalid JSON, incomplete establish data, refused release) through its named target; the lease token and the stdin request are never logged; tests prove both (9 tests pass, including a real pwsh child). H7: source_client.py (Memexon verification) uses pylogger (named target source-client), pyconfig get_env for the explicit child environment, and the project path registry key mcp.memexon_launcher with pypaths file_exists instead of a locally built path; intent and failure records added at the child launch. H8 in progress: synapse/src/identity.py moves to pylogger (named target identity), pyconfig and pypaths; _canon_dir keeps its name and its symlink resolution, which the install-directory guard depends on, by calling the new pypaths.real_path. Fleet Commons: pypaths gains real_path(*parts), the symlink-resolving sibling of resolve_path (os.path.realpath plus normpath), with three tests (pypaths suite 6 passed) and README entry; abspath-style resolution was not an acceptable substitute because a symlink into an install directory would then pass the guard.

## [2026.10.25.535] - 2026-10-25
refactor(1944 E): Normalize the bootstrap regression's import spacing.

## [2026.10.25.528] - 2026-10-25
test(1944 E): Guard all production Python libraries against repeated bootstrap and require one no-argument call in each known entry point.

## [2026.10.25.444] - 2026-10-25
docs(2708): Replace pypaths architecture's alternative family-link loading model with the required whole-repository bridge and launcher bootstrap.

## [2026.10.25.413] - 2026-10-25
docs(2708): Correct pypaths ownership consumption to the whole-repository link.

## [2026.10.25.376] - 2026-10-25
refactor(1944): Sort pypaths public export declarations without changing exported names.

## [2026.10.25.341] - 2026-10-25
test(1944): Get the bootstrap test's shared root from the canonical API; retain direct sys.path assertions only to verify that API's behavior.

## [2026.10.25.340] - 2026-10-25
test(1944): Check pypaths anchors against named canonical-root segments rather than deriving expected paths by parent crawling.

## [2026.10.25.339] - 2026-10-25
test(1944): Remove pypaths test bootstrap path injection; the test launcher provides the import root.

## [2026.09.26.003] - 2026-09-26
### chore(pypaths): Remove a stale export suppression

What changed:
- Removed the no-longer-applicable pypaths wildcard export suppression.

Why:
- The package re-export is intentional and should pass static analysis without stale exemptions.


## [2026.09.26.002] - 2026-09-26
### feat(pypaths): Add the canonical Python module loader

What changed:
- Added add_module_path(module_name) to inject the shared py root into sys.path exactly once.
- Validated the named canonical module before modifying sys.path.
- Added regression coverage for path insertion, idempotence, and test-process cleanup.

Why:
- Operator directive 22001 defines pypaths as the supported path-resolution entry point before direct imports such as pyconfig.


## [2026.09.05.001] - 2026-09-05

### chore(pypaths): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pypaths` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, __init__.py, __pycache__/, paths.py, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
