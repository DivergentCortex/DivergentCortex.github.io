# Shpaths Changelog

Changes to the `shpaths` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2195] - shpaths README states that ensure_directory writes no log record
shpaths README states that ensure_directory writes no log record

The API entry describes the mkdir call and its stderr diagnostic.

## [2026.12.13.2194] - shpaths writes no log records, matching pypaths
shpaths writes no log records, matching pypaths

paths.sh no longer sources shlogger, and ensure_directory no longer logs. A failure writes the mkdir diagnostic to stderr and returns 1, as pypaths raises. A script that sourced shpaths and called log without sourcing shlogger must source shlogger itself. shlogger's directory helper drops the nesting mute it no longer needs. The shpaths test writes its fixture files with printf.

## [2026.12.13.2191] - shpaths resolves project roots as pypaths does
shpaths resolves project roots as pypaths does

get_project_root scores the _modules link, the README.md and CHANGELOG.md links and docs/ instead of taking the nearest folder with package.json, pyproject.toml, .git or a CHANGELOG. resolve_project_root reports path, source, slug and indicators; a registry is read only with --registry FILE. load_project_paths takes the same arguments. shlogger's fixture projects carry a _modules link. The shell test suites are not yet run.

## [2026.12.13.2185] - Paths pages state that joining restarts at a later absolute part
Paths pages state that joining restarts at a later absolute part

The shell, TypeScript and JavaScript API pages describe join behavior as pypaths has it and name it as no containment check.

## [2026.12.13.2184] - shpaths tests run the shared path cases and state conditions in forms a static scanner reads
shpaths tests run the shared path cases and state conditions in forms a static scanner reads

test_paths.sh runs the normalize, join, join_absolute and resolve cases from path_cases.json and checks substrings through one has() helper.

## [2026.12.13.2183] - joinPath and join_path restart at a later absolute part, as pypaths.join_path does
joinPath and join_path restart at a later absolute part, as pypaths.join_path does

joinPath in tspaths and jspaths and join_path in shpaths now equal pypaths.join_path: a later absolute part replaces what came before it, so none of them is a containment check. shpaths normalization keeps exactly two leading slashes, as os.path.normpath does, and resolve_path never adds a second separator after "/". The shared path cases, join_absolute included, run in ts, js and sh. tsconfig resolveConfigPath drops leading separators after "~" so the result stays under the home directory.

## [2026.11.23.2149] - shlogger and shpaths docs: ARCHITECTURE describes bare-name init_log and load_project_paths
shlogger and shpaths docs: ARCHITECTURE describes bare-name init_log and load_project_paths
sh/shlogger/docs/ARCHITECTURE.md: the Behavior section now documents init_log NAME_OR_PATH [ENABLE_CONSOLE] [LEVEL] [START_PATH] (bare-name classification, LOGS resolved through shpaths load_project_paths in an isolated subshell from START_PATH or BASH_SOURCE[1], failure cases that return 1 before any directory is created); Components lists test_log_name.sh and the log_name_* fixtures; Dependencies names join_path and load_project_paths.
sh/shpaths/docs/ARCHITECTURE.md: Role and Behavior now cover load_project_paths [PATH] (empty-path refusal, project_paths.sh joined to the project root and sourced into the caller, status propagation, _shpaths_ local prefix).
Why: both pages still described the template-only init_log and omitted load_project_paths, contradicting logger.sh and paths.sh. No version manifest exists for sh/shlogger or sh/shpaths and the modules repo carries none, so no manifest moved.

## [2026.11.23.2148] - shlogger and shpaths: align contract signatures and split compound assertions in consumer fixture
shlogger and shpaths: align contract signatures and split compound assertions in consumer fixture

What changed:
- docs/architecture/logger-contract.md: updated the Shell init_log signature in API inventory and file-level table to name_or_path [console] [level] [start_path], and documented that Shell bare-name classification also excludes backslash separators on POSIX in addition to '.' and '..'.
- sh/shlogger/logger.sh: updated _cmlog_is_log_name comment to accurately state its stricter POSIX behavior relative to pylogger.
- sh/shpaths/docs/README.md: documented that load_project_paths propagates a non-zero exit status from sourcing project_paths.sh.
- sh/shlogger/docs/README.md: documented that consumer.sh runs from a consumer project root carrying the _modules link while test_log_name.sh runs from the modules root.
- sh/shlogger/tests/fixtures/log_name_consumer/ops/consumer.sh: split compound [[ ... && ... ]] expressions into individual [[ ... ]] assertions so Axon's shell segment parser does not treat expanded variables after && as command targets.

