# Tslogger Changelog

Changes to the `tslogger` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.22.2244] - Repository and logger docs: align family rosters, jsdates entry and logger contract with current source
Repository and logger docs: align family rosters, jsdates entry and logger contract with current source

- docs/architecture/logger-contract.md: safe exception recording covers tslogger and jslogger logError alongside pylogger and shell; redaction scope names the PowerShell Witness shape-only rule; intake unknown-target wording matches tslogger isTargetKnown (opened, declared or delivery-configured) and scopes the default-target fallback to non-intake calls.
- docs/INDEX.md: adds the ts-consumer-matrix.md link; jslogger and jsdates entries match current entries.
- js/INDEX.md: jslogger and jsdates rows match source; removes the stale logs/cmlog.log fallback claim.
- ts/INDEX.md: tslogger family entry, source-backed status roster, tsidentity and tsmcp contract links; removes error contracts from later expansion.
- py/INDEX.md: pylogger entry describes rotation, daily ZIP publication, redaction, error recording and client log intake; removes the stale pending rotation/archive gap claim.
- docs/architecture/portable-module-layout.md: jsdates index.js entry and jslogger export surface.
- docs/ARCHITECTURE.md: PowerShell tree label names the native ps* families.
- js/jslogger/docs/README.md: console scan line and file field match pylogger; removes the stale divergence claim.
- ts/tslogger/docs/README.md and ARCHITECTURE.md: intake target rule includes delivery-configured targets.
No source code changed.

## [2026.12.22.2243] - Logger family docs: reconcile client-log intake, redaction and family indexes with current source
Logger family docs: reconcile client-log intake, redaction and family indexes with current source

- py/pylogger/docs/README.md: the 180000-byte limit rationale matches the code (60000 UTF-16 code units are at most 180000 UTF-8 bytes); redaction parity names jslogger and records that the PowerShell Witness has no key=value pattern.
- py/pylogger/docs/ARCHITECTURE.md: Browser Log Ingestion covers check_client_log_request, the JSON-quoted line fields and the shared client_log_cases.json suite.
- py/pylogger/docs/INDEX.md: adds the key=value and shared redaction parity tests, and archive.py now describes the daily ZIP sweep used by logger rotation.
- ts/tslogger/docs/INDEX.md: full file map including client-log.ts, sanitize.ts, redaction.ts, error-recording.ts, dist entries and tests.
- ts/tslogger/docs/ARCHITECTURE.md: names archive.ts, redaction.ts, sanitize.ts, error-recording.ts and client-log.ts; Browser entry names both Node and Python receivers; adds the Client log intake section.
- ts/tslogger/docs/README.md: documents logError, the added Node exports, both intake receivers, the shared redaction cases across pylogger, tslogger, jslogger and shlogger, and the test script scope.
- js/jslogger/docs/README.md: documents logError, browser.js, index.js exports and npm test scope.
- js/jslogger/docs/ARCHITECTURE.md: components and behavior cover redaction, sanitize, client-log, error-recording and browser.js; boundaries name jsdates, jspaths, lazy adm-zip and lazy jserrors.
- js/jslogger/docs/INDEX.md: adds error-recording.js and every test suite.
- docs/architecture/logger-contract.md: records that intake compares the Origin authority without a request scheme.
No source code changed.

## [2026.12.15.2232] - Restore lazy dependency loading in tslogger and jslogger and merge existing cleanup manifests during loose-folder retirement
Restore lazy dependency loading in tslogger and jslogger and merge existing cleanup manifests during loose-folder retirement

Changes:
- Replaced eager top-level imports of tserrors/jserrors in ts/tslogger/src/error-recording.ts and js/jslogger/error-recording.js with lazy loading inside logError().
- Replaced eager top-level import of tspaths loadProjectPathsSync in ts/tslogger/src/logger.ts with lazy loading inside namedLogPath().
- Updated retireLooseFolders and _retire_loose_folders across py/pylogger/archive.py, ts/tslogger/src/archive.ts, and js/jslogger/archive.js to append unseen non-empty lines from .archives/.cleanup_manifest.jsonl into an existing .archive/.cleanup_manifest.jsonl before unlinking the legacy file and removing .archives/.
- Added regression tests in ts/tslogger/tests/error-recording.test.mjs, ts/tslogger/tests/cleanup.test.ts, js/jslogger/tests/error-recording.test.js, js/jslogger/tests/archive.test.js, and py/pylogger/tests/test_archive.py.

