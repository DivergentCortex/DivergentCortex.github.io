# Jslogger Changelog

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

## [2026.12.14.2230] - jslogger archives closed logs when jspaths is loaded before the logger
jslogger archives closed logs when jspaths is loaded before the logger

- js/jslogger/archive.js takes ensureDirectory and joinPath from js/jspaths/paths.js instead of the jspaths index. The index loads this logger through bootstrap.js while it is still loading, so both functions were undefined and archiving failed with "joinPath is not a function".
- js/jslogger/tests/load-order.test.js: a fresh process that loads jspaths first archives a prior-day log.

## [2026.12.14.2229] - jspaths loads project_paths.cjs in an ES module project
jspaths loads project_paths.cjs in an ES module project

loadProjectPaths requires <root>/project_paths.js, or <root>/project_paths.cjs when the root has no project_paths.js. In a project whose package.json sets "type": "module" a .js file is an ES module, and require on Node 18 refuses it with ERR_REQUIRE_ESM, so such a project could not open a jslogger log by name; it now names its path script project_paths.cjs. project_paths.js wins when a root carries both. COMMONJS_PROJECT_PATHS_FILE is exported beside PROJECT_PATHS_FILE, the not-found message names both, and tests/load-project-paths.test.js covers the .cjs script and the precedence. The jspaths and jslogger READMEs and the paths and logger contracts name the .cjs case.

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

## [2026.12.13.2216] - Logger documents describe the ZIP archive in all four file loggers
### Logger documents describe the ZIP archive in all four file loggers

The logger contract, the jslogger README and the shlogger README and architecture state that pylogger, tslogger, jslogger and shlogger archive closed logs into daily ZIPs.

## [2026.12.13.2214] - jslogger archives closed logs into daily ZIPs, as pylogger and tslogger do
### jslogger archives closed logs into daily ZIPs, as pylogger and tslogger do

- Every closed log in a logs folder, size-rotated or from an earlier day, goes into `.archive/.log_archive_YYYY-MM-DD.zip` at `initLog`, after a rotation and after midnight. Logs found in `.archives/` move into the same ZIPs. A source is removed only after the ZIP reads back.
- A record that would take the active file past 500 KB closes it first; an entry over the ceiling is truncated with a marker. Newlines in a message are written as `\r` and `\n`.
- A file or archive failure is reported and no longer thrown to the caller of `log`. `initLog` throws when the active file cannot be created.
- `cleanupLogs` archives expired top-level logs; it no longer deletes them.
- A lock left by a dead publisher is broken after ten minutes. `adm-zip` is declared at 0.6.1 and loaded at first use.

## [2026.12.13.2203] - jsdates docs describe the shared behavior
### jsdates docs describe the shared behavior

- The jsdates README, architecture and index describe the pydates-equal API, the new components and `npm test`; the duplicate family-root README is archived.
- jslogger cleanup tests pass Date objects when reading today's date.

## [2026.12.13.2202] - jsdates mirrors pydates, with job and reset clocks and tests
### jsdates mirrors pydates, with job and reset clocks and tests

- jsdates reads numbers as epoch seconds, accepts the pydates grammar and range, and adds index.js, the job clock and the reset clock. normalizeDate, parseDate, ingestDate, startOfLocalWeek, spanDays and fmtIsoShort are removed.
- jsdates has tests over the fixtures every language runs; jslogger gains an `npm test` script, its browser test works on Node 22 and its cleanup tests pass Date objects.
- tsdates and pydates docs describe the shared range and exports.

## [2026.12.13.2200] - fix(dates): pass Date objects to the date helpers and document the Python grammar
### fix(dates): pass Date objects to the date helpers and document the Python grammar

jslogger hands jsdates Date objects, never millisecond numbers, because a number means epoch seconds in the dates family. The pydates README states the accepted input grammar, shift_local_date and the parity rule.

## [2026.12.13.2173] - docs(jslogger): name-only initLog attempted and withdrawn, no code change
docs(jslogger): name-only initLog attempted and withdrawn, no code change

A jspaths project-root resolver and a name form of jslogger initLog were written and then removed: Axon's script analysis refuses any script whose imports reach a computed require, which a project_paths loader needs. logger.js, jspaths/index.js and CONTRACT.md are back to their prior content; the two new files are in .archive/.

## [2026.12.03.2171] - jslogger: log and writeLog now redact every message
jslogger: log and writeLog now redact every message

- jslogger log and writeLog now redact every message before the file and the console, as pylogger and tslogger do.
- They use redaction.js, so the patterns are the same as the shared redaction cases.
- Before this change, any secret a JavaScript caller logged reached the file unmasked.
- client-log.js no longer redacts its line separately.
- New test: a token, a URL password and a password= value written through log never reach the file.
- The CONTRACT.md and README notes that called this an open gap are removed.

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

## [2026.12.03.2169] - jslogger: client log ingestion ported from pylogger
jslogger: client log ingestion ported from pylogger

- New client-log.js: checkClientLogRequest and ingestClientLog (with check_client_log_request and ingest_client_log aliases), the CLIENT_LOG_* refusal codes and CLIENT_LOG_MAX_BODY_BYTES (180000).
- They apply the same rules in the same order as pylogger and tslogger, with the same bounds and redaction, and write the same line text. The 79 shared cases in ts/tslogger/tests/client_log_cases.json prove it.
- A target never registered by initLog throws instead of falling back to the default target.
- Because writeLog does not redact, the composed line is redacted before it is written, as pylogger's log() does.
- index.js now also exports redact, REDACTED, scrub, REDACTED_VALUE and the client-log surface.
- New tests: tests/client-log.test.js, and tests/redaction.test.js, which runs the shared redaction cases.