Why:
- Resolved peer-check findings F1 through F4 and removed compound && expressions inside [[ ... ]] in consumer.sh so a consumer-rooted seat can execute the real sourced proof through axon_run_script.

## [2026.11.23.2147] - shpaths and shlogger tests and docs: add load_project_paths assertions and document bare-name verification
shpaths and shlogger tests and docs: add load_project_paths assertions and document bare-name verification

What changed:
- sh/shpaths/tests/test_paths.sh: added load_project_paths assertions for empty-input rejection and missing project_paths.sh refusal.
- sh/shlogger/docs/README.md: documented test_log_name.sh and the log_name_consumer fixture under Verification.
- sh/shlogger/tests/fixtures/log_name_consumer/ops/consumer.sh: resolved fixtures directory directly through _modules/sh/shlogger/tests/fixtures without parent traversal segments.

Why:
- Keep shpaths tests, shlogger verification docs, and the consumer fixture aligned with module-standards and bare-name init_log coverage.

## [2026.11.23.2146] - shlogger and shpaths: bare-name init_log through load_project_paths
shlogger and shpaths: bare-name init_log through load_project_paths

What changed:
- sh/shpaths/paths.sh: refined load_project_paths to pass explicit paths through get_project_root (rejecting empty input and preserving no-arg fallback), join project_paths.sh with join_path, and use prefixed local variables (_shpaths_root, _shpaths_script) so sourced project_paths.sh scripts cannot have root or script shadowed by Bash dynamic scoping.
- sh/shlogger/logger.sh: added _cmlog_is_log_name and _cmlog_named_log_path, and updated init_log NAME_OR_PATH [ENABLE_CONSOLE] [LEVEL] [START_PATH] to resolve bare <owning-system>.<functional-area> log names through shpaths load_project_paths in an isolated subshell (unsetting LOGS and muting nested logging), joining <LOGS>/<name>.log while preserving the existing path-template form and refusing empty inputs, invalid levels, missing calling files, absent project_paths.sh, or unset LOGS before mutating state or creating directories.
- sh/shlogger/tests/test_log_name.sh and sh/shlogger/tests/fixtures/: added bare-name init_log and load_project_paths tests and consumer project fixtures (log_name_consumer with ops/consumer.sh sourcing _modules/sh/shlogger/index.sh, log_name_missing_logs, and log_name_no_paths).
- sh/shpaths/docs/README.md, sh/shlogger/docs/README.md, docs/architecture/paths-contract.md, and docs/architecture/logger-contract.md: documented load_project_paths and bare-name init_log parity with pylogger.

Why:
- Shell consumers required a bare-name init_log contract matching pylogger so scripts pass <owning-system>.<functional-area> and resolve LOGS through the project's project_paths.sh rather than constructing log paths inline.

## [2026.11.21.2110] - Add shell project paths loader
Add shell project paths loader

Resolve the caller's project and source its project_paths.sh interface.

## [2026.11.02.1564] - 2026-11-02
Task #3030 rework: align shpaths fixture setup with canonical ensure_directory and shlogger writes, preserving existing smoke/discovery assertions. Capture failure streams without fixture redirections; assert exact status 1, recovery guidance for empty and whitespace input, persisted intent/completion/error records with caller attribution, and path-only stdout with console echo enabled.

## [2026.11.02.1561] - 2026-11-02
Task #3030 rework: shpaths requires its sibling canonical logger when log is not already loaded, rather than silently omitting logging if the logger file is absent. The logger's existing recursion boundary remains unchanged.

## [2026.11.02.1560] - 2026-11-02
Task #3030 rework: ensure_directory calls shlogger directly for intent, verified directory completion and contextual failures. Preserve mkdir diagnostics, resolved-path stdout and failure status; keep opt-in console echo out of path results. Routine directory detail uses Verbose and failures use Error.

## [2026.10.31.1439] - 2026-10-31
- Feature (shpaths): add canonical get_project_root project root discovery function to paths.sh. Resolves candidate or caller directory and traverses upward looking for _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md, or CHANGELOG.md markers. On failure: prints what/why/how to stderr, empty stdout, returns 1. Added comprehensive unit tests in sh/shpaths/tests/test_paths.sh.

## [2026.10.30.1362] - 2026-10-30
Task #2979 R2: shpaths now links to the shared paths technical contract through CONTRACT.md, eliminating a competing source.

## [2026.10.30.1361] - 2026-10-30
Task #2979 R2: archive the duplicate shpaths policy document after preserving public responsibilities/platform limitations in paths-contract.md; Axon verified its archive ZIP.

## [2026.10.25.423] - 2026-10-25
docs(2708): Correct shpaths ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shpaths): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shpaths` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, index.sh, paths.sh, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