Verification:
- Rebuilt tslogger and ran tests: 180/180 passing in ts/tslogger; 15/15 passing in py/pylogger/tests/test_archive.py (322/326 in pylogger/tests overall, 4 retained archive-pruning failures); 167/171 passing in js/jslogger (4 retained startup-cleanup failures); sh/shlogger smoke test exit 0.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.12.13.2224] - Error handling family in TypeScript and JavaScript, with safe error recording in both loggers
Error handling family in TypeScript and JavaScript, with safe error recording in both loggers

tserrors and jserrors port pyerrors: the closed code registry with the same fixed messages and advisory statuses, CortexError and its named subclasses, classifyError, publicError and toReport. Classification loads no logger, framework or credential backend. A domain error class is recognized by its registry mark under Symbol.for("divergentcortex.errorCode"), never by its name. Runtime system error codes stand where Python uses TimeoutError, PermissionError, FileNotFoundError, ConnectionError and sqlite3.Error. A cancellation or a thrown non-Error is refused with TypeError. toReport returns no frames when the stack header cannot be delimited from the frames.

tslogger and jslogger export logError, which records the code, error type, frames and context field names with every value omitted, in the same JSON text pylogger writes, attributed to the caller.

## [2026.12.13.2223] - tslogger and jslogger: the console scan line and file field match pylogger
### tslogger and jslogger: the console scan line and file field match pylogger

The console line is `[time]::[component]::[message]::[file:line]`, colored whole by severity. The CMTrace `file` field in tslogger is the source file and line, not the function name, and the component is no longer shortened on the console. jslogger's `source` option, which no other family has, is removed; a caller names its component with `component`.

## [2026.12.13.2220] - Logger documents describe declareTarget, closeLog and consoleLevel
### Logger documents describe declareTarget, closeLog and consoleLevel
The logger contract and the tslogger and jslogger READMEs describe the declare-and-drop target behavior, closeLog and consoleLevel.

## [2026.12.13.2219] - declareTarget, closeLog and consoleLevel in the TypeScript and JavaScript loggers
### declareTarget, closeLog and consoleLevel in the TypeScript and JavaScript loggers
jslogger gains declareTarget: records for a declared name no host has opened are dropped, never written to the default target. tslogger and jslogger gain closeLog, which releases one target or all of them, and the initLog option consoleLevel, which filters the console only and refuses an unknown name with RangeError before any file opens. These match pylogger declare_target, close_log and console_level.

## [2026.12.13.2218] - Logger and paths documents describe name-only init_log in TypeScript and JavaScript
### Logger and paths documents describe name-only init_log in TypeScript and JavaScript
The logger contract, the tslogger, jslogger and tspaths READMEs and the paths contract describe the log-name form, the path script and loader each language uses, loadProjectPathsSync, and that an installed tslogger copy needs a tspaths copy beside it.

## [2026.12.13.2217] - Name-only init_log in TypeScript and JavaScript
### Name-only init_log in TypeScript and JavaScript
tslogger and jslogger accept a log name ("connexon.server") as pylogger does: a name has no separator and no .log suffix, and the file goes into LOGS of the project_paths script of the project that contains the calling file, or of options.start. A path script without LOGS is refused. tspaths adds loadProjectPathsSync, which requires project_paths.ts and returns the same instance as loadProjectPaths; tslogger imports it, so an installed copy of tslogger needs a tspaths copy of this version beside it. jslogger attributes a caller whose own file is named logger.js to that file.

## [2026.12.13.2212] - tslogger archives closed logs into the daily ZIP, as pylogger does
tslogger archives closed logs into the daily ZIP, as pylogger does

Every closed log in the folder, size-rotated or from an earlier day, goes into logs/.archive/.log_archive_YYYY-MM-DD.zip at initLog, after a rotation and after midnight, and logs still in .archives/ day folders move into the same ZIPs. A source is removed only after the published ZIP reads back with the same bytes; a failed publication keeps the files, writes a warning record and retries after 60 seconds. The active file never passes 500 KB (an oversize record is truncated), newlines are escaped so a record is one line, and cleanupLogs archives expired logs instead of deleting them. initLog creates the active file and throws when it cannot. tslogger depends on adm-zip 0.6.1, loaded at first use.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.12.03.2170] - Client log intake contract documented across pylogger, tslogger and jslogger
Client log intake contract documented across pylogger, tslogger and jslogger