## [2026.12.03.2168] - jslogger: redaction, scrub and isTargetKnown for client log ingestion
jslogger: redaction, scrub and isTargetKnown for client log ingestion

- New redaction.js (REDACTED, redact): the pylogger and tslogger patterns, including key=value credentials.
- New sanitize.js (scrub, REDACTED_VALUE, boundText): a port of pylogger scrub, bounding length in code points.
- logger.js exports isTargetKnown(name), true only for a target registered by initLog.
- These are the building blocks for the client log ingestion port (task 3981).
- writeLog itself still does not redact messages. That gap against the shared logger contract is recorded separately.

## [2026.11.15.1986] - jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites
jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites

registerModuleAlias now writes the registration completed (reused=false) success record after Object.defineProperty(Module, registry) succeeds, so a rejected registry write is never preceded by a completion record. The rollback suite now forces that write to fail, asserts the native resolver is restored, that a registration failed record names the root and cause, that no completed (reused=false) record exists for that root, and that a retry installs. The jspaths bootstrap, bootstrap-logging and rollback suites, the jsconfig config suite and the jsvalidate checks suite open their read-back log in a fresh mkdtemp directory instead of a shared /tmp file. The jslogger suite deletes CMLOG_PATH before requiring the logger so its default-fallback assertion passes when the host exports that override, as the Axon runner does. README test notes updated.

## [2026.10.30.1433] - 2026-10-30
Task #2979 R2: jslogger README labels its no-init/default-file behavior as an observed legacy implementation gap, not an approved exception. Consumers must initialize declared causal targets; removing fallback behavior remains the Modules implementation owner's work.

## [2026.10.30.1415] - 2026-10-30
Task #2979: separate required dated basenames from actual rotation/archive/console defects after rereading the approved naming standard.

## [2026.10.30.1414] - 2026-10-30
Task #2979: correct JavaScript example: the logger-added date is required by operator56432, not an implementation defect.

## [2026.10.30.1413] - 2026-10-30
Task #2979: JavaScript logger API documents legacy behavior without authorizing an exception to canonical rotation/archives.

## [2026.10.30.1412] - 2026-10-30
Task #2979: JavaScript logger example uses a canonical process target and labels legacy dating as an implementation gap.

## [2026.10.30.1411] - 2026-10-30
Task #2979: JavaScript logger README routes policy to Toolbox and resolves the current technical contract.

## [2026.10.30.1352] - 2026-10-30
Task #2979 R2: jslogger exposes CONTRACT.md, preserving five-field console divergence as observed implementation rather than rival policy.

## [2026.10.30.1351] - 2026-10-30
Task #2979 R2: jslogger binds to consolidated source-backed logger contract.

## [2026.10.29.1237] - 2026-10-29
Task 2900: verify simultaneous publication, temporary cleanup and lock cleanup failures retain the primary cause, secondary evidence and originals.

## [2026.10.29.1236] - 2026-10-29
Task 2900: preserve primary archive failures if releasing the publisher lock also fails, retaining the secondary lock cleanup evidence.

## [2026.10.29.1233] - 2026-10-29
Task 2900: preserve primary archive errors when temporary cleanup also fails; retain cleanup evidence and accurate verified-removal counts.

## [2026.10.29.1232] - 2026-10-29
Task 2900: retain the primary JavaScript archive failure while arranging temporary-workspace cleanup.

## [2026.10.29.1228] - 2026-10-29
Task 2900: remove direct destructive fixture teardown from the archive test body after the Axon runner refusal. Tests now identify isolated directories for governed Axon archival instead.

## [2026.10.29.1227] - 2026-10-29
Task 2900: add isolated JavaScript archive regressions covering compressed ZIP read-back, components/days/rotations, replay and collisions, corrupt/busy/denied publication, source races, published verification and partial deletion counts.

## [2026.10.29.1222] - 2026-10-29
Task 2900: add the JavaScript transactional daily ZIP archive foundation, with per-day publisher locks, verified atomic publication, collision preservation and unchanged-source checks. Not wired into the live logger until dependency and isolated tests pass.

## [2026.10.29.1221] - 2026-10-29
Task #2848: finalize js/jslogger/package.json at npm version 2026.10.29-1220, the npm form of release slot 2026.10.29.1220. Preserve CommonJS loading. This entry records the manifest synchronization; it does not designate another component release. Controlling family changelog: js/jslogger/docs/CHANGELOG.md. No lockfile exists for this component; Witness and consumers are not versioned by this change.

## [2026.10.27.1124] - 2026-10-27
#2848: Promote the JavaScript logger to canonical js/jslogger (moved from ps/DivergentCortex.Witness/js/jslogger, no second copy left). Default fallback log path is CMLOG_PATH else logs/cmlog.log (Palimpsest's bare cmlog.log copy diverged). Brought logger.js back to logger-doctrine: CMTrace component is the calling function, console scan line is [timestamp]::[component]::[message]::[script]::[source]. Fixed the stale smoke-test assertion that required a UTC offset on the CMTrace time. Replaced the stale local docs/DOCTRINE.md with the master symlink (old copy archived); added docs/README.md, js/INDEX.md and the family links. Witness js/INDEX.md now points at js/jslogger. Verified: node tests/logger.test.js exits 0.