- py/pylogger/CONTRACT.md gains a Client log intake section. It covers:
  - the pre-read check and the bounded-stream path;
  - rule order and refusal codes;
  - the exact same-origin rule and the line text with its JSON quoting;
  - unknown-target behavior and the shared case file;
  - the known JSON number divergence.
- It also records that PowerShell Witness and shlogger have no receiving side, because the beacon endpoints are Python and Node services.
- It records the open jslogger gap: writeLog does not redact.
- The pylogger README documents check_client_log_request, the new same-origin wording and the JSON-quoted line.
- The tslogger README adds key=value redaction, scrub and a Client log intake section.
- The jslogger README and INDEX list redaction.js, sanitize.js, client-log.js and their tests.
- The pylogger and tslogger INDEX entries are updated.

## [2026.12.03.2167] - tslogger: client log ingestion, scrub and key=value redaction ported from pylogger
tslogger: client log ingestion, scrub and key=value redaction ported from pylogger

- New in the Node entry: checkClientLogRequest and ingestClientLog (with check_client_log_request and ingest_client_log aliases), the CLIENT_LOG_* refusal codes and CLIENT_LOG_MAX_BODY_BYTES (180000).
- They apply the same rules in the same order as pylogger, with the same bounds and redaction. They write the same line text, proven by the 79 shared cases in tests/client_log_cases.json.
- An unknown target throws instead of falling back to the default target. A declared target that no host opened drops the record.
- New scrub and REDACTED_VALUE, ported from pylogger: lone surrogates become ?, CR, LF and the CMTrace terminator are escaped, a value matching a credential pattern is replaced whole, and length is bounded at 200 characters counted in code points.
- redact gains pylogger's key=value credential pattern, so every tslogger line and the browser entry now mask password=, pwd=, token= and similar values the way pylogger does.
- New isTargetKnown(name).
- The browser entry is unchanged otherwise. Tests: tests/client-log.test.mjs.

## [2026.12.03.2166] - pylogger: client log lines use JSON quoting, an explicit same-origin rule and shared parity cases
pylogger: client log lines use JSON quoting, an explicit same-origin rule and shared parity cases

- ingest_client_log and check_client_log_request now write every quoted field (context, source, client_target, message, origin, pre-read body_length) as a JSON string literal with every character outside printable ASCII escaped. This replaces Python repr quoting, so tslogger and jslogger write the same text.
- A non-string field renders as compact JSON and a falsy field renders empty. A whole-number line rides bare; any other line is quoted. data renders as compact JSON.
- The same-origin rule no longer uses urlsplit. A present Origin must be exactly scheme://authority, with a printable-ASCII authority that holds no path, query, fragment or userinfo. It must equal the Host header (spaces and tabs trimmed) without regard to ASCII case. A non-ASCII Host is refused.
- Content-Length is trimmed of spaces and tabs only.
- New shared case file ts/tslogger/tests/client_log_cases.json (79 cases), run by tests/test_client_log_parity.py here and by the tslogger and jslogger suites.
- redaction_cases.json gains six key=value credential cases.
- Known divergence: JSON number rendering (floats such as 1.0, integers past 2^53, integer-like object key order) follows each runtime, and the shared cases avoid it.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.14.1971] - pylogger: ingest_client_log receives browser log records from the tslogger createBeaconSink
pylogger: ingest_client_log receives browser log records from the tslogger createBeaconSink

py/pylogger gains client_log.py with ingest_client_log(record, *, origin, host, body_length, target, default_component, max_body_bytes=180000) -> ClientLogRefusal | None, exported with ClientLogRefusal and the four refusal codes client_log_cross_origin (403), client_log_too_large (413), client_log_invalid_record (400) and client_log_invalid_level (400). It is framework-free: the caller owns the route, the JSON decoding and the status; the function owns same-origin, size, JSON-object and level checks, redaction before bounding, CR, LF and CMTrace terminator escaping, a component restricted to [A-Za-z0-9._-] so a client cannot inject CMTrace attributes, and the local-time stamp that log() applies at ingestion (a client timestamp is never read). Corrections to the first consumer's receiver (MyelinDrite routes_client_log.py): an unhashable level is refused instead of raising, Origin null with no Host is refused, the size default is 180000 bytes because the sink's 60000-character body can exceed 70000 bytes in UTF-8, and truncation names the full length. tests/test_client_log.py adds 36 cases; the pylogger suite is 195 passed. README, ARCHITECTURE and INDEX document the function and its codes; ts/tslogger README and ARCHITECTURE name it as the receiving end for createBeaconSink. No tslogger source changed: the record shape agrees.

## [2026.11.14.1970] - tslogger browser documentation parity: typed frontends import the /browser subpath
tslogger browser documentation parity: typed frontends import the /browser subpath
ts/tslogger docs/README.md Browser entry section now imports from "@modules/tslogger/browser" and states that TypeScript resolves the bare "@modules/tslogger" to the Node declarations (dist/index.d.ts, listed before the "browser" condition), which do not declare initBrowserLog, the sinks, logError, logBoundaryError or installWindowErrorHandlers (TS2305); a bundler still reaches dist/browser.js through the "browser" condition. docs/architecture/logger-contract.md carries the same statement in its browser paragraph.
Finalizes the tslogger browser-safe entry (task 2742): package.json and package-lock.json move to this slot.

## [2026.11.14.1969] - tslogger README states which transcript methods return redacted data
tslogger README states which transcript methods return redacted data
ts/tslogger/docs/README.md, Per-execution transcript: records() returns records as delivered (log() has already redacted message; structured data is not redacted), so a host persisting redacted output exports through toText() or toJsonLines() and persists that string. Matches src/transcript.ts, where redact and redactData apply only in those two exports. Release finalization for the canonical sink/context delivery work: package.json and package-lock.json carry this slot in npm form.

## [2026.11.14.1967] - tslogger browser entry wired: exports condition, root barrel, redacted sink data, tests and docs
tslogger browser entry wired: exports condition, root barrel, redacted sink data, tests and docs
- package.json exports: the "." entry gains a "browser" condition to dist/browser.js and a "./browser" subpath; the root browser.ts is a barrel over dist/browser.js.
- redaction.ts gains redactData; the beacon sink and the transcript redact every string in structured data, and the window error handler redacts the script URL.
- tests/browser.test.mjs: import-graph walk (no node: module, no process), record shape and caller attribution, sink failure naming, beacon payload, sendBeacon and fetch paths, error and boundary records, window handlers.
- Proven by a Vite library build of a consumer importing @modules/tslogger and @modules/tslogger/browser through an @modules alias: the bundle holds no fs, path, os or process, and posts records through a fake sendBeacon.
- README, ARCHITECTURE, CONTRACT and INDEX document the browser entry and the transcript.

## [2026.11.14.1966] - tslogger rework: per-execution transcript sink, named sink failures, concurrency tests, cleanup visibility, reported rotation failures
tslogger rework: per-execution transcript sink, named sink failures, concurrency tests, cleanup visibility, reported rotation failures
- Added src/transcript.ts: runWithTranscript, currentTranscript and transcriptSink give each execution an isolated, bounded, redacted in-memory transcript (AsyncLocalStorage, no global buffer); exported from src/index.ts.
- delivery.ts is now the Node binding of delivery-core.ts; sink failures print `[tslogger] sink[N] failed` with the configured position and never the record or error text.
- logger.ts takes LogOptions and the level tables from types.ts and levels.ts; the depth option is documented as an internal provenance control with no wrapper guidance.
- Rotation and archive failures other than a missing path now report through reportLogFailure instead of an empty catch.
- cleanupLogs logs its start and each deletion at info and its totals at success, so the default file level records a cleanup.
- Tests: overlapping AsyncLocalStorage requests with failure isolation, sink identification, transcript isolation and redaction, cleanup visibility and rotation failure reporting. README documents each.

## [2026.11.14.1965] - tslogger gains a browser-safe entry source: shared delivery core, browser log, sinks and error interface
tslogger gains a browser-safe entry source: shared delivery core, browser log, sinks and error interface
ts/tslogger src gains the browser entry: types.ts and levels.ts (the record, sink, option types and level ranks, importing nothing), delivery-core.ts (the sink, context, target and error-mirror mechanism with the runtime pieces injected through a DeliveryPlatform) and delivery-browser.ts (its browser binding: console.error and a depth counter), browser-log.ts (log() with redaction, V8 and Firefox/Safari caller parsing and delivery), browser-sink.ts (createBeaconSink with navigator.sendBeacon and a fetch keepalive fallback, createConsoleSink, initBrowserLog), browser-errors.ts (logError, logBoundaryError for React boundaries, installWindowErrorHandlers for window error and unhandledrejection) and browser.ts (the export surface). Nothing in that graph imports fs, path, os, process or node:async_hooks. The Node entry is untouched in this step; wiring delivery.ts onto the core, the package exports map, tests and docs follow.

## [2026.11.14.1964] - tslogger documents its packaged-consumer layout and the tsconfig and tsdates versions it needs
tslogger documents its packaged-consumer layout and the tsconfig and tsdates versions it needs
docs/ARCHITECTURE.md of ts/tslogger now states the packaged layout: tslogger, tsconfig and tsdates are installed side by side because the imports are relative, tsconfig need not export dist/env.js as a subpath (a relative import ignores the exports map; the subpath itself is refused with ERR_PACKAGE_PATH_NOT_EXPORTED), and package.json declares no dependencies on them, as tsprocess declares none on tslogger. Versions checked in the packed copies Axon vendors: tsconfig 2026.11.1-1495 and tsdates 2026.11.1-1535 carry what tslogger imports. Verified with a scratch node_modules/@modules layout of those two installed copies beside the rebuilt tslogger dist: initLog, info and verbose records and the exact CMTrace line all work.

## [2026.11.14.1963] - tslogger npm test runs the root logger, cleanup and delivery tests against the compiled implementation
tslogger npm test runs the root logger, cleanup and delivery tests against the compiled implementation
ts/tslogger npm test now also compiles tests/logger.test.ts, tests/cleanup.test.ts and tests/delivery.test.ts with the new tsconfig.tests.json (emitted beside the sources and the root barrels, ignored by git) and runs them with the .mjs suites. The old glob dist/tests/*.test.js matched nothing, so these three suites were never part of npm test; they now run unchanged against dist through the root barrels. 64 of 64 pass.

## [2026.11.14.1962] - tslogger consumes tsconfig and tsdates; root files become barrels over dist
tslogger consumes tsconfig and tsdates; root files become barrels over dist
ts/tslogger reads CMLOG_PATH and CMLOG_LEVEL through tsconfig getEnv (the leaf tsconfig/dist/env.js, so there is no import cycle with tsconfig's own tslogger use) and formats the CMTrace time, date and YYYYMMDD stamp through tsdates formatCmtraceTime and formatLocalDateStamp. The inline process.env reads, the pad and dateStamp helpers and the inline date-field formatting are gone, and the public _cmtraceTime is the tsdates function. CMTrace output is byte-identical to the previous implementation: 4725 comparisons of formatCMTrace, _cmtraceTime, getDatedLogPath and getDatedStartupLogPath over 75 dates (DST edges included), 9 level inputs and two option shapes, under TZ America/Los_Angeles, Pacific/Kiritimati and UTC. The one difference is that formatCmtraceTime and formatLocalDateStamp refuse an invalid Date with a TypeError, where the inline code wrote NaN fields; log() always formats a valid current date.
The root index.ts, logger.ts and cleanup.ts were stale pre-delivery copies that lacked configureLogging, declareTarget, the level gate and redaction, so tests/delivery.test.ts did not compile against them. The two stale files were archived and all three root files are now one-line barrels over dist (index.ts over dist/index.js).
Verified: tests/logger.test.ts, tests/cleanup.test.ts and tests/delivery.test.ts, compiled unchanged, pass against the compiled implementation; npm test passes 55 of 55 including the new tests/foundations.test.mjs (exact CMTrace line, dated stamp, CMLOG_PATH and CMLOG_LEVEL through a child process, and a src scan for process.env and date-field formatting). dist rebuilt; logger.js and logger.d.ts carry the change and redaction differs by one comment line. docs/ARCHITECTURE.md gains a Foundations section and drops the deferral paragraph.

## [2026.11.10.1920] - #2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
#2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
Landed the reviewed #2902 candidate (both ravens PASS on R12) into the live ts/ tree in one step, per acceptance 4 and CM-001. tsidentity: new src errors, resolver, connection, signal, types and an index exporting the pyidentity port (autoRegister, verifyProcessBinding, getProcessSeatId, getBindingState, resetBindingState, resolveCurrentProcess, bindingIsOpen, detachCurrentProcess, closeOpenBindingForReservation, canonicalize, ConnectionBindingState, BindingRefused and the host interface types); the host supplies conn/atomicWrite and connectFn and tsidentity opens no database. Retired legacy surface (CallerIdentity, configureCaller, resolveCaller and the binding, caller, example and paths modules, their dist output and the legacy tests and parity table) archived with axon_archive_file. tslogger: declareTarget and declare_target (additive). tsprocess: inspectProcessLink, isProcessIdentity, sameProcess, ProcessLink, inspectStdioClient, InspectStdioClientOptions, StdioClient (additive). Docs: tsidentity README, ARCHITECTURE (function map and difference ledger), INDEX, TOOLS, logs README; ts/INDEX.md; logger-contract and identity-contract TypeScript Port section. Verified before landing: compile check of every live TS consumer (myelindrite daemon, visage foundation, chrome-devtools-mcp: zero new diagnostics) and an export-surface diff showing tslogger and tsprocess are purely additive; the only breaking change is the tsidentity removals, which Axon migrates in its S3 branch in the same window.

## [2026.11.08.1864] - Task #3300: redaction shared fixture stored without credential-shaped text and now tracked
Task #3300: redaction shared fixture stored without credential-shaped text and now tracked
ts/tslogger/tests/redaction_cases.json keeps all 21 shared cases but writes the credential-shaped inputs with JSON unicode escapes for one character of each token prefix, so no committed text matches the redaction patterns; every JSON parser decodes it to the identical strings, so the tslogger, pylogger, shlogger and Witness suites need no change. Verified: decoded cases equal the recovered original, the raw file text is unchanged by the tslogger redactor (the original text was not), tslogger 25 of 25, pylogger redaction 45 passed, Witness Redaction.Tests.ps1 all pass, jq reads identical input lengths. The fixture's entry is removed from .gitignore. py/pylogger/tests/test_redaction.py keeps its Local Commit ignore entry: Axon masks credential-shaped text in reads, so it cannot be edited through Axon and needs its owner. Supersedes the untracked state described in slots 1859 and 1860.

## [2026.11.08.1859] - Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
ts/tsprocess execFileWithInput no longer discards every stdin error: an early-closed pipe (EPIPE) is logged at debug and stays harmless, and any other stdin failure is logged at warning with its sanitized native code, without changing the returned result; a test asserts EPIPE is not logged as a failure. dist rebuilt. ts/tslogger/tests/redaction_cases.json, the shared fixture read by the tslogger, pylogger and Witness redaction tests, was never committed and was lost in the 2026-11-08 ts/ deletion incident; it is restored byte-for-byte from the complete read-back in Palimpsest conversation dae3ad6a (cross-checked against 40721c4a) and is now tracked. tslogger 25 of 25 and pylogger redaction 45 of 45 pass.

## [2026.11.01.1470] - 2026-11-01
Task #3057 (follow-up to #3055), part 2: shlogger and the PowerShell Witness redact like pylogger and tslogger. shlogger: new sh/shlogger/redaction.sh with redact TEXT (GNU sed -E -z, LC_ALL=C; same patterns and [REDACTED] replacement; trailing newlines preserved); logger.sh sources it and log() redacts the message before the file line and the console echo, no opt-in; new sh/shlogger/tests/test_redaction.sh (needs jq) runs the 21 shared cases plus file and console checks. PowerShell Witness: new Private/ConvertTo-WitnessRedactedText.ps1 (.NET regex, same patterns and replacement), dot-sourced by the loader before the public functions; Write-Log redacts $Message before building the CMTrace and console lines (Write-LogFinal goes through Write-Log); new tests/Redaction.Tests.ps1 runs the same 21 shared cases (ts/tslogger/tests/redaction_cases.json) plus a Write-Log file-line check. Results: all 21 shared cases pass in pylogger, tslogger, shlogger and the Witness with identical expected output. Docs: tslogger and shlogger READMEs and Witness ARCHITECTURE.md describe redaction; shlogger now needs GNU sed. Not run: sh/shlogger/tests/test_logger.sh (Axon refuses it for its mkdir, unchanged).

## [2026.11.01.1469] - 2026-11-01
Task #3057 (follow-up to #3055), part 1: tslogger built-in secret redaction mirrors pylogger. New ts/tslogger/src/redaction.ts: redact(text) and REDACTED ("[REDACTED]") with the pylogger patterns and replacement text (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo, bounded scheme). log() redacts the message once before the file line, the delivered record and the console echo; formatCMTrace (and so logEarly) redacts too; redact and REDACTED are exported from src/index.ts (additive; tracked dist rebuilt, no package-scope or format change). Shared cases ts/tslogger/tests/redaction_cases.json (21 cases from the pylogger suite, including the PEM header-and-body case and the below-minimum negatives) run by ts/tslogger/tests/redaction.test.mjs and py/pylogger/tests/test_redaction_parity.py with identical expected output; tslogger package.json test script now also runs tests/*.test.mjs; tslogger npm test 34/34 pass, parity 21 passed. shlogger work for the same task starts with sh/shlogger/redaction.sh (redact function, GNU sed -z) and its source line in logger.sh; covered fully by the next entry.

## [2026.11.01.1465] - 2026-11-01
Task #2728 rework (Muninn REWORK of 2026-11-01). tspaths: getModuleRoot() threw ReferenceError ("__dirname is not defined") when called from the shipped ESM dist (reproduced under node, then fixed): it now derives the module directory from import.meta.url via fileURLToPath, API and signatures unchanged, dist rebuilt, and getScriptRoot() with no argument is unaffected. tests/paths.test.ts is now valid ESM (its own __filename/__dirname come from import.meta.url). package.json gains scripts.build and scripts.test and the devDependencies its lockfile already carried, so `npm ci && npm test` runs as the README says (smoke test passes). README no longer claims CommonJS output. Docs that deferred the Axon proof to #2706 (tsprocess docs/README.md, tslogger docs/ARCHITECTURE.md, tsmcp README.md) now cite the #2728 matrix (W23 Axon build and 13/13 import gate, W24 startup tests 7/7). No package-scope or module-format change.

## [2026.10.31.1440] - 2026-10-31
### Added / Changed
- **tslogger (`ts/tslogger`)**:
  - Implemented early logging functions `formatCMTrace`, `getDatedLogPath`, `getDatedStartupLogPath`, `logEarly` (with aliases `earlyLog`, `writeEarlyLog`, `write_early_log`) to allow startup failure reporting with canonical CMTrace line format and dated `srv_YYYYMMDD.log` paths before `initLog` is called (#2713).
  - Implemented archive-on-rotate (#2900): on size ceiling rotation (500 KB), move completed log file directly into `logs/.archives/YYYYMMDD/<name>_YYYYMMDD_NNN.log` in the same atomic operation with collision avoidance (`_${mtimeMs}`) and lost rename race tolerance.
  - Implemented stale sweep on `initLog` and prior-day archival on first write after midnight into `logs/.archives/YYYYMMDD/`.
- **pylogger (`py/pylogger`)**:
  - Implemented archive-on-rotate (#2900): updated `_next_sequence_info`, `_next_sequence_path`, and `_rotate_size` to place completed size-rotated sequence files into `logs/.archives/YYYYMMDD/<name>_YYYYMMDD_NNN.log` with collision avoidance and lost race handling.
  - Updated `_archive_stale` to sweep stale prior-day log files into `logs/.archives/YYYYMMDD/` on startup and midnight date rollover.
  - Updated test suites (`test_logger.py`, `test_archive.py`, `test_multiprocess_rotation.py`, `test_rotation_boundaries.py`, `test_stdlib_bridge.py`) for archive-on-rotate directory layout (64/64 tests pass).

## [2026.10.30.1350] - 2026-10-30
Task #2979 R2: tslogger exposes CONTRACT.md; logger APIs and console divergence remain preserved centrally.

## [2026.10.25.616] - 2026-10-25
fix(2712 rework): Complete cleanup mutation intent/outcome handling and retain safe native deletion failure codes without raw exception messages.

## [2026.10.25.615] - 2026-10-25
fix(2712 rework): Diagnose failed per-file cleanup metadata reads instead of silently skipping them, retaining the existing skip behavior.

## [2026.10.25.614] - 2026-10-25
fix(2712 rework): Handle logger cleanup directory discovery locally, recording native failure codes while preserving missing-directory and thrown-error behavior.

## [2026.10.25.612] - 2026-10-25
Keep root compatibility barrels and direct built-JS tests outside the logger implementation emit set (#2713).

## [2026.10.25.611] - 2026-10-25
Compile logger implementation from src/ to dist/ at equal sibling-import depth (#2713).

## [2026.10.25.610] - 2026-10-25
Preserve root logger index.ts consumption through the stable compiled declaration/runtime entry (#2713).

## [2026.10.25.609] - 2026-10-25
Keep the compiled logger public export surface unchanged after the approved implementation relocation (#2713).

## [2026.10.25.608] - 2026-10-25
Move registered sink/context delivery into the src/ implementation layer, preserving built public exports (#2713).

## [2026.10.25.607] - 2026-10-25
Move canonical logger cleanup into the matching src-to-dist implementation layout without changing its public API (#2713).

## [2026.10.25.606] - 2026-10-25
Relocate the logger implementation into src/ per Advisor DM72772 so source and dist sibling-import depth agree; root compatibility barrels follow (#2713).

## [2026.10.25.578] - 2026-10-25
chore(2708): Synchronize ts/tslogger/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.577] - 2026-10-25
chore(2708): Synchronize ts/tslogger/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.546] - 2026-10-25
Index the logger API, Axon behavior mapping and change history (#2713).

## [2026.10.25.545] - 2026-10-25
Map every Axon wrapper behavior to the registered logger API and record source-transfer provenance, caller evidence and remaining canonical-foundation dependency (#2713).

## [2026.10.25.544] - 2026-10-25
Document direct compiled logger consumption, registered delivery API, nonfatal failure contract, level mapping and explicit activation limits (#2713).

## [2026.10.25.543] - 2026-10-25
Cover metadata getter failures as a nonfatal post-file logging boundary (#2713).

## [2026.10.25.542] - 2026-10-25
Isolate record-construction failures so a metadata getter cannot break the host operation after the primary file write (#2713).

## [2026.10.25.541] - 2026-10-25
Register initialized log targets only after directory setup succeeds, so failed lazy initialization can retry rather than caching a broken target (#2713).

## [2026.10.25.540] - 2026-10-25
Test lazy creation, cached context, direct attribution, severity mirrors, stdout isolation, primary-before-relay delivery, sync/async failures and asynchronous relay recursion (#2713).

## [2026.10.25.538] - 2026-10-25
Export the registered logger configuration and strict sink/context record contracts at the family entry (#2713).

## [2026.10.25.537] - 2026-10-25
Integrate lazy subsystem targets and cached context into direct log calls; write file first, then mirror/relay an immutable record, isolating file and console failures from host operations (#2713).

## [2026.10.25.536] - 2026-10-25
Map original syslog emergency/alert/critical/notice levels to canonical CMTrace severity while preserving relay levels (#2713).

## [2026.10.25.534] - 2026-10-25
Create subsystem targets on first use through the configured resolver and canonical initLog, retaining existing explicit targets (#2713).

## [2026.10.25.533] - 2026-10-25
Carry optional structured relay data separately from durable CMTrace message text (#2713).

## [2026.10.25.532] - 2026-10-25
Allow a lazily registered log target to retain its configured subsystem component (#2713).

## [2026.10.25.531] - 2026-10-25
Wire canonical logger formatting to the registered delivery/context foundation without introducing a consumer wrapper (#2713).

## [2026.10.25.527] - 2026-10-25
Add registered tslogger context/target providers, immutable delivery records, syslog level types, stderr mirroring and isolated sync/async sinks with async reentrancy protection (#2713).

## [2026.10.25.486] - 2026-10-25
Add strict NodeNext tslogger build emitting runtime JS and declarations (#2712, #2713).

## [2026.10.25.482] - 2026-10-25
Add the tslogger package manifest for compiled JavaScript and declaration consumption by rootDir-limited services (#2712, #2713).

## [2026.10.25.432] - 2026-10-25
docs(2708): Replace tslogger ownership's manual-copy instruction with the whole-repository link and packaging contract.

## [2026.09.05.001] - 2026-09-05

### chore(tslogger): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `tslogger` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, cleanup.ts, index.ts, logger.ts, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `ts/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
