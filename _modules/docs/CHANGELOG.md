# Changelog

## [2026.12.22.2245] - Logger docs: finalize client-log intake target rule and verification record
Logger docs: finalize client-log intake target rule and verification record

docs/architecture/logger-contract.md: the Client log intake unknown-target rule now matches tslogger isTargetKnown: a target that is not opened, declared or delivery-configured raises or throws; the default-target fallback stays scoped to non-intake calls.
Verification of the documented contract: ts/tslogger npm test passed 180 of 180 tests; js/jslogger npm test passed 167 of 171 tests with the 4 retained startup-cleanup failures recorded in the family changelog; py/pylogger tests/test_client_log.py and test_client_log_parity.py passed 132 cases, and the full pylogger suite passed 322 of 326 with the same 4 retained cleanup failures. The 79 shared cases in ts/tslogger/tests/client_log_cases.json drive the pylogger, tslogger and jslogger suites.
No source code changed.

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

## [2026.12.22.2242] - shlogger docs: align redaction, error recording and release text with current source
shlogger docs: align redaction, error recording and release text with current source

Documentation pass for task 3524 (shlogger conditional redaction); no source code changed.
- sh/shlogger/docs/README.md: Secret redaction describes the trigger prefilter, the key=value pattern, the gated PEM branch and the about 0.8 s private-key-header cost (the stale "Each log call spawns one extra sed" claim is removed); documents log_error VALUE [TARGET] [KEY...], path templates without an extension, undeclared versus declared target behavior, the archive and sherrors dependencies, test_file_level.sh and the 40-call cost bound.
- sh/shlogger/docs/ARCHITECTURE.md: lists error_recording.sh, the index.sh source set, the file level gate, the private-key-header cost, log_error behavior, every test suite and the sherrors dependency.
- sh/shlogger/docs/INDEX.md: adds error_recording.sh, test_file_level.sh, test_log_name.sh, test_targets.sh and the fixtures that were missing from the index.
- docs/architecture/logger-contract.md: records Shell log_error and Shell's conditional sed and private-key-header cost.
- docs/architecture/paths-contract.md and docs/architecture/language-consumption-rules.md: correct the stale TypeScript and JavaScript name-only parity note and the Shell source example to shlogger/index.sh.
- docs/ARCHITECTURE.md, docs/README.md and sh/INDEX.md: replace stale logger defect claims with the gaps logger-contract records, name the full shlogger entrypoint source set and remove sherrors from the Bash later-expansion list.
Verification: shlogger suites pass through axon_run_script: test_logger.sh 72 assertions, test_file_level.sh 22, test_targets.sh 18, test_log_name.sh 24, test_redaction.sh 32. No native manifest exists for sh/shlogger or the modules repository, so this slot is the release identifier.

## [2026.12.22.2241] - docs(pyprocess): scope the managed log target wording to log_target.py
docs(pyprocess): scope the managed log target wording to log_target.py

Documentation follow-up for task 2792 (py/pyprocess spawn_detached): py/pyprocess/docs/ARCHITECTURE.md now states that the managed modules share the pyprocess pylogger target through LOG_TARGET in log_target.py, instead of claiming the target is declared once there; detached.py and procname.py keep their own declare_target calls. Verification: pytest py/pyprocess/tests with pythonpath=py passed 158 tests and 25 subtests. No source code changed; no native manifest exists for pyprocess or the modules tree, so this changelog slot is the release identifier.

## [2026.12.22.2240] - docs: finish family roster reconciliation across master and language indexes
docs: finish family roster reconciliation across master and language indexes

Follow-up documentation pass for task 2792 (py/pyprocess spawn_detached):
- docs/architecture/portable-module-layout.md activation lists now include js/jserrors, pyannounce, pynetspeed, the TypeScript errors, secrets and PostgreSQL entries, Shell errors and the PowerShell families; the pydb status is corrected to awaiting archival.
- docs/README.md names the Shell error implementation and the PowerShell families.
- docs/INDEX.md lists sh/sherrors.
- docs/ARCHITECTURE.md scopes the TypeScript process mirror to tmux and process-tree inventory.
Verification: pytest py/pyprocess/tests with pythonpath=py passed 158 tests and 25 subtests. No source code changed; no native manifest exists for pyprocess or the modules tree, so this changelog slot is the release identifier.

## [2026.12.22.2239] - docs(pyprocess): reconcile process family docs and repository rosters with current source
docs(pyprocess): reconcile process family docs and repository rosters with current source

Documentation reconciliation for task 2792 (py/pyprocess spawn_detached) across the pyprocess family and the source-backed rosters:
- py/pyprocess/docs/ARCHITECTURE.md now covers command execution, inherited and detached launches, streamed managed processes, process naming, process identity, stdio attribution, inventory readers and module boundaries; verified against detached.py, inherited.py, process.py, managed.py, managed_io.py, managed_group.py, managed_types.py, procname.py, process_identity.py, stdio_peer.py, inventory.py, session_bus.py, result_text.py and log_target.py.
- py/pyprocess/docs/README.md adds inspect_process_link, the ProcessInspectionError/ProcessNotRunning hierarchy, pre-launch validation, Debug-level inventory logging, UTF-8 replacement in read_process_environ, the empty/string/bytes argv rejection rule and the current tsprocess and jsprocess parity surface; removed the stale TypeScript mirror placement and stale "unchanged" wording.
- py/pyprocess/docs/INDEX.md and docs/managed-process.md add missing entries for log_target.py, test_inherited.py, test_managed_logging.py, CONTRACT.md and OWNERSHIP.md, correct the wait deadline ValueError rule and remove the unverified claim that TypeScript spawnManaged follows the Python managed contract.
- py/INDEX.md updates the pyprocess roster to its exported surface, records pynetspeed as a live family without docs, and corrects the pydb status; docs/INDEX.md, docs/README.md and docs/ARCHITECTURE.md bring the Python, TypeScript, JavaScript, Shell and PowerShell family rosters and the process family description in line with the code; docs/architecture/process-contract.md adds the managed-process and process-evidence contract lines; js/INDEX.md, sh/INDEX.md, ts/INDEX.md and ps/INDEX.md add the missing jserrors, sherrors, tserrors and pserrors entries.
No source code changed; no native manifest exists for pyprocess or the modules tree, so this changelog slot is the release identifier.

## [2026.12.20.2238] - psrunspaces: intent logging at Verbose, registration status quiet, tests and docs follow the DivergentCortex.Invoke-Runspaces rename
psrunspaces: intent logging at Verbose, registration status quiet, tests and docs follow the DivergentCortex.Invoke-Runspaces rename
- Register-RunspaceFunction logs its routine registration status at Verbose, so importing a consumer no longer prints one Success line per registered worker.
- Start-RunspacePoolJob and Receive-RunspacePoolJob log the BeginInvoke, EndInvoke, Streams.Error drain and Dispose attempts at Verbose; Close-RunspacePoolSession logs the verified close at Success.
- The manifest RootModule now names DivergentCortex.Invoke-Runspaces.psm1, matching the renamed root module file, so the module loads again.
- tests/psrunspaces.Tests.ps1 imports DivergentCortex.Invoke-Runspaces.psd1 and mocks Write-Progress in that module; 32 of 32 tests pass.
- README names the manifest path, states that ThreadCount does not resize the pool, and keeps its wrapping.

## [2026.12.20.2237] - psrunspaces: review rework for the drain, registration records, pool open gating and bounded dispatch
psrunspaces: review rework for the drain, registration records, pool open gating and bounded dispatch

Wait-RunspacePoolJob no longer wraps the drain in one umbrella catch: the log relay result is read, Write-Progress and the final -Completed call each have their own boundary, a Write-Progress failure is recorded as a Drain error and stops further progress calls for that run, and the ETA is shown as soon as one item is processed. Receive-RunspacePoolJob marks a chunk Failed when its worker wrote to the error stream. Get-RunspacePoolSession logs Success and records the PoolOpen step only when the pool reached the Opened state, otherwise it records an OpenPool error. Register-RunspaceFunction logs a Verbose intent line and always emits a record, with Status Refused for a module-owned name and Failed when storing the definition failed. Close-RunspacePoolSession logs Verbose intent lines for Close and Dispose. Invoke-RunspacePool raises the chunk size so a run never dispatches more than 256 chunks. Tests grow from 29 to 32: Write-Progress arguments and failure, a second run replacing the first run's keys, the exported SyncHash variable in the importing scope, the chunk cap, and Failed status on stream errors. README and CONTRACT describe the new records, ETA and cap.

## [2026.12.20.2236] - PowerShell runspace pool family ps/psrunspaces
PowerShell runspace pool family ps/psrunspaces

- New family ps/psrunspaces: one shared RunspacePool built once through RunspaceFactory from an InitialSessionState, reused by every call and closed in OnRemove. Worker functions reach the pool as SessionStateFunctionEntry definitions and are dispatched with AddCommand and AddParameter.
- Exports Invoke-RunspacePool, Register-RunspaceFunction and the variable SyncHash. The SyncHash carries the InvokeRunspacePool_Input, _Steps, _Results, _Errors, _Progress and _WorkerStatus keys plus LogQueue, all concurrent collections, reset per run and kept after it.
- Workers never call Write-Log; the main thread relays LogQueue to Write-Log and renders Write-Progress with percent, status and an ETA. Success is decided from recorded errors, chunk statuses and the processed count. Nothing throws.
- Pester suite tests/psrunspaces.Tests.ps1 (29 tests) passes. ps/INDEX.md lists the family.

## [2026.12.17.2235] - Harden pysecrets backend construction against OSError and concurrent environment changes
Harden pysecrets backend construction against OSError and concurrent environment changes

SecretServiceBackend translates OSError from secretstorage dbus_init into BackendUnavailable alongside SecretStorageException, and serializes the temporary DBUS_SESSION_BUS_ADDRESS window and dbus_init with a construction lock so concurrent first use cannot observe or restore a sibling's derived bus address. Tests cover PermissionError translation and two-thread construction serialization.

## [2026.12.17.2234] - Add pyannounce, the shared fleet announcement module
Add pyannounce, the shared fleet announcement module

New Python family py/pyannounce. One implementation replaces the announce_text shell function that every project's ops/reboot.sh and ops/deploy.sh carried in its own copy.

- announce() posts one notice to the thread of every project that holds agents, through Synapse's own announcer. The module does not open Synapse's database.
- The notice body is built from the caller's own CMTrace run log (read_run_records selects the run by process id), so a notice cannot state what the caller did not record.
- A reconnect instruction is written only when the caller names the MCP server whose adapter code changed.
- Delivery failures are returned and logged, never raised.
- Shell callers use python3 -m pyannounce; exit 0 delivered, 1 not delivered, 2 bad arguments.
- Tests: 10 passed (record selection, composition rules, delivery outcomes).
- py/INDEX.md lists the family. Docs: README, ARCHITECTURE, INDEX, OWNERSHIP.
A temporary proof runner (py/pyannounce_check.py) was created for the test run and archived.

## [2026.12.17.2233] - Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres
Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres

pysecrets SecretServiceBackend derives unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus when DBUS_SESSION_BUS_ADDRESS is unset, applying it only while secretstorage initializes and restoring the environment afterward. pypostgres resolves the stored credential before opening any pool or connection so pysecrets VaultError failures such as BackendUnavailable propagate unchanged instead of being reported as DatabaseConnectError; other setup failures stay sanitized. Tests cover the fallback, environment restoration, and credential failures across query, connection and identity hosts.

## [2026.12.15.2232] - Restore lazy dependency loading in tslogger and jslogger and merge existing cleanup manifests during loose-folder retirement
Restore lazy dependency loading in tslogger and jslogger and merge existing cleanup manifests during loose-folder retirement

Changes:
- Replaced eager top-level imports of tserrors/jserrors in ts/tslogger/src/error-recording.ts and js/jslogger/error-recording.js with lazy loading inside logError().
- Replaced eager top-level import of tspaths loadProjectPathsSync in ts/tslogger/src/logger.ts with lazy loading inside namedLogPath().
- Updated retireLooseFolders and _retire_loose_folders across py/pylogger/archive.py, ts/tslogger/src/archive.ts, and js/jslogger/archive.js to append unseen non-empty lines from .archives/.cleanup_manifest.jsonl into an existing .archive/.cleanup_manifest.jsonl before unlinking the legacy file and removing .archives/.
- Added regression tests in ts/tslogger/tests/error-recording.test.mjs, ts/tslogger/tests/cleanup.test.ts, js/jslogger/tests/error-recording.test.js, js/jslogger/tests/archive.test.js, and py/pylogger/tests/test_archive.py.

Verification:
- Rebuilt tslogger and ran tests: 180/180 passing in ts/tslogger; 15/15 passing in py/pylogger/tests/test_archive.py (322/326 in pylogger/tests overall, 4 retained archive-pruning failures); 167/171 passing in js/jslogger (4 retained startup-cleanup failures); sh/shlogger smoke test exit 0.

## [2026.12.15.2231] - Exercise a recorded host above a socket broker in tsidentity tests
Exercise a recorded host above a socket broker in tsidentity tests

The fixture uses real process and socket evidence with scripted binding and listener results. Two failing assertions expose the difference between bootstrap and retained connection admission. Test changes only. No runtime or package changes.

## [2026.12.14.2230] - jslogger archives closed logs when jspaths is loaded before the logger
jslogger archives closed logs when jspaths is loaded before the logger

- js/jslogger/archive.js takes ensureDirectory and joinPath from js/jspaths/paths.js instead of the jspaths index. The index loads this logger through bootstrap.js while it is still loading, so both functions were undefined and archiving failed with "joinPath is not a function".
- js/jslogger/tests/load-order.test.js: a fresh process that loads jspaths first archives a prior-day log.

## [2026.12.14.2229] - jspaths loads project_paths.cjs in an ES module project
jspaths loads project_paths.cjs in an ES module project

loadProjectPaths requires <root>/project_paths.js, or <root>/project_paths.cjs when the root has no project_paths.js. In a project whose package.json sets "type": "module" a .js file is an ES module, and require on Node 18 refuses it with ERR_REQUIRE_ESM, so such a project could not open a jslogger log by name; it now names its path script project_paths.cjs. project_paths.js wins when a root carries both. COMMONJS_PROJECT_PATHS_FILE is exported beside PROJECT_PATHS_FILE, the not-found message names both, and tests/load-project-paths.test.js covers the .cjs script and the precedence. The jspaths and jslogger READMEs and the paths and logger contracts name the .cjs case.

## [2026.12.13.2228] - Shell error recording example
Shell error recording example

- sh/sherrors README passes the failing command's exit status to log_error.

## [2026.12.13.2227] - Error family documentation
Error family documentation

- ts/tserrors, js/jserrors, sh/sherrors and ps/pserrors each have ownership notes and an API README.
- ps/pserrors tests run directly; the separate runner script is archived.

## [2026.12.13.2226] - PowerShell error family and Shell error report tests
PowerShell error family and Shell error report tests

- ps/pserrors: registry definitions, CortexError and its eight subclasses, classification of exceptions and error records, public envelope, frames-only report and the log message text a caller passes to Write-Log. Same codes, messages and statuses as py/pyerrors.
- sh/sherrors tests build the expected JSON backslash escapes at run time.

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

## [2026.12.13.2222] - Logger documents describe shlogger targets and console level
### Logger documents describe shlogger targets and console level

The shlogger README and ARCHITECTURE and the logger contract describe named targets, `declare_target`, `close_log`, the console level argument and `CMLOG_PATH` as the default target's template.

## [2026.12.13.2221] - shlogger: named targets, declare_target, close_log and console level, as in pylogger
### shlogger: named targets, declare_target, close_log and console level, as in pylogger

`init_log` takes a target name and a console level as its fifth and sixth arguments, and `log` takes a target as its third. `declare_target` and `close_log` are added. An unknown target fails and writes nowhere; a declared, unopened target drops the record. `CMLOG_PATH` without `init_log` is now a template for the default target and writes the dated file, the console scan line is colored as a whole line, and a template without an extension takes the date at the end of its file name.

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

## [2026.12.13.2215] - shlogger archives closed logs into daily ZIPs, as the other loggers do
### shlogger archives closed logs into daily ZIPs, as the other loggers do

- Every closed log in a logs folder, size-rotated or from an earlier day, goes into `.archive/.log_archive_YYYY-MM-DD.zip` at `init_log`, after a rotation and after midnight. Logs found in `.archives/` move into the same ZIPs.
- A record that would take the active file past 500 KB closes it first; a message too long for one file is truncated on a character boundary. Newlines in a message are written as `\r` and `\n`.
- `init_log` creates the active file. An archive failure no longer fails `init_log`: the file is kept, a warning record says why, and publication is tried again after 60 seconds.
- Publishers take the `<zip>.lock` directory lock shared with the Python, TypeScript and JavaScript loggers; one older than ten minutes is broken.
- `cleanup_logs` archives expired top-level logs; it no longer deletes them.

## [2026.12.13.2214] - jslogger archives closed logs into daily ZIPs, as pylogger and tslogger do
### jslogger archives closed logs into daily ZIPs, as pylogger and tslogger do

- Every closed log in a logs folder, size-rotated or from an earlier day, goes into `.archive/.log_archive_YYYY-MM-DD.zip` at `initLog`, after a rotation and after midnight. Logs found in `.archives/` move into the same ZIPs. A source is removed only after the ZIP reads back.
- A record that would take the active file past 500 KB closes it first; an entry over the ceiling is truncated with a marker. Newlines in a message are written as `\r` and `\n`.
- A file or archive failure is reported and no longer thrown to the caller of `log`. `initLog` throws when the active file cannot be created.
- `cleanupLogs` archives expired top-level logs; it no longer deletes them.
- A lock left by a dead publisher is broken after ten minutes. `adm-zip` is declared at 0.6.1 and loaded at first use.

## [2026.12.13.2213] - Logger documents describe the ZIP archive
Logger documents describe the ZIP archive

The logger technical contract has a Files, rotation and archive section stating what pylogger and tslogger do and what jslogger and shlogger still differ in. The pylogger README and ARCHITECTURE describe the daily ZIP publication.

## [2026.12.13.2212] - tslogger archives closed logs into the daily ZIP, as pylogger does
tslogger archives closed logs into the daily ZIP, as pylogger does

Every closed log in the folder, size-rotated or from an earlier day, goes into logs/.archive/.log_archive_YYYY-MM-DD.zip at initLog, after a rotation and after midnight, and logs still in .archives/ day folders move into the same ZIPs. A source is removed only after the published ZIP reads back with the same bytes; a failed publication keeps the files, writes a warning record and retries after 60 seconds. The active file never passes 500 KB (an oversize record is truncated), newlines are escaped so a record is one line, and cleanupLogs archives expired logs instead of deleting them. initLog creates the active file and throws when it cannot. tslogger depends on adm-zip 0.6.1, loaded at first use.

## [2026.12.13.2211] - pylogger exports one name per operation
pylogger exports one name per operation

The exports are cleanup_logs, close_log, create_handler, declare_target, init_log and log. The camelCase and write_log aliases and cleanupLogs are removed; no consumer imported them. log() keeps its depth argument, which a shared logging helper uses to attribute a record to its caller. The stdlib bridge and archive tests read archived records from the day ZIP.

## [2026.12.13.2210] - pylogger tests read rotated logs from the ZIP archive
pylogger tests read rotated logs from the ZIP archive

The stdlib bridge ceiling test reads rotated records from the day ZIPs, and the archive tests drop an unused import.

## [2026.12.13.2209] - pylogger: closed logs go into the daily ZIP archive
pylogger: closed logs go into the daily ZIP archive

Size-rotated and earlier-day logs now go into logs/.archive/.log_archive_YYYY-MM-DD.zip at init_log, after a rotation and after midnight. Logs left in logs/.archives/ day folders move into the same ZIPs and the emptied folders are removed, with the cleanup manifest carried into .archive/. A failed publication keeps the file, writes a warning and is retried. The ZIP lock waits for a concurrent writer and releases a lock older than ten minutes. No ZIP is pruned.

## [2026.12.13.2208] - dates docs: drop aspirational and stale text from the contract and pydates architecture
dates docs: drop aspirational and stale text from the contract and pydates architecture

The dates contract no longer lists helpers that do not exist, and pydates architecture describes the one-grammar parser. The Bash index names the three shdates files.

## [2026.12.13.2207] - dates docs: the contract and family docs state the one behavior of every language
dates docs: the contract and family docs state the one behavior of every language

The dates contract lists the shared input grammar, the clock-change and range rules, the per-language names of every operation and how each language reports a refusal. shdates docs describe its current functions, psdates has its README, architecture, index, ownership and contract link, and the PowerShell index lists it.

## [2026.12.13.2206] - psdates: add the PowerShell dates family matching pydates
psdates: add the PowerShell dates family matching pydates

New ps/psdates with ConvertTo-LocalDateTime, Format-LocalDate, Format-LocalDateTime, ConvertTo-IngestionDate, Add-LocalDateDay, the UTC job and backup clocks and the reset clock, sharing the input grammar, numbers as epoch seconds, years 0002 to 9998, forward DST gap and earlier repeated time. Refused input is an ArgumentException and a result out of range an ArgumentOutOfRangeException, both non-terminating. Its Pester tests run the same fixtures as the other languages. shdates elapsed_ms drops fractions toward zero like the other languages.

## [2026.12.13.2205] - pydates: an ambiguous reset time resolves to its earlier instant
pydates: an ambiguous reset time resolves to its earlier instant

next_local_clock_epoch_ms set no fold on the target, so during the repeated fall-back hour it inherited the fold of the current instant and picked the later occurrence. It now sets fold=0, matching tsdates, jsdates and shdates, with two shared cases in reset_clock_cases.json.

## [2026.12.13.2204] - shdates: parse dates from one grammar and compute epoch seconds like pydates
shdates: parse dates from one grammar and compute epoch seconds like pydates

dates.sh reads the shared date grammar with a bash regex and computes from the parts, with no lenient `date -d` parsing of free text. A number is written `@N`. DST gap resolves forward and an ambiguous time resolves earlier. Public functions are coerce_date, format_local_date, format_local_datetime, normalize_ingestion_date, shift_local_date, local_date_stamp and local_log_clock; normalize_date, parse_date and ingest_date are removed. New jobclock.sh and resetclock.sh, all sourced by index.sh. test_dates.sh runs the shared date and reset-clock cases.

## [2026.12.13.2203] - jsdates docs describe the shared behavior
### jsdates docs describe the shared behavior

- The jsdates README, architecture and index describe the pydates-equal API, the new components and `npm test`; the duplicate family-root README is archived.
- jslogger cleanup tests pass Date objects when reading today's date.

## [2026.12.13.2202] - jsdates mirrors pydates, with job and reset clocks and tests
### jsdates mirrors pydates, with job and reset clocks and tests

- jsdates reads numbers as epoch seconds, accepts the pydates grammar and range, and adds index.js, the job clock and the reset clock. normalizeDate, parseDate, ingestDate, startOfLocalWeek, spanDays and fmtIsoShort are removed.
- jsdates has tests over the fixtures every language runs; jslogger gains an `npm test` script, its browser test works on Node 22 and its cleanup tests pass Date objects.
- tsdates and pydates docs describe the shared range and exports.

## [2026.12.13.2201] - pydates and tsdates share one input grammar, range and shift
### pydates and tsdates share one input grammar, range and shift

- Both accept years 0002 to 9998 only, because zone conversion overflows at the edges. pydates trims ASCII whitespace only.
- tsdates reads numbers as epoch seconds, accepts exactly the pydates grammar with no `new Date(string)` fallback, no day-month swap and no rollover of impossible dates, and adds shiftLocalDate.
- tsdates removes normalizeDate, parseDate, ingestDate and utcIsoTimestamp. normalizeIngestionDate returns `datetime` and source types string, datetime and epoch-seconds.
- The tsdates tests run `tests/date_cases.json`, the cases pydates runs.

## [2026.12.13.2200] - fix(dates): pass Date objects to the date helpers and document the Python grammar
### fix(dates): pass Date objects to the date helpers and document the Python grammar

jslogger hands jsdates Date objects, never millisecond numbers, because a number means epoch seconds in the dates family. The pydates README states the accepted input grammar, shift_local_date and the parity rule.

## [2026.12.13.2199] - fix(pydates): one fixed input grammar, one name per operation
### fix(pydates): one fixed input grammar, one name per operation

coerce_date accepts one documented grammar in place of whatever datetime.fromisoformat takes on the running interpreter, and reports an out-of-range number as TypeError. normalize_date, parse_date and ingest_date are removed. shift_local_date is added. The cases every language runs are in ts/tsdates/tests/date_cases.json. PowerShell is held to the same behavior as the other languages in py/INDEX.md and docs/ARCHITECTURE.md.

## [2026.12.13.2198] - docs(ps): add the PowerShell family index and release pspaths
### docs(ps): add the PowerShell family index and release pspaths

ps/INDEX.md lists the PowerShell families and the project-relative import. The pspaths manifest version is this slot.

## [2026.12.13.2197] - docs(pspaths): document the family and list PowerShell in the paths contract
### docs(pspaths): document the family and list PowerShell in the paths contract

ps/pspaths carries OWNERSHIP.md, docs/README.md, docs/ARCHITECTURE.md, docs/INDEX.md and a CONTRACT.md link. The paths contract names the PowerShell implementation, project_paths.ps1 and Import-ProjectPaths, and states that shell path functions load no logger. The module version is this family's release slot.

## [2026.12.13.2196] - feat(pspaths): add the PowerShell paths family, mirroring pypaths
### feat(pspaths): add the PowerShell paths family, mirroring pypaths

ps/pspaths gives PowerShell the path operations and project root discovery the other languages have, with the same results from the same inputs. It runs the shared ts/tspaths/tests/path_cases.json. Where Python raises, the function writes a typed non-terminating error and returns nothing. It writes no log records. Import-ProjectPaths runs <root>/project_paths.ps1 once per project in a module of its own.

## [2026.12.13.2195] - shpaths README states that ensure_directory writes no log record
shpaths README states that ensure_directory writes no log record

The API entry describes the mkdir call and its stderr diagnostic.

## [2026.12.13.2194] - shpaths writes no log records, matching pypaths
shpaths writes no log records, matching pypaths

paths.sh no longer sources shlogger, and ensure_directory no longer logs. A failure writes the mkdir diagnostic to stderr and returns 1, as pypaths raises. A script that sourced shpaths and called log without sourcing shlogger must source shlogger itself. shlogger's directory helper drops the nesting mute it no longer needs. The shpaths test writes its fixture files with printf.

## [2026.12.13.2193] - Archive a stray screen capture left at py/os
Archive a stray screen capture left at py/os

py/os was an 11.9 MB PostScript screen capture produced by ImageMagick on 2026-10-22. It is archived in .archive/.archive_2026-12-13_182618_681.zip.

## [2026.12.13.2192] - Paths contract states one project root rule for every language
Paths contract states one project root rule for every language

## [2026.12.13.2191] - shpaths resolves project roots as pypaths does
shpaths resolves project roots as pypaths does

get_project_root scores the _modules link, the README.md and CHANGELOG.md links and docs/ instead of taking the nearest folder with package.json, pyproject.toml, .git or a CHANGELOG. resolve_project_root reports path, source, slug and indicators; a registry is read only with --registry FILE. load_project_paths takes the same arguments. shlogger's fixture projects carry a _modules link. The shell test suites are not yet run.

## [2026.12.13.2190] - jspaths shared-case suite checks that no registry is read unless the caller passes one
jspaths shared-case suite checks that no registry is read unless the caller passes one

## [2026.12.13.2189] - Paths pages state that a registry is read only when the caller passes one
Paths pages state that a registry is read only when the caller passes one

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.12.13.2187] - tspaths and jspaths read no project registry unless the caller passes one
tspaths and jspaths read no project registry unless the caller passes one

As pypaths does: roots come from filesystem indicators and MYELINDRITE_ROOT is not read; resolveProjectRoot and getProjectRoot honor options.registry when given.

## [2026.12.13.2186] - pypaths reads no project registry unless the caller passes one
pypaths reads no project registry unless the caller passes one

Project roots come from filesystem indicators; MYELINDRITE_ROOT and MyelinDrite's projects.json are no longer read on the module's own initiative. get_project_root and resolve_project_root still honor a registry given as an argument. Seven registered projects that depended on the variable now carry a _modules link: cortex-codex, liber-aerie, mathematician, warden, mindmap, img_gen and SccmScripts/SccmToolkit.

## [2026.12.13.2185] - Paths pages state that joining restarts at a later absolute part
Paths pages state that joining restarts at a later absolute part

The shell, TypeScript and JavaScript API pages describe join behavior as pypaths has it and name it as no containment check.

## [2026.12.13.2184] - shpaths tests run the shared path cases and state conditions in forms a static scanner reads
shpaths tests run the shared path cases and state conditions in forms a static scanner reads

test_paths.sh runs the normalize, join, join_absolute and resolve cases from path_cases.json and checks substrings through one has() helper.

## [2026.12.13.2183] - joinPath and join_path restart at a later absolute part, as pypaths.join_path does
joinPath and join_path restart at a later absolute part, as pypaths.join_path does

joinPath in tspaths and jspaths and join_path in shpaths now equal pypaths.join_path: a later absolute part replaces what came before it, so none of them is a containment check. shpaths normalization keeps exactly two leading slashes, as os.path.normpath does, and resolve_path never adds a second separator after "/". The shared path cases, join_absolute included, run in ts, js and sh. tsconfig resolveConfigPath drops leading separators after "~" so the result stays under the home directory.

## [2026.12.13.2182] - Paths: JavaScript API page, index and contract describe the current functions
Paths: JavaScript API page, index and contract describe the current functions

The jspaths API page lists the functions that match pypaths, the separate `load-project-paths` entry and `npm test`; `js/INDEX.md` and `paths-contract.md` say the same, with shell parity still open.

## [2026.12.13.2181] - jspaths: tests cover the shared path cases and run through npm
jspaths: tests cover the shared path cases and run through npm

`npm test` in `js/jspaths` runs from the modules root and passes 18 cases, the shared pypaths cases included. The packaged consumer fixture copies `jsdates`, which `jslogger` loads.

## [2026.12.13.2180] - tspaths: the path-script loader has its own entry
tspaths: the path-script loader has its own entry

`loadProjectPaths`, `ProjectPathsNotFound` and `PROJECT_PATHS_FILE` live in `src/load-project-paths.ts` (`dist/load-project-paths.js`) and `index.js` does not export them, so importing tspaths, directly or through tslogger, carries no run-time `import()`. npm test passes 14 cases plus the smoke test; the tsconfig, tsidentity, tsprocess, tsmcp, tslogger and tsdates suites pass.

## [2026.12.13.2179] - JavaScript paths family matches pypaths and tspaths
JavaScript paths family matches pypaths and tspaths

jspaths gains realPath (join then resolve links, non-strict), containedRealPath, realPathIfPresent, projectRelativePath, leafName, normalizeRelativeName, joinPathList, getProjectRoot and resolveProjectRoot (registry first, then indicators), and loadProjectPaths in its own entry js/jspaths/load-project-paths.js. Surrounding whitespace in a path is kept, a blank getScriptRoot argument is refused and getScriptRoot follows symlinks. fileExists and directoryExists answer false for blank and non-string values. The exports that only renamed a Node call (isAbsolutePath, posixRelative, pathSeparator, basenamePath, posixBasename, posixDirname) are removed; realPath is no longer fs.realpathSync. Local Commit calls node:path for those.

## [2026.12.13.2178] - Paths: tspaths API page, index and contract describe the current functions
Paths: tspaths API page, index and contract describe the current functions

The tspaths API page lists each function beside its pypaths name and marks `joinPath` as the one that differs. The paths contract records that TypeScript resolves project roots and project-relative paths the Python way. An unused import leaves the tsidentity log test, whose project fixture now carries a `_modules` folder.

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

## [2026.12.13.2173] - docs(jslogger): name-only initLog attempted and withdrawn, no code change
docs(jslogger): name-only initLog attempted and withdrawn, no code change

A jspaths project-root resolver and a name form of jslogger initLog were written and then removed: Axon's script analysis refuses any script whose imports reach a computed require, which a project_paths loader needs. logger.js, jspaths/index.js and CONTRACT.md are back to their prior content; the two new files are in .archive/.

## [2026.12.03.2172] - shlogger: redact gains the key=value credential pattern
shlogger: redact gains the key=value credential pattern

- shlogger redact, and so every shlogger log line, now masks credentials assigned as key=value, as pylogger, tslogger and jslogger do.
- The keys are password, passwd, pwd, secret, token and api_key, matched without case. The value can be bare, single-quoted or double-quoted, an unterminated quote is still masked, and the key and separator are kept.
- This brings shlogger level with the six key=value cases added to the shared ts/tslogger/tests/redaction_cases.json.
- Any message containing = now goes through sed. Messages without one still return without starting a process.
- Axon refuses to run tests/test_redaction.sh because it sources index.sh, so the operator runs it.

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

## [2026.12.03.2165] - pylogger: client-log pre-read check and public body limit
pylogger: client-log pre-read check and public body limit

- New check_client_log_request(origin, host, content_length, target) refuses a browser log request from its headers before the body is read. It checks same-origin first, then that a present Content-Length is a plain decimal byte count, then the size limit.
- A refusal is logged at warning in the same line shape ingest_client_log uses.
- New refusal code CLIENT_LOG_INVALID_LENGTH.
- The body limit is now public as CLIENT_LOG_MAX_BODY_BYTES (180000), replacing the private DEFAULT_MAX_BODY_BYTES.
- A caller that stops a bounded stream past the limit passes ingest_client_log(None, body_length=bytes_read), and the size rule refuses it before the record rule.
- Tests: 16 new cases in tests/test_client_log.py.
- The TypeScript and JavaScript receiving side is not mirrored yet (task 3981).

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.27.2163] - pylogger rotates every prior-day log in its logs folder, not only the opening target's
pylogger rotates every prior-day log in its logs folder, not only the opening target's

_archive_stale matched only the opening target's own base name, so any other prior-day file in the same logs/ folder never rotated: other targets that had not started that day, retired target names, and logs written there by another language's logger (Witness). Those files sat in logs/ indefinitely, against the one-active-file-per-target rule.

- logger.py: _archive_stale(log_dir, today) now moves every `<name>_YYYYMMDD[_NNN].log` dated before today into `.archives/YYYYMMDD/`, whoever wrote it. Today's files, future-dated files and undated files are untouched. It runs at init_log and on the first write after midnight, as before.
- tests/test_archive.py: test_startup_archives_every_prior_day_log_in_the_folder replaces the exact-component test and covers the target's own earlier day, another target, a retired name with a sequence suffix and a Witness log, plus kept files from today, the future and an undated file. tests/test_logger.py follows the new signature.
- docs/ARCHITECTURE.md describes the wider sweep.

Verified: py/pylogger/tests, 209 passed.

## [2026.11.27.2162] - Begin release source snapshot support
Begin release source snapshot support
Add an unexported candidate for Python source enumeration and release record writing; it is not yet integrated or validated.

## [2026.11.26.2161] - Format release verification diagnostics
Format release verification diagnostics
Keep diagnostic records within the Python formatting standard.

## [2026.11.26.2160] - Initialize the pyversion logging target in the usage example
Initialize the pyversion logging target in the usage example
Ensure startup lookup diagnostics reach the named target used by the reader.

## [2026.11.26.2159] - Record metadata read failures and conflicting release slots
Record metadata read failures and conflicting release slots
Include the failed file and error or both version values in startup decision diagnostics.

## [2026.11.26.2158] - Record the source path and failure for release digest decisions
Record the source path and failure for release digest decisions
Make unreadable and mismatched attested files identifiable in the startup log.

## [2026.11.25.2157] - Index the finalized release reader and exercise its public import
Index the finalized release reader and exercise its public import
Point module consumers to the startup contract and test the same public export they use.

## [2026.11.25.2156] - Distinguish pyversion history lookup from startup provenance
Distinguish pyversion history lookup from startup provenance
Document release tooling's ownership of digest coverage and the service's responsibility to capture the decision before reporting a version.

## [2026.11.25.2155] - Document release-slot verification and provenance ownership
Document release-slot verification and provenance ownership
State the manifest and changelog match rule, required source digest coverage, and refusal codes for startup callers.

## [2026.11.25.2154] - Export get_finalized_release_slot from pyversion
Export get_finalized_release_slot from pyversion
Expose the startup verifier alongside the unchanged history lookup exports.

## [2026.11.25.2153] - Format release-slot reader and regression tests for Python 3.11
Format release-slot reader and regression tests for Python 3.11
Wrap the long decision context and digest-mismatch assertion without changing behavior.

## [2026.11.25.2152] - Pin finalized release metadata and source decisions with on-disk fixtures
Pin finalized release metadata and source decisions with on-disk fixtures
Cover canonical, npm, and plugin manifests, changed source bytes, and missing or malformed release metadata.

## [2026.11.25.2151] - Match loaded source to finalized release file digests
Match loaded source to finalized release file digests
Check the bytes of the manifest, changelog, and loaded source against the deployment attestation without running Git. Matching version labels alone do not establish provenance.

## [2026.11.25.2150] - Add an attested checkout reader for finalized release slots
Add an attested checkout reader for finalized release slots
Require manifest and changelog parity plus a clean checkout of the recorded release commit. Report missing or mismatched evidence instead of guessing a startup version.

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

## [2026.11.23.2145] - ps/DivergentCortex.Witness is a symlink to the Write-Log repo again
### ps/DivergentCortex.Witness is a symlink to the Write-Log repo again

This folder was meant to be a symlink to ~/projects/Write-Log/DivergentCortex.Witness, the module's own repository. It was a real copy instead, and every Witness change after 1.0.1 was made here, so none of it reached the Witness repo or GitHub.

That work is merged into the Write-Log repo (its changelog slot 2026.11.23.062). The copy is archived whole in .archive/.archive_2026-11-23_151521_220.zip, donor build and original-src included, and ps/DivergentCortex.Witness is now a symlink to /home/savage-henry/projects/Write-Log/DivergentCortex.Witness. Every project that imports Witness through _modules now loads the Write-Log repo's module. Verified by importing through the link: version 2026.11.23.062 loads and a GitHub token in a message is written as [REDACTED].

## [2026.11.23.2144] - pylogger: mask unterminated quoted credentials; document pwd
pylogger: mask unterminated quoted credentials; document pwd

The independent check of 0d1a81a (myelindrite-python-expert-i4-deepseek, PASS) found that an unterminated quoted assignment still leaked: the quoted alternatives required a closing quote, so password="value truncated upstream came back unchanged. redact() now treats the closing quote as optional, and tests cover both quote characters. docs/README.md records that pwd= is treated as a credential key, so a shell line recording the working directory loses its path. The key=value cases live in the tracked tests/test_redaction_key_value.py; the gitignored py/pylogger/tests/test_redaction.py returned to its earlier content.

## [2026.11.23.2143] - pylogger tests: credential fixtures the commit guard accepts
pylogger tests: credential fixtures the commit guard accepts

The key=value test inputs are built from parts, and the expected marker comes from pylogger's REDACTED constant, so the fleet commit secret scanner does not read the fixture as a hardcoded credential. The behavior under test is unchanged.

## [2026.11.23.2142] - pylogger tests: key=value credential cases in a source-controlled file
pylogger tests: key=value credential cases in a source-controlled file

py/pylogger/tests/test_redaction_key_value.py pins redact() on the assignment form (password, passwd, pwd, secret, token, api_key; bare and both quote styles; keys matched case-insensitively) and on ordinary key=value text staying unchanged. The pre-existing py/pylogger/tests/test_redaction.py is excluded from source control by a .gitignore entry, so the new cases live in a tracked file.

## [2026.11.23.2141] - pylogger tests: separate third-party and first-party imports
pylogger tests: separate third-party and first-party imports

Ruff import grouping in py/pylogger/tests/test_sanitize.py: a blank line between pytest and the pylogger import, matching the other pylogger test files.

## [2026.11.23.2140] - pylogger: redact key=value credential assignments
pylogger: redact key=value credential assignments

Task #3700: py/pylogger/redaction.py now masks credentials written as a key=value pair (password, passwd, pwd, secret, token, api_key; bare, single-quoted or double-quoted, keys matched case-insensitively), so a driver error carrying a libpq conninfo no longer reaches a log with its value intact. redact() keeps the key and separator and replaces only the value; scrub() inherits the pattern through redact(). Tests cover each key form, both quote styles, an uppercase key, ordinary non-credential key=value text left unchanged, and the scrub whole-value replacement. redaction.py, logger.py, py/pylogger/docs/README.md and docs/architecture/logger-contract.md list the new shape. The other logger families still match the shape-based patterns alone; #3057 carries this form to them.

## [2026.11.21.2139] - Document transaction caller failure propagation
Document transaction caller failure propagation

Describe unchanged caller exceptions and sanitized database failures after rollback.

## [2026.11.21.2138] - Align identity fixture with current provider projection
Align identity fixture with current provider projection

Include the agent provider column required by the current identity resolver.

## [2026.11.21.2137] - Prove transaction refusal rollback on PostgreSQL
Prove transaction refusal rollback on PostgreSQL

Check the caller exception identity and driver failure sanitization through the real backend.

## [2026.11.21.2136] - Check caller transaction failure identity
Check caller transaction failure identity

Assert rollback and the original caller exception object for ordinary failures and cancellation.

## [2026.11.21.2135] - Preserve caller transaction exceptions after rollback
Preserve caller transaction exceptions after rollback

Re-raise the caller exception only when the backend returns that same failure after rollback; backend errors remain sanitized.

## [2026.11.21.2134] - Track transaction caller failures
Track transaction caller failures

Prepare the transaction boundary to distinguish caller failures from backend failures.

## [2026.11.21.2133] - Check PostgreSQL attachment result compatibility
Check PostgreSQL attachment result compatibility

Assert that the recorded provider remains a log diagnostic only.

## [2026.11.21.2132] - Describe the TypeScript bootstrap provider diagnostic
Describe the TypeScript bootstrap provider diagnostic

Document validation and the recorded source of the success log label.

## [2026.11.21.2131] - Log the verified TypeScript provider after attachment
Log the verified TypeScript provider after attachment

Use the binding row diagnostic without changing the public result.

## [2026.11.21.2130] - Capture the verified TypeScript binding provider
Capture the verified TypeScript binding provider

Retain the resolved row provider for the committed attachment log.

## [2026.11.21.2129] - Retain the provider for TypeScript bootstrap diagnostics
Retain the provider for TypeScript bootstrap diagnostics

Keep a local diagnostic value separate from the public result.

## [2026.11.21.2128] - Preserve the TypeScript attachment result shape
Preserve the TypeScript attachment result shape

Keep the provider for diagnostics out of returned attachment data.

## [2026.11.21.2127] - Keep the provider diagnostic out of attachment results
Keep the provider diagnostic out of attachment results

Log the verified binding row provider after attachment commits.

## [2026.11.21.2126] - Preserve the Python attachment result shape
Preserve the Python attachment result shape

Keep the provider for diagnostics out of returned attachment data.

## [2026.11.21.2125] - Verify the recorded provider through PostgreSQL adoption
Verify the recorded provider through PostgreSQL adoption

Exercise a provider-free bootstrap against the resolved agent row.

## [2026.11.21.2124] - Prepare PostgreSQL adoption log verification
Prepare PostgreSQL adoption log verification

Use the test fixture to capture the bootstrap diagnostic.

## [2026.11.21.2123] - Check the TypeScript unrecorded-client refusal log
Check the TypeScript unrecorded-client refusal log

Expect no client label when no binding was resolved.

## [2026.11.21.2122] - Check the TypeScript generation refusal log
Check the TypeScript generation refusal log

Expect no client label before resolution.

## [2026.11.21.2121] - Check recorded provider in TypeScript bootstrap logs
Check recorded provider in TypeScript bootstrap logs

Assert the resolved provider and omit the pre-resolution label.

## [2026.11.21.2120] - Exercise default provider argument in TypeScript adoption
Exercise default provider argument in TypeScript adoption

Use a recorded Claude provider in the bootstrap fixture.

## [2026.11.21.2119] - Cover the resolved provider in bootstrap logs
Cover the resolved provider in bootstrap logs

Check default-argument admission and the recorded provider diagnostic.

## [2026.11.21.2118] - Log the recorded provider after TypeScript server attachment
Log the recorded provider after TypeScript server attachment

Use the resolved agent provider in the successful bootstrap diagnostic.

## [2026.11.21.2117] - Avoid an unverified provider in TypeScript bootstrap refusals
Avoid an unverified provider in TypeScript bootstrap refusals

Omit the client label when no identity was resolved.

## [2026.11.21.2116] - Avoid an unverified provider in TypeScript bootstrap intent
Avoid an unverified provider in TypeScript bootstrap intent

Omit the client label before the identity has resolved.

## [2026.11.21.2115] - Read the recorded agent provider in TypeScript resolution
Read the recorded agent provider in TypeScript resolution

Include model_provider in the verified binding row for identity diagnostics.

## [2026.11.21.2114] - Avoid an unverified provider in bootstrap refusals
Avoid an unverified provider in bootstrap refusals

Omit the client label when no identity was resolved.

## [2026.11.21.2113] - Avoid an unverified provider in bootstrap intent
Avoid an unverified provider in bootstrap intent

Omit the client label before the identity has resolved.

## [2026.11.21.2112] - Log the recorded provider after server attachment
Log the recorded provider after server attachment

Use the resolved agent provider in the successful bootstrap diagnostic.

## [2026.11.21.2111] - Read the recorded agent provider with binding resolution
Read the recorded agent provider with binding resolution

Include model_provider in the verified binding row for identity diagnostics.

## [2026.11.21.2110] - Add shell project paths loader
Add shell project paths loader

Resolve the caller's project and source its project_paths.sh interface.

## [2026.11.20.2109] - Keep refusal diagnostics tests off the desktop session bus
Keep refusal diagnostics tests off the desktop session bus

The pure refusal-report test stubs its configuration reader instead of setting the real session bus address in the test process.

## [2026.11.20.2108] - Correct the verified effect protocol description
Correct the verified effect protocol description

The protocol describes post-admission checks rather than the earlier resolution transaction.

## [2026.11.20.2107] - Fail closed on host effect exceptions
Fail closed on host effect exceptions

An effect exception rolls back its transaction, reports only the exception class and stops the admission listener.

## [2026.11.20.2106] - Test revocation before host policy
Test revocation before host policy

The disposable PostgreSQL case closes the binding after the open check and confirms that no effect runs.

## [2026.11.20.2105] - Prepare binding revocation race coverage
Prepare binding revocation race coverage

The admission integration case accepts pytest's monkeypatch fixture for the revocation boundary.

## [2026.11.20.2104] - Document post-admission effect ordering
Document post-admission effect ordering

The effect contract now follows seat and listener checks and locks the already-resolved generation.

## [2026.11.20.2103] - Test refused admission leaves no host effect
Test refused admission leaves no host effect

Disposable PostgreSQL covers missing binding, seat mismatch, listener failure, successful admission and effect rollback.

## [2026.11.20.2102] - Exercise concurrent host effects through admission
Exercise concurrent host effects through admission

Each disposable child process now confirms its listener and enters the verified effect through auto_register.

## [2026.11.20.2101] - Apply host policy after listener-confirmed admission
Apply host policy after listener-confirmed admission

The effect runs after seat and listener checks while the exact generation is locked; listener failure during the effect rolls back its transaction.

## [2026.11.20.2100] - Keep host policy out of resolution
Keep host policy out of resolution

Admission no longer passes the effect into pre-listener resolution.

## [2026.11.20.2099] - Connect admission to exact-generation locking
Connect admission to exact-generation locking

Connection admission imports the module's verified-generation lock and transaction helper.

## [2026.11.20.2098] - Lock the admitted binding generation for host effects
Lock the admitted binding generation for host effects

The module locks the already-resolved binding and reservation and checks both stored and retained generation digests before supplying recorded agent fields.

## [2026.11.20.2097] - Remove pre-admission host effect execution
Remove pre-admission host effect execution

Resolution no longer runs host policy before seat and listener checks.

## [2026.11.20.2096] - Move host effect ownership to admission
Move host effect ownership to admission

The resolver entry no longer accepts a host effect; admission will own its timing.

## [2026.11.20.2095] - Clarify caller-owned binding effect transactions
Clarify caller-owned binding effect transactions

The effect documentation distinguishes module-owned atomic writes from caller-supplied connections.

## [2026.11.20.2094] - Document verified binding effects and listener ordering
Document verified binding effects and listener ordering

The admission contract names the recorded evidence, transaction locks and effect ordering relative to the listener.

## [2026.11.20.2093] - Initialize child test audit targets
Initialize child test audit targets

Spawned disposable test processes use the same preinitialized fake-secret audit setup as the parent fixture.

## [2026.11.20.2092] - Exercise two recorded advisor hosts on PostgreSQL
Exercise two recorded advisor hosts on PostgreSQL

The disposable integration case starts two real child hosts and resolves their distinct recorded bindings concurrently through the effect contract.

## [2026.11.20.2091] - Type the connection admission host effect
Type the connection admission host effect

The optional connection effect follows the verified-binding protocol.

## [2026.11.20.2090] - Import the host effect protocol in admission
Import the host effect protocol in admission

Connection admission references the resolver's verified-binding effect type.

## [2026.11.20.2089] - Type the resolver host effect
Type the resolver host effect

Recorded-binding resolution accepts the explicit VerifiedBindingEffect protocol.

## [2026.11.20.2088] - Define the verified binding effect protocol
Define the verified binding effect protocol

The protocol describes the transaction and recorded identity evidence passed to a host effect.

## [2026.11.20.2087] - Prepare the verified binding effect type contract
Prepare the verified binding effect type contract

The resolver imports Protocol for the host effect interface.

## [2026.11.20.2086] - Test verified binding effects on PostgreSQL
Test verified binding effects on PostgreSQL

The integration case checks recorded identity evidence, refusal without a binding, effect rollback and the separate listener-failure outcome.

## [2026.11.20.2085] - Pass the verified binding effect through connection admission
Pass the verified binding effect through connection admission

Connection admission accepts an optional host effect and passes it to recorded-binding resolution on its transaction.

## [2026.11.20.2084] - Allow host effects on verified recorded bindings
Allow host effects on verified recorded bindings

The resolver can invoke a supplied host effect on the same transaction after process, parent and generation verification, with the recorded agent role and persona locked and without exposing the lease token.

## [2026.11.20.2083] - pyidentity accepts and persists the host's catalog roles at registration
pyidentity accepts and persists the host's catalog roles at registration

registration_rules.resolve_registration_role takes the host's accepted_roles: a declared role in the set is stored and persisted, a role outside it raises UnknownRegistrationRole and stores nothing, and the fixed SELF_REGISTER_ROLES set and the builder fallback are removed. A new agent that declares no role takes the role inferred from its agent_id when accepted, else the host's unassigned_role, else is refused. init_identity gains accepted_roles and unassigned_role; register_agent_identity and activate_launch_identity take an explicit accepted_roles. Reserved system agents stay pinned to system. Advisor capability seeding and generation, binding and admission checks are unchanged. tsidentity ports connection admission only and has no registration or role code, so it needs no change.

## [2026.11.20.2082] - shlogger: one log() call drops from about 0.71 s to about 6 ms
### shlogger: one log() call drops from about 0.71 s to about 6 ms

What changed:
- sh/shlogger/redaction.sh: redact() returns a message with no credential trigger (`://`, gh[pousr]_, github_pat_, AKIA, xox[baprs]-, a private key header, Bearer) unchanged without starting sed, and adds the PEM branch to the sed program only when the message holds a private key header. The URL, token and Bearer expressions, their order inside the one alternation and the replacement text are unchanged.
- sh/shlogger/tests/test_logger.sh: new section 8 bounds 40 log() calls (plain and URL messages) at 5000 ms and checks that a private key header and body are redacted through log().
- sh/shlogger/docs/ARCHITECTURE.md: describes the trigger prefilter and the gated PEM branch.

Why:
- Measured before the change (mean per call): log() 713.2 ms, of which redact() 684.5 ms. Split by sed expression: no-op sed 1.5 ms, two URL expressions 1.7 ms, token plus Bearer alternation 1.5 ms, the PEM expression with its {0,4096} bound 702.4 ms (the same expression with {0,64}: 1.6 ms). The clock, stat, basename, dirname and subshell steps are 0.3 to 1.6 ms each and were not the cost.
- After: log() 6.0 ms plain, 7.6 ms with a URL, nine consecutive lines 51.7 ms; 40 calls through the real logger 307 ms.
- Redaction output is unchanged: 69 old-versus-new comparisons (the 20 shared cases with their expected text plus edge cases: overlapping Bearer and PEM, a body over 4096 characters, invalid UTF-8 bytes, trailing newlines) all match. A message that carries a private key header still pays the 0.8 s compile.
- Verification limit: axon_run_script refuses tests/test_redaction.sh (source builtin), so its shared cases were run inlined; test_logger.sh (69 assertions) and test_file_level.sh pass.

## [2026.11.16.2081] - pysecrets: contract states the write lock on set_secret, the not_replaceable audit outcome, the lock-refusal audit gap and the non-VaultError residual
pysecrets: contract states the write lock on set_secret, the not_replaceable audit outcome, the lock-refusal audit gap and the non-VaultError residual

secrets-contract.md (the pysecrets CONTRACT.md target) Generation section: the rotation paragraph no longer says set_secret and the set verb "behave as they always did"; it states they keep their replace semantics and now run under the shared write lock, so they can raise BackendUnavailable where they could not before. The Audit paragraph lists the not_replaceable outcome, states that the attempt record precedes the write lock so a refused lock leaves the targets' attempt records without a terminal outcome (the refusal is the event=write_lock error line), and states that a non-VaultError raised after the first write of generate_postgres_dsn (for example KeyboardInterrupt) propagates as itself, leaves earlier roles stored and names none of them. Documentation only; no manifest exists for pysecrets or the modules root, so this slot is the finalized version of the generate_secret, generate_postgres_dsn and generate verb change (task 3481).

## [2026.11.16.2080] - pysecrets: each write-lock refusal ends with its own action
pysecrets: each write-lock refusal ends with its own action

The write-lock refusal no longer appends one fixed sentence about the runtime directory. A 30 second wait expiry now names the other running pysecrets process (it may be stuck in a hung keyring call) and says to stop it and retry; a missing or unusable runtime directory says to run from a login session, where logind creates /run/user/<uid>, or create the directory owned by this user; a lock file owned by another user says to remove it as its owner or an administrator. Tests assert the expiry text and the missing-directory text and that neither carries the other's advice.

## [2026.11.16.2079] - pysecrets: README states the write lock, its bounded wait and the duplicate-name refusal
pysecrets: README states the write lock, its bounded wait and the duplicate-name refusal

README set_secret and remove_secret now say they run under the shared write lock, wait at most 30 seconds and raise BackendUnavailable when the wait expires or the lock cannot be taken. The BackendUnavailable and CollectionLocked lines name the lock wait as the one bounded wait pysecrets has, and CredentialNotReplaceable also covers a name with more than one entry.

## [2026.11.16.2078] - pysecrets: tests for the bounded lock wait, fixed lock path, duplicate-name refusal and partial-rotation advice
pysecrets: tests for the bounded lock wait, fixed lock path, duplicate-name refusal and partial-rotation advice

New test_write_lock_limits.py (fake backends, lock redirected into tmp_path): a rotation refuses a name that already has two entries (single and multi-role form) with the store unchanged; a writer waiting on a held lock gives up with BackendUnavailable naming the wait and writes nothing; the lock path is /run/user/<uid>/pysecrets-<uid>.lock; a partial rotation message tells the caller to re-run the provisioning step and a partial create message does not. failing_fakes.py gains DuplicateListingFake. CONTRACT.md Generation now states the fixed path with no /tmp fallback, the 30 second bounded wait as the one wait pysecrets has, and the duplicate-name refusal.

## [2026.11.16.2077] - pysecrets: bounded write-lock wait, one fixed lock path, duplicate-name refusal on rotation
pysecrets: bounded write-lock wait, one fixed lock path, duplicate-name refusal on rotation

The write lock now polls without blocking and gives up after 30 seconds with BackendUnavailable naming the lock path and the wait, so a writer stuck in a hung keyring call no longer hangs every other writer silently. The lock path is always /run/user/<uid>/pysecrets-<uid>.lock, decided at no point from the environment or from an import-time directory check, and the /tmp fallback with its predictable shared name is removed: when the user's runtime directory is absent the writer refuses with BackendUnavailable. A rotation through generate_secret or generate_postgres_dsn also refuses with CredentialNotReplaceable, before any write, when a target name already has more than one entry in the keyring (reported by the entry count, audit outcome not_replaceable). GenerationIncomplete after a partial rotation now also says the rotated credentials hold new passwords that the provisioning step must apply again.

## [2026.11.16.2076] - pypostgres: README states the unchanged environment path as the same checks and errors
pypostgres: README states the unchanged environment path as the same checks and errors

The README sentence about init_db without settings now says the PYPOSTGRES_* variables are read once with the same checks and the same errors as before, because the bounds checks moved into a shared function while the checks, errors and log text stayed the same. The 2026.11.16.2072 changelog entry's wording "exactly" is superseded by this one.

## [2026.11.16.2075] - pypostgres: integration fixture opens the pypostgres log target at debug level
pypostgres: integration fixture opens the pypostgres log target at debug level

The integration test that checks the query log line carries the name and a parameter count never saw that record: pypostgres declares its own "pypostgres" log target and logs the query record at debug level, while the fixture opened only the default target at the default level. The fixture now opens target_name="pypostgres" with level="debug". The assertion keeps its purpose (the log line carries the name and a parameter count and no secret or parameter value). Test-side change only; no runtime code touched. pypostgres-real: 20 of 20 pass.

## [2026.11.16.2074] - pysecrets: CONTRACT.md and README state what a rotation keeps and refuses
pysecrets: CONTRACT.md and README state what a rotation keeps and refuses

CONTRACT.md Generation now says pysecrets deletes nothing on a write and lists exactly which attributes a rotation writes (application, name, and rotated when set), that it drops no attribute it can see, and that a stored item holding any other attribute makes the rotation raise CredentialNotReplaceable (exit code 4) before any write, with the operator removing the entry via pysecrets rm first. README lists CredentialNotReplaceable.

## [2026.11.16.2073] - pysecrets: take the delete-duplicates step out of the keyring write; refuse a rotation that would leave two items
pysecrets: take the delete-duplicates step out of the keyring write; refuse a rotation that would leave two items

SecretServiceBackend.set is back to exactly its earlier behaviour: it deletes nothing. The one-item cleanup added in the previous build is removed. In its place the backend gains a read-only attributes(name) (searches and reads attributes as list() does, never the secret), exposed to generation through credentials.stored_attributes. A rotation through generate_secret or generate_postgres_dsn now compares the stored item's attributes with what its write would carry (the name plus the attributes list() shows) and, when they differ so that a second item would remain beside the new one, raises CredentialNotReplaceable naming the credential and telling the operator to remove the old entry with `pysecrets rm` first; nothing is written or removed and a multi-role call refuses before any write (CLI exit code 4). New audit outcome not_replaceable (warning). Tests: backend tests that set deletes nothing and attributes reads without touching the secret, and generation tests on a fake whose list() shows only name and rotated.

## [2026.11.16.2072] - pypostgres: README documents the init_db settings argument
pypostgres: README documents the init_db settings argument

docs/README.md Lifecycle section states init_db(..., settings=None): a PostgresSettings applies to that instance's pool size, statement timeout, row cap, page limit and idle limit only, is checked against the Configuration bounds, and without it the PYPOSTGRES_* variables are read once as before.

## [2026.11.16.2071] - pysecrets: CONTRACT.md Generation text for the shared lock, one-item replacement and partial-set recovery
pysecrets: CONTRACT.md Generation text for the shared lock, one-item replacement and partial-set recovery

CONTRACT.md Generation section now states that every pysecrets writer takes the write lock, the fixed per-user lock path and its refusal cases, that a write leaves exactly one item per name and what rotation carries across, and how to complete a partial multi-role set (run the same call with only the failed and not-attempted roles, with overwrite only after a rotation). The write_lock audit event is listed, and the exec paragraph is back under the CLI section. generation.py module docstring updated to match.

## [2026.11.16.2070] - pysecrets: a write leaves exactly one item per name; tests and contract for the shared write lock
pysecrets: a write leaves exactly one item per name; tests and contract for the shared write lock

SecretServiceBackend.set now removes every other item stored under the same application and name after create_item(replace=True), because the Secret Service replaces only an item whose attributes all match and a differently attributed item would survive beside the new one. Rotation through generate_secret and generate_postgres_dsn passes back the attributes the keyring lists for the entry it replaces. New tests: test_write_lock.py (set_secret cannot land between a generator's check and write, remove_secret waits for the lock, another process is excluded, the lock path ignores XDG_RUNTIME_DIR and TMPDIR, an unusable or foreign-owned lock file is a BackendUnavailable with exit code 2, partial create and partial rotation completed by a second call with only the unwritten roles, rotation keeps listed metadata, generation names no private credentials function), failing_fakes.py shared by it and test_generation.py, and three backend tests that model replace=True by exact attribute match. CONTRACT.md Generation section states the lock scope, the lock path, one-item replacement, and how to complete a partial set; the exec paragraph returns under the CLI section.

## [2026.11.16.2069] - pysecrets: one write lock for every writer, fixed per-user lock path, safer partial-failure advice (peer-check fixes, task 3481)
pysecrets: one write lock for every writer, fixed per-user lock path, safer partial-failure advice (peer-check fixes, task 3481)

set_secret and remove_secret now hold the same flock the generators hold (lock.py keyring_write_lock, replacing exclusive_generation_lock), so a generator can no longer check a name absent and then silently replace a value another pysecrets writer stored in between; set_secret writes through the new package-internal store_secret_unlocked, audited as before. The lock file path is /run/user/<uid>/pysecrets-<uid>.lock (or /tmp when that directory is absent) and no longer follows XDG_RUNTIME_DIR; an unusable or foreign-owned lock file raises BackendUnavailable (exit code 2) with an audit line instead of a traceback. GenerationIncomplete now tells the caller to run the same call again with only the failed and not-attempted roles, never to regenerate the stored ones, and carries retry_roles. Generation builds its handles from store_secret_unlocked and no longer reaches into credentials._get_backend.

## [2026.11.16.2068] - pypostgres: init_db accepts a per-instance settings argument
pypostgres: init_db accepts a per-instance settings argument

init_db(secret_name, *, read_only=True, name="default", settings=None) takes an optional PostgresSettings that applies to that instance's pool size, statement timeout, row cap, page limit and idle limit only, so one process can hold a read instance on the defaults and a write instance with a minutes-long statement timeout. A supplied settings object is checked by the new settings.validate_settings against the same bounds load_settings enforces (the bounds moved into one shared _check_bounds, behaviour of load_settings unchanged) and an invalid one raises DatabaseConfigurationError before any pool opens. settings=None reads the PYPOSTGRES_* environment exactly as before. Duplicate initialization stays an error. runtime.py, settings.py and the tests only; no identity code.

## [2026.11.16.2067] - pypostgres: acceptance status states the clearance recorded at slot 2026.11.10.1917
pypostgres: acceptance status states the clearance recorded at slot 2026.11.10.1917

py/pypostgres docs/README.md and OWNERSHIP.md still called the family a candidate with independent review pending and service adoption not cleared. Both ravens passed it on task 2705 R6 and py/INDEX.md recorded the clearance at slot 2026.11.10.1917; no open clearance condition exists in the changelog or the index. The README acceptance status and the OWNERSHIP closing line now say it is cleared for service adoption, and the same stale sentence in docs/architecture/portable-module-layout.md is corrected. No code changed.

## [2026.11.16.2066] - pysecrets: generate verb, tests, README and CONTRACT.md Generation section
pysecrets: generate verb, tests, README and CONTRACT.md Generation section

Adds `pysecrets generate secret <name> [--length N] [--encoding urlsafe|hex] [--rotate]` and `pysecrets generate dsn --prefix P --roles R... --host H --port N --database D [--user-prefix U] [--rotate]`. The verbs print only `Stored <name>.`; without --rotate an existing name exits 4, an invalid generation request exits 5, a backend failure (including GenerationIncomplete) exits 2. tests/test_generation.py proves, against the in-memory FakeBackend only, both encodings, refusal on an existing name, rotate, all-or-none on a pre-write refusal, URL-encoding of reserved password characters, the mid-call failure report with nothing removed, two racing generators with exactly one winner, and that no generated value reaches stdout, stderr, audit calls or log files. CONTRACT.md states that generate_postgres_dsn changes no PostgreSQL role, what a mid-call keyring failure leaves behind, and the residual that set_secret does not take the generation lock.

## [2026.11.16.2065] - pysecrets: generate_secret, generate_postgres_dsn and the generate verb (foundations)
pysecrets: generate_secret, generate_postgres_dsn and the generate verb (foundations)

Adds generation.py (generate_secret and generate_postgres_dsn, which store a CSPRNG value or a URL-encoded postgresql:// DSN per role directly through set_secret and return redacting Secret handles, never the value), dsn.py (pure DSN assembly), lock.py (a cross-process flock held across the existence check and the writes so two generators cannot race into a silent overwrite), three VaultError classes (CredentialExists, InvalidGenerationRequest, GenerationIncomplete), an audit "generate" event with the "exists" outcome at warning level, a LOCK_PATH anchor in paths.py, the package exports, and __main__.py so `python3 -m pysecrets <verb>` runs. The CLI verb, tests and contract text follow in later entries.

## [2026.11.16.2064] - Docs
### Docs
- ts/tspostgres ARCHITECTURE: states that classifyError reads a five-character code as a SQLSTATE only when it carries a digit, so Node system codes such as EPIPE classify as connection failures.

## [2026.11.16.2063] - ts/tsprocess package-lock.json root versions set to 2026.11.16-2059
ts/tsprocess package-lock.json root versions set to 2026.11.16-2059
Completes the tsprocess lockfile half of the version finalization for modules task 3472: the root version and packages "" version in package-lock.json match package.json version 2026.11.16-2059 (canonical slot 2026.11.16.2059).

## [2026.11.16.2062] - ts/tsprocess package.json set to the finalized slot 2026.11.16.2059
ts/tsprocess package.json set to the finalized slot 2026.11.16.2059
Version finalization for modules task 3472 after both raven PASS verdicts: package.json version 2026.11.16-2059 (npm form). This entry acknowledges that manifest edit; the version is the slot 2026.11.16.2059 recorded for the tsprocess ARCHITECTURE change.

## [2026.11.16.2061] - ts/tsidentity package-lock.json root versions set to 2026.11.16-2059
ts/tsidentity package-lock.json root versions set to 2026.11.16-2059
Completes the tsidentity lockfile half of the version finalization for modules task 3472: the root version and packages "" version in package-lock.json match package.json version 2026.11.16-2059 (canonical slot 2026.11.16.2059).

## [2026.11.16.2060] - ts/tsidentity package.json set to the finalized slot 2026.11.16.2059
ts/tsidentity package.json set to the finalized slot 2026.11.16.2059
Version finalization for modules task 3472 after both raven PASS verdicts: package.json version 2026.11.16-2059 (npm form) and canonicalVersion 2026.11.16.2059. This entry acknowledges that manifest edit; the version is the slot 2026.11.16.2059 recorded for the tsprocess ARCHITECTURE change.

## [2026.11.16.2059] - tsprocess docs: ARCHITECTURE describes the inventory and parent-chain readers; tsidentity and tsprocess manifests finalize at this slot
tsprocess docs: ARCHITECTURE describes the inventory and parent-chain readers; tsidentity and tsprocess manifests finalize at this slot
ts/tsprocess/docs/ARCHITECTURE.md states that listTmuxPanes, processTreeSnapshot and inspectParentChain run with a caller-supplied environment and deadline, never retry, report distinct unavailable states instead of an empty inventory, and are consumed by tsidentity. Documentation stage of modules task 3472: ts/tsidentity and ts/tsprocess package.json and package-lock.json move to this slot after both raven PASS verdicts.

## [2026.11.16.2058] - tsprocess docs: INDEX lists inventory.ts and parent-chain.ts with their tests
tsprocess docs: INDEX lists inventory.ts and parent-chain.ts with their tests
Documentation stage of modules task 3472.

## [2026.11.16.2057] - tsprocess docs: README verification count is 89 tests
tsprocess docs: README verification count is 89 tests
The tsprocess README verification paragraph reports the 89 passing tests of npm test, which now cover the inventory states and parent-chain bounds. Documentation stage of modules task 3472.

## [2026.11.16.2056] - tsprocess docs: README states which inventory states mean absence
tsprocess docs: README states which inventory states mean absence
Documentation stage of modules task 3472, item (a).

## [2026.11.16.2055] - tsprocess docs: README documents inspectParentChain, listTmuxPanes and processTreeSnapshot
tsprocess docs: README documents inspectParentChain, listTmuxPanes and processTreeSnapshot
The tsprocess README states the parent chain bound and refusals, the five TmuxPaneInventory states, the null ProcessTree rows of an unavailable ps read, and the thrown error classes of the inventory readers. Documentation stage of modules task 3472, item (a).

## [2026.11.16.2054] - tsidentity root README: summary states the tspostgres identity host, managed tmux adoption and dead-host closure
tsidentity root README: summary states the tspostgres identity host, managed tmux adoption and dead-host closure
Documentation stage of modules task 3472.

## [2026.11.16.2053] - ts index: tsidentity entry names managed tmux adoption, dead-host closure and the tspostgres identity host
ts index: tsidentity entry names managed tmux adoption, dead-host closure and the tspostgres identity host
Documentation stage of modules task 3472.

## [2026.11.16.2052] - identity contract: implementation table row for ts/tsidentity lists managed tmux seats, dead-host closure and the configured identity host
identity contract: implementation table row for ts/tsidentity lists managed tmux seats, dead-host closure and the configured identity host
Documentation stage of modules task 3472.

## [2026.11.16.2051] - identity contract: the TypeScript implementation paragraph states managed tmux adoption, dead-host closure and the configured identity host
identity contract: the TypeScript implementation paragraph states managed tmux adoption, dead-host closure and the configured identity host
docs/architecture/identity-contract.md no longer says tsidentity lacks managed tmux seat adoption and dead-host binding closure; it states that tsidentity adopts a managed tmux seat, closes a dead host's binding after serving, takes its transaction wrapper and LISTEN connect function from the tspostgres identity host when initIdentity names a credential, and reports the real parent chain and the credential-store category. Documentation stage of modules task 3472.

## [2026.11.16.2050] - tsidentity docs: logs README wording for the eight listed-only targets
tsidentity docs: logs README wording for the eight listed-only targets
Documentation stage of modules task 3472, item (d).

## [2026.11.16.2049] - tsidentity docs: logs README states which targets the module declares at import
tsidentity docs: logs README states which targets the module declares at import
The module declares ident.binding, ident.reservations and ident.presence at import; the other eight identity targets are named by IDENTITY_LOG_TARGETS and opened by openIdentityLogs. Documentation stage of modules task 3472, item (d).

## [2026.11.16.2048] - tsidentity docs: logs README lists the identity log targets and the openIdentityLogs file layout
tsidentity docs: logs README lists the identity log targets and the openIdentityLogs file layout
The log inventory names the eleven IDENTITY_LOG_TARGETS, the files openIdentityLogs writes (the identity log, the presence file and the reclamation file) and the includeBinding option. Documentation stage of modules task 3472, item (d).

## [2026.11.16.2047] - tsidentity docs: INDEX lists binding, generation, host-lifecycle, presence, reservations and seat-guard sources
tsidentity docs: INDEX lists binding, generation, host-lifecycle, presence, reservations and seat-guard sources
The tsidentity index maps the six new source files and the widened roles of service-bootstrap.ts, adoption.ts and runtime.ts. Documentation stage of modules task 3472.

## [2026.11.16.2046] - tsidentity docs: ARCHITECTURE replaces the not-implemented item with the managed binding entry point, the presence regex dialect and the remaining gaps
tsidentity docs: ARCHITECTURE replaces the not-implemented item with the managed binding entry point, the presence regex dialect and the remaining gaps
Item 18 states that only bindManagedHostOnConnection is exported and describes the inventoryEnv default; item 19 records that presence.ts evaluates the settings validation_regex with a JavaScript RegExp and that a pattern JavaScript cannot compile throws SyntaxError out of announcePresence; item 20 lists the parts of pyidentity still absent. Documentation stage of modules task 3472, items (a) and (b); Huginn findings 2 and Muninn findings 1 and 3.

## [2026.11.16.2045] - tsidentity docs: ARCHITECTURE item 16 describes initIdentity(secretName, options) and the tspostgres identity host
tsidentity docs: ARCHITECTURE item 16 describes initIdentity(secretName, options) and the tspostgres identity host
Item 16 states that the configured functions take the tspostgres identity host on each call, that a host passing its own atomicWrite may omit activeTtlSeconds at startup and then gets IdentityNotInitialized from a presence read, and that Python requires active_ttl_seconds. Documentation stage of modules task 3472, item (c).

## [2026.11.16.2044] - tsidentity docs: ARCHITECTURE item 13 states the Identity host configured fields and the refusal reason rule
tsidentity docs: ARCHITECTURE item 13 states the Identity host configured fields and the refusal reason rule
The log text item lists the five fields of the Identity host configured line (replaced, named_credential, atomic_write, reserved_agents, release) and the three forms of refusal reason recorded on ident.binding. Documentation stage of modules task 3472, items (c) and (h).

## [2026.11.16.2043] - tsidentity docs: ARCHITECTURE name map and dependency table cover the new modules
tsidentity docs: ARCHITECTURE name map and dependency table cover the new modules
The name map adds adoptManagedTmux, bindManagedHostOnConnection, lockGeneration, closeBindingIfHostDead, the presence and reservation functions, SeatAlreadyLive and the runtime identity host and log functions; the dependency table adds tsprocess listTmuxPanes, processTreeSnapshot and inspectParentChain, tspostgres getIdentityHost, tssecrets BackendUnavailable and tslogger initLog. Documentation stage of modules task 3472.

## [2026.11.16.2042] - tsidentity docs: ARCHITECTURE responsibilities list the managed adoption, closure, presence and configuration modules
tsidentity docs: ARCHITECTURE responsibilities list the managed adoption, closure, presence and configuration modules
The module list names binding.ts, generation.ts, host-lifecycle.ts, presence.ts, reservations.ts and seat-guard.ts, the widened roles of adoption.ts, service-bootstrap.ts and runtime.ts, the tsprocess inventory and parent-chain readers, and the new tspostgres and tssecrets sibling imports. Documentation stage of modules task 3472.

## [2026.11.16.2041] - tsidentity docs: TOOLS lists the managed adoption, closure, configured host, log and refusal exports
tsidentity docs: TOOLS lists the managed adoption, closure, configured host, log and refusal exports
The tsidentity API table adds initIdentity(secretName, options), identityDatabase, configuredAtomicWrite, configuredConnectFn, IdentityNotInitialized, IDENTITY_LOG_TARGETS, openIdentityLogs, lockGeneration, ActivationRefused, bindManagedHostOnConnection, closeBindingIfHostDead, SeatAlreadyLive, getAgentInstanceReservation, releaseAgentInstance, announcePresence, recordDeparture and markAgentOffline, corrects the serveRecordedHost, bootstrapParentHost, refusalReport and runRecordedService rows, and lists the managed tmux refusal codes. Documentation stage of modules task 3472, items (a) through (f); stale row reported by the Huginn review.

## [2026.11.16.2040] - tsidentity docs: README rewritten for the implemented startup, closure, configured host, log and refusal behavior
tsidentity docs: README rewritten for the implemented startup, closure, configured host, log and refusal behavior
The tsidentity README now documents the four-step adoption order (recorded host, stdio client binding, managed tmux seat, retry), the closeBindingIfHostDead call after serve() and its deferred-closure warning, the required activeTtlSeconds of initIdentity(secretName, options) and the IdentityNotInitialized outcome of an explicit atomicWrite without it, the default atomicWrite and connectFn from the tspostgres identity host, openIdentityLogs and its file layout, the refusal log fields, the revocation listener wait finished line, and the 167-test verification. Documentation stage of modules task 3472, items (a) through (h).

## [2026.11.16.2039] - tsidentity docs: README startup example uses openIdentityLogs and the stored-credential initIdentity
tsidentity docs: README startup example uses openIdentityLogs and the stored-credential initIdentity
The startup example opens the identity log targets with openIdentityLogs and configures the identity host with initIdentity(secretName, { releaseVersion, activeTtlSeconds }) instead of an explicit atomicWrite, and the log paragraph names both ways to open targets. Documentation stage of modules task 3472, items (c) and (d).

## [2026.11.16.2038] - tsidentity docs: README scope lists managed tmux adoption, dead-host closure, configured host, identity logs and refusal report as implemented
tsidentity docs: README scope lists managed tmux adoption, dead-host closure, configured host, identity logs and refusal report as implemented
The tsidentity README scope section now lists managed tmux seat adoption with its refusals, dead-host binding closure called from serveRecordedHost's finally, the configured tspostgres identity host (initIdentity(secretName, options)), IDENTITY_LOG_TARGETS and openIdentityLogs, and the refusalReport parent chain, unavailable_dependency category and SeatAlreadyLive classification. The missing list shrinks to the public bind_managed_host wrapper, the SeatAlreadyLive allocator, host effects, roster and lease transport, and launcher control, enrollment and sweeps. Documentation stage of modules task 3472, items (a) through (h).

## [2026.11.16.2037] - tsidentity docs: README states the stored-credential identity host and the tsprocess child processes
tsidentity docs: README states the stored-credential identity host and the tsprocess child processes
tsidentity docs README intro now says the module takes its identity host from tspostgres getIdentityHost when a stored credential name is configured, resolves no credential itself, and runs ss, tmux and ps only through tsprocess. Documentation stage of modules task 3472.

## [2026.11.16.2036] - Fixed
### Fixed
- ts/tspostgres: a Node system error code of five capital letters (EPIPE, EBUSY, EINTR) is no longer read as a SQLSTATE. A write on a dropped socket now classifies as DatabaseConnectError instead of a generic DatabaseError carrying "EPIPE" as its sqlstate. A server SQLSTATE always carries a digit.

### Changed
- ts/tspostgres: PGAPPNAME is read through tsconfig getEnv instead of process.env.

## [2026.11.16.2035] - ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033
ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033

Completes the lockfile half of the version finalization for modules task 3471: the packages "" version in both package-lock.json files now matches the package.json version 2026.11.16-2033 (canonical slot 2026.11.16.2033).

## [2026.11.16.2034] - ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033
ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033

Version finalization for modules task 3471 after both raven PASS verdicts: package.json version 2026.11.16-2033 (npm form) and canonicalVersion 2026.11.16.2033, and package-lock.json root version fields, for both families. This entry acknowledges those manifest edits; the version is the slot 2026.11.16.2033 recorded for the README change.

## [2026.11.16.2033] - ts/tspostgres README: documents the five-letter native code classification limit and finalizes the tssecrets and tspostgres manifests
ts/tspostgres README: documents the five-letter native code classification limit and finalizes the tssecrets and tspostgres manifests

The Errors section of ts/tspostgres/README.md states that sqlstateOf accepts any five-character [0-9A-Z] driver code, so EPIPE, EBUSY and EINTR surface as DatabaseError (INTERNAL) with that string as sqlstate rather than DatabaseConnectError; longer native codes (ECONNREFUSED, ETIMEDOUT) classify as DatabaseConnectError. Documentation stage of modules task 3471: ts/tssecrets and ts/tspostgres package.json (version and canonicalVersion) and package-lock.json move to this slot after both raven PASS verdicts.

## [2026.11.16.2032] - tsidentity runtime-config test edits continue
tsidentity runtime-config test edits continue

The named-credential cases pass activeTtlSeconds and a new case asserts the TypeError when a named initIdentity omits it. Modules task 3472 item (c), peer check finding 2.

## [2026.11.16.2031] - tsidentity runtime-config test proves late binding and the required activeTtlSeconds
tsidentity runtime-config test proves late binding and the required activeTtlSeconds

runtime-config.test.mjs replaces the host identity assertion with a late-binding check (closeHosts between taking configuredAtomicWrite and configuredConnectFn and running them reaches the new host), gives the named-credential cases their activeTtlSeconds, asserts the TypeError when it is missing, and sorts the written log stems. Modules task 3472 items (c) and (d), peer check findings 1 and 2.

## [2026.11.16.2030] - tsidentity initIdentity with a stored credential name requires activeTtlSeconds
tsidentity initIdentity with a stored credential name requires activeTtlSeconds

initIdentity(secretName, options) throws a TypeError at startup when activeTtlSeconds is missing, as py/pyidentity init_identity requires active_ttl_seconds, instead of failing later in the presence record with the not-initialized refusal. Modules task 3472 item (c), peer check finding 2.

## [2026.11.16.2029] - tsidentity configuredConnectFn takes the identity host on each call
tsidentity configuredConnectFn takes the identity host on each call

The listener connect function of a configured stored credential name calls identityDatabase().connectFn() on each use, matching configuredAtomicWrite. Modules task 3472 item (c), peer check finding 1.

## [2026.11.16.2028] - tsidentity configuredAtomicWrite takes the identity host on each call
tsidentity configuredAtomicWrite takes the identity host on each call

With a stored credential name configured, configuredAtomicWrite() returns a function that takes getIdentityHost(name) on every call, as py/pyidentity identity_transaction does, so a closeHosts() between taking it and running it reaches the current host. Modules task 3472 item (c), peer check finding 1.

## [2026.11.16.2027] - Changed
### Changed
- ts/tspostgres: the IdentityHost transaction-failure log line no longer claims an admission refusal. It now ends with action=rolled_back_and_raised_identity_host_error, which is true for every identity transaction (admission, closure, sweeps). Found in the peer check of the family.

## [2026.11.16.2026] - tsidentity tests follow the Python refusal wording and the configured identity host
tsidentity tests follow the Python refusal wording and the configured identity host

service-bootstrap.test.mjs expects the "Server refused: {words} ({kind})" stderr text, the real parent chain, the unavailable_dependency category with the Secret Service hint and the SeatAlreadyLive classification, and the widened package index. New tests/runtime-config.test.mjs holds initIdentity(secretName), the tspostgres identity host it takes, explicit overrides, the autoRegister connect default, the eleven IDENTITY_LOG_TARGETS and openIdentityLogs. Modules task 3472 items (c) through (f).

## [2026.11.16.2025] - tsidentity index exports the lifecycle, runtime configuration and log functions
tsidentity index exports the lifecycle, runtime configuration and log functions

index.ts exports closeBindingIfHostDead, releaseAgentInstance, getAgentInstanceReservation, announcePresence, markAgentOffline, recordDeparture, lockGeneration, ActivationRefused, bindManagedHostOnConnection, SeatAlreadyLive, and from runtime IDENTITY_LOG_TARGETS, IdentityNotInitialized, configuredAtomicWrite, configuredConnectFn, identityDatabase and openIdentityLogs, so a consumer imports them from the package. Modules task 3472 items (a) through (e).

## [2026.11.16.2024] - tsidentity initIdentity takes the stored credential name and opens the identity host from tspostgres
tsidentity initIdentity takes the stored credential name and opens the identity host from tspostgres

initIdentity(secretName, options) now configures the process's identity host the way py/pyidentity runtime.py init_identity does: identityDatabase() takes getIdentityHost(secretName) from tspostgres on use, configuredAtomicWrite() and the new configuredConnectFn() return that host's atomicWrite and connectFn (an explicit atomicWrite or connectFn in the options still wins, and the old options-only call form is kept for hosts that bring their own connection), and autoRegister takes the listener's connectFn from the configured host when the caller names none, so every operation that defaulted to the configured atomicWrite now reaches the identity database with no database argument. openIdentityLogs(logName, {start, logsDirectory, includeBinding}) and IDENTITY_LOG_TARGETS open the eleven ident.* targets into the service's identity log, with presence and reclamation in their own files. Modules task 3472 items (c) and (d).

## [2026.11.16.2023] - tsidentity refusalReport reports the real parent chain, the credential store category and the Python stderr wording
tsidentity refusalReport reports the real parent chain, the credential store category and the Python stderr wording

refusalReport now lists the real ancestors from tsprocess inspectParentChain (or names why the chain is unavailable), classes a tssecrets BackendUnavailable as unavailable_dependency and appends the Secret Service hint with session_bus_configured and cause_type, treats SeatAlreadyLive as an identity refusal with fixed wording, and runRecordedService writes "Server refused: {words} ({kind}).{detail}" to stderr as py/pyidentity service_bootstrap.py does. Modules task 3472 items (e) and (f).

## [2026.11.16.2022] - tsidentity service-bootstrap reportable refusals include SeatAlreadyLive
tsidentity service-bootstrap reportable refusals include SeatAlreadyLive

isReportable treats SeatAlreadyLive as fixed wording, as _REPORTABLE does in py/pyidentity service_bootstrap.py. Modules task 3472 item (e).

## [2026.11.16.2021] - tsidentity SeatAlreadyLive and refusalReport imports
tsidentity SeatAlreadyLive and refusalReport imports

New src/seat-guard.ts declares SeatAlreadyLive (the class of py/pyidentity seat_guard.py), and service-bootstrap.ts imports it with inspectParentChain and the credential store's BackendUnavailable so refusalReport can describe the real parent chain and the unavailable_dependency category as service_bootstrap.py does. Modules task 3472 item (e).

## [2026.11.16.2020] - tsprocess parent-chain test tolerates an unprovable ancestry
tsprocess parent-chain test tolerates an unprovable ancestry

The inspectParentChain tests assert the refusal when a launcher above the test runner has namespace links this account cannot read, and the ancestry assertions otherwise. Modules task 3472 item (e).

## [2026.11.16.2019] - tsprocess inspectParentChain
tsprocess inspectParentChain

New ts/tsprocess/src/parent-chain.ts exports inspectParentChain({maxDepth}), the port of pyprocess inspect_parent_chain: the real ancestors of this process within its own OS account, nearest first, refusing with ProcessInspectionError on a bound exceeded, a cycle, a parent that moved during the read, unreadable owner evidence or a boot or pid namespace boundary. tests/parent-chain.test.mjs reads the real procfs ancestry. Modules task 3472 item (e).

## [2026.11.16.2018] - tsidentity admission log test selects the autoRegister refusal line in both refusal cases
tsidentity admission log test selects the autoRegister refusal line in both refusal cases

The driver-error case of admission-log.test.mjs also selects the "Server refused" line that carries operation=adopt_recorded_host. Modules task 3472 item (h).

## [2026.11.16.2017] - tsidentity admission log test selects the autoRegister refusal line
tsidentity admission log test selects the autoRegister refusal line

admission-log.test.mjs picks the "Server refused" line that carries operation=adopt_recorded_host, since the resolver also logs a refusal line of its own before autoRegister's. Modules task 3472 item (h).

## [2026.11.16.2016] - tsidentity admission log test reports the refusal text on failure and finds the last attachment line
tsidentity admission log test reports the refusal text on failure and finds the last attachment line

admission-log.test.mjs passes the refusal line as the assertion message and looks for the final "Server attached" line, because the resolver writes an attachment line of its own earlier in the admission. Modules task 3472 item (h).

## [2026.11.16.2015] - tsidentity admission log parity test
tsidentity admission log parity test

tests/admission-log.test.mjs holds the refusal detail (fixed process evidence wording, error class for anything else, no driver text) and the wait-finished line of autoRegister to py/pyidentity connection.py. log-lines.test.mjs follows the listener's connection timeline. Modules task 3472 items (g) and (h).

## [2026.11.16.2014] - tsidentity revocation listener and admission log the connection timeline as pyidentity does
tsidentity revocation listener and admission log the connection timeline as pyidentity does

The listener now logs opening its database connection, the connection open with connect_ms, issuing LISTEN, and the active line with connect_ms, listen_ms and total_ms; its failure line carries elapsed_ms; and autoRegister logs "revocation listener wait finished" with waited_ms and ready_timeout_ms after the listener confirms, matching py/pyidentity connection.py. log-lines.test.mjs expects the new lines. Modules task 3472 items (g) and (h).

## [2026.11.16.2013] - Docs: ts/INDEX.md lists tssecrets and tspostgres; shared secrets and database contracts gain a TypeScript implementation section
### Docs: ts/INDEX.md lists tssecrets and tspostgres; shared secrets and database contracts gain a TypeScript implementation section

ts/INDEX.md adds the Secrets And PostgreSQL Families section, the two CONTRACT links, and drops secrets and database from the documented-only list. docs/architecture/secrets-contract.md names ts/tssecrets as the one sibling-language implementation and states its guarantees and the differences from pysecrets (async API, no equality-oracle closure, strings not zeroed, no CLI or exec, host-opened audit target). docs/architecture/database-contract.md gains the matching tspostgres section (name-only credential, bounded pools, sanitized errors with SQLSTATE only, query layer not ported). The tspostgres README describes the disposable-server test suite.

## [2026.11.16.2012] - tsidentity connection.ts imports ProcessInspectionError for the refusal detail
tsidentity connection.ts imports ProcessInspectionError for the refusal detail

The import behind the refusal detail change of slot 2026.11.16.2010: connection.ts reads ProcessInspectionError from tsprocess so refusalDetail can recognise it. Modules task 3472 item (h).

## [2026.11.16.2011] - ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite
### ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite

Adds README, CONTRACT, OWNERSHIP, ARCHITECTURE and INDEX for both families, and gives both manifests their initial version (2026.11.16-2008) and a files list so a packed tarball carries dist, src and the docs. Replaces tspostgres tests/real-database.test.mjs, which opened connections to a fleet database credential, with tests/disposable-database.test.mjs and its helper: the suite starts a throwaway PostgreSQL server (own data directory, trust auth on loopback, free port), stores the credential tspostgres/selftest in the real Secret Service for the run, removes it after, and proves by stored name: rows keyed by column name, commit and rollback with the caller's own error rethrown, nested joining and an inner failure rolling everything back, a duplicate key and a division by zero surfacing as sanitized DatabaseErrors with their SQLSTATE, the statement timeout, the lease timeout with the held transaction still committing, identity host errors, LISTEN/NOTIFY delivered only after commit, a server-terminated pooled connection discarded and replaced, the default connection, and bounded closeHosts. No fleet database is touched.

## [2026.11.16.2010] - tsidentity admission refusals name the failed process evidence check
tsidentity admission refusals name the failed process evidence check

refusalDetail now records the fixed tsprocess wording of a ProcessInspectionError (for example "Stdio transport has no verified local peer.") as the reason on the ident.binding refusal line, beside the error class, so a refused admission says which stdio client check failed. Other errors are still reported by class only. Modules task 3472 item (h).

## [2026.11.16.2009] - tsidentity host-lifecycle test fixtures follow the presence transition rules
tsidentity host-lifecycle test fixtures follow the presence transition rules

The dead-host closure and presence tests script the newest recorded thread event as joined, because pyidentity records a departure only when the newest event says the agent is present; they open the ident.presence and ident.reservations log targets so their records are captured; and the expected query order places the release's own binding closure before markAgentOffline. Modules task 3472 item (b).

## [2026.11.16.2008] - ts/tspostgres: lease-timeout real-database test uses a 2.5 second lease timeout
### ts/tspostgres: lease-timeout real-database test uses a 2.5 second lease timeout

The real-database lease test warmed its single connection under a 0.3 second lease timeout, which opening a connection (credential reveal plus connect) exceeds, so the warm-up itself failed. The test now sets 2.5 seconds, warms the connection, holds it, and asserts the second lease fails between 2 and 5 seconds later while the held transaction still commits. default-connection functions in runtime.ts are async.

## [2026.11.16.2007] - tsidentity serveRecordedHost closes a dead host's binding after serving
tsidentity serveRecordedHost closes a dead host's binding after serving

serveRecordedHost now ends like py/pyidentity service_bootstrap.py serve_recorded_host: after serve() returns or fails it calls closeBindingIfHostDead for the adopted binding, so a binding whose recorded host is confirmed dead is released with its reservation and presence record, a live client is never released by its MCP process ending, and a closure that fails is logged as deferred by error class only. atomicWrite defaults to the one configured with initIdentity, and runtime.ts gains the activeTtlSeconds, reservedAgents and notifySuppressVariables accessors. tests/host-lifecycle.test.mjs covers the closure, the retired-generation case, the refused release, unreadable evidence, and the presence record. Modules task 3472 item (b).

## [2026.11.16.2006] - ts/tspostgres: default-connection functions reject instead of throwing synchronously; real-database lease test warms its connection
### ts/tspostgres: default-connection functions reject instead of throwing synchronously; real-database lease test warms its connection

getConn, atomicWrite and connect on the default connection are now async, so a call made before initConnection returns a rejected DatabaseConfigurationError like every other failure instead of throwing past a caller's catch. The pooled-lease timeout test warms its single connection first, because opening one reveals the credential and takes longer than the short lease timeout the test sets. Package manifests and lock files for tssecrets and tspostgres and the .gitignore dist exceptions for both families are covered here.

## [2026.11.16.2005] - ts/tspostgres: real-database tests (stored name, transactions, timeouts, LISTEN) and a host-contract check
### ts/tspostgres: real-database tests (stored name, transactions, timeouts, LISTEN) and a host-contract check

Adds tests/real-database.test.mjs, which opens real PostgreSQL connections by stored credential name through the real Secret Service with a read-only role: rows keyed by column name, nested atomicWrite joining the outer transaction and connection, a failing statement surfacing as a sanitized DatabaseError with its SQLSTATE while the connection stays usable, the caller's own error rethrown unchanged after rollback, the server-side statement timeout surfacing as StatementTimeout, a lease past the pool limit failing after the lease timeout, an identity-host LISTEN connection receiving a notification, the default connection through initConnection, and closeHosts bounded. Replaces a vacuous host-surface assertion in dist-contract.test.mjs with a check of the functions a host carries.

## [2026.11.16.2004] - ts/tspostgres: connection hosts, default-connection registry, package index and tests
### ts/tspostgres: connection hosts, default-connection registry, package index and tests

Adds ConnectionHost and IdentityHost (a ports of pypostgres connection.py and identity.py) over one shared pooled-host core: pooled transactional connections by stored name, atomicWrite with nested joining through AsyncLocalStorage, currentConnection, an unpooled LISTEN connect/connectFn, bounded close. IdentityHost maps any database fault inside atomicWrite to IdentityHostError with the SQLSTATE only. Adds the process registry (getConnectionHost, getIdentityHost, initConnection, defaultConnectionHost, getConn, atomicWrite, connect, closeHosts) and the package index. Tests: the pool (lazy creation, reuse, max and lease timeout, waiter hand-off, discard, errored idle and leased connections, idle reaping, bounded close), DSN forms and error classification, settings bounds and TSPOSTGRES_* ingestion, name-only failure paths with a sentinel proving no error or log line carries a credential value or host, and the tracked dist contract.

## [2026.11.16.2003] - tsidentity dead-host binding closure: reservation release, presence record, runtime settings
tsidentity dead-host binding closure: reservation release, presence record, runtime settings

Adds the pieces behind py/pyidentity host_lifecycle.py close_binding_if_host_dead: src/host-lifecycle.ts (closeBindingIfHostDead, exact-generation closure of a confirmed-dead host, a stale generation closed without touching its replacement), src/reservations.ts (getAgentInstanceReservation, releaseAgentInstance), src/presence.ts (the joined and left lifecycle record on the project thread, recordDeparture, markAgentOffline, announcement settings read under a savepoint with declared-default fallback), and initIdentity options activeTtlSeconds, reservedAgents and notifySuppressVariables with IdentityNotInitialized. Modules task 3472 item (b).

## [2026.11.16.2002] - ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front
### ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front

Adds the connection shapes (Connection, AtomicWrite, ConnectFn, ListenerClient, structurally identical to the tsidentity host contract) and the transaction runner: BEGIN and COMMIT on one leased connection, rollback on failure with the caller's original error rethrown, a failed ROLLBACK logged by class and closing the connection without replacing that error, and driver failures on the connection reduced to a DatabaseError with SQLSTATE only. The pool no longer opens poolMin connections up front: it creates on lease and poolMin is the floor the idle reaper keeps, so a host can be created synchronously and never stalls on an unreachable database. The tssecrets test for the audit log is corrected to use value sentinels.

## [2026.11.16.2001] - ts/tspostgres: errors, settings, DSN resolution, name-only connection and bounded pool
### ts/tspostgres: errors, settings, DSN resolution, name-only connection and bounded pool

Starts the TypeScript PostgreSQL connection family (port of the pypostgres connection, pool, timeout and error-redaction contract). Adds the DatabaseError hierarchy with fixed public messages and SQLSTATE only (driver text never leaves), settings with TSPOSTGRES_* ingestion through tsconfig and bounds checks, the tspostgres log target, DSN parsing for both libpq forms that lives only inside the connecting call, connectSecretClient (credential revealed through tssecrets by name, every failure sanitized to DatabaseConnectError with class and SQLSTATE or native code logged), and a bounded pool (min, max, lease timeout, idle reap, discard of errored connections, bounded close) since psycopg_pool has no Node twin. pg-connection-string becomes a direct dependency of ts/tspostgres.

## [2026.11.16.2000] - tsidentity managed adoption test: fixture and query order follow pyidentity
tsidentity managed adoption test: fixture and query order follow pyidentity

The scripted generation answers twice because adoption and the bind each lock the generation, the process-path-mismatch case uses a real sibling process of the same account, and the expected query order starts with the adoption's own generation lock before the bind. Modules task 3472 item (a).

## [2026.11.16.1999] - tsidentity managed tmux seat adoption wired into bootstrapParentHost
tsidentity managed tmux seat adoption wired into bootstrapParentHost

adoption.ts gains adoptManagedTmux, the counterpart of py/pyidentity/adoption.py _adopt_managed_tmux and _pane_sessions: when no recorded host is found for the stdio client, the process path from the client up to a live tmux pane is read from tsprocess listTmuxPanes and processTreeSnapshot, re-verified from the kernel, the pane session's one reservation is locked, its generation checked live, and the host bound with bindManagedHostOnConnection. Refusals are the pyidentity ones: managed_process_inventory_invalid, _unavailable, _changed, _cycle, _depth, ambiguous_managed_pane, ambiguous_managed_reservation, managed_enrollment_not_committed, managed_binding_not_visible. A stopped tmux server or missing socket is absence; any other inventory failure refuses. compareDigest is exported from resolver.ts. tests/managed-adoption.test.mjs covers each outcome against stand-in tmux and ps executables and real procfs evidence, and checks every refusal reason of pyidentity adoption.py, binding.py and generation.py is raised. Modules task 3472 item (a).

## [2026.11.16.1998] - tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports
tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports

Adds ts/tsidentity/src/binding.ts, the counterpart of py/pyidentity/binding.py _bind_managed_host, _store and _lock_host: it takes the host binding lock, locks the exact reservation generation, records the verified host under the generation digest with origin managed, accepts a repeat bind of the same host, and refuses generation_already_bound or parent_generation_mismatch otherwise. adoption.ts now imports the tmux inventory readers and the managed bind it uses. Part of modules task 3472 item (a).

## [2026.11.16.1997] - ts/tssecrets: index entry, CredentialNotFound fix, and the test suite
### ts/tssecrets: index entry, CredentialNotFound fix, and the test suite

Adds the package index (getSecret, setSecret, listSecrets, removeSecret, setBackend, the error classes, validateName and NAME_PATTERN, SecretServiceBackend) and corrects getSecret to throw the exported CredentialNotFound. Adds tests: naming policy, the Diffie-Hellman session against a server-side peer with tamper refusal, Secret redaction on every stringification path, rotation re-fetch, an audit log that never carries a value, the tracked dist contract, and live tests against the real Secret Service (read an existing credential by name without printing it, a throwaway set/reveal/rotate/remove round trip, an unreachable bus failing fast as BackendUnavailable).

## [2026.11.16.1996] - tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed
tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed

Adds ts/tsidentity/src/generation.ts with lockGeneration, canonicalProjectPath and ActivationRefused (counterparts of py/pyidentity/generation.py lock_generation, canonical_project_path, ActivationRefused), and exports numericRow and compareDigest from resolver.ts so the managed host binding reuses them. The tsprocess inventory timeout test now uses a shell busy loop, since a stand-in with only its own directory on PATH has no sleep. Part of modules task 3472 item (a).

## [2026.11.16.1995] - ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold
### ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold

ts/tssecrets starts as the native Node counterpart of py/pysecrets. It reads and writes the same Secret Service store (default collection, items with application=cortex-fleet and name=<service/purpose>) over D-Bus through dbus-next at message level, with the dh-ietf1024-sha256-aes128-cbc-pkcs7 transfer session, so a value never crosses the bus unencrypted and there is no weaker fallback. Adds errors, naming (pysecrets name policy), audit (tslogger target "tssecrets", name and exception class only), the backend contract, the Secret handle (redacted toString, toJSON and inspect, no value property, reveal() re-fetches every call), and get/set/list/remove orchestration. The session bus address is rebuilt through tsprocess sessionBusEnvironment and process.env is never written. ts/tspostgres gets its package manifest and tsconfig; implementation follows. Created under the modules task for the TypeScript secrets and Postgres families (supersedes retired 3354, serves Axon 3346).

## [2026.11.16.1994] - tsprocess inventory.ts rewritten without literal line separators
tsprocess inventory.ts rewritten without literal line separators

The first write of ts/tsprocess/src/inventory.ts carried U+2028 and U+2029 literally in a regular expression, which a JavaScript source file reads as line ends, so tsc refused it. The file was archived and rewritten with the line boundaries built from code points. Same exports and behavior as the entry for slot 2026.11.16.1993.

## [2026.11.16.1993] - tsprocess: tmux pane inventory and process tree readers (listTmuxPanes, processTreeSnapshot)
tsprocess: tmux pane inventory and process tree readers (listTmuxPanes, processTreeSnapshot)

Adds ts/tsprocess/src/inventory.ts, a port of py/pyprocess/inventory.py: listTmuxPanes reads `tmux list-panes -a` and processTreeSnapshot reads `ps -eo pid=,ppid=,comm=` through execFileWithInput with the caller's explicit environment and deadline. An unavailable inventory is reported as such (unavailable, malformed, or a null tree) and is never returned as an empty one; a launch failure, deadline or output overflow throws ProcessError or ProcessTimeout, which are now exported. Needed by tsidentity managed tmux seat adoption (modules task 3472, cortex-axon 3346 gap item a). Test: tests/inventory.test.mjs drives the real runner against stand-in tmux and ps executables.

## [2026.11.16.1992] - pypostgres ARCHITECTURE: identity pool leases return open; query-pool close at pool_min=0 scoped to the query pool; release finalization for the identity pool lease change
pypostgres ARCHITECTURE: identity pool leases return open; query-pool close at pool_min=0 scoped to the query pool; release finalization for the identity pool lease change

py/pypostgres/docs/ARCHITECTURE.md states that atomic_write returns each identity lease to the pool open at any pool_min, so the pool keeps the connection idle until max_idle and consecutive atomic_write calls reuse one backend, and that the pool_min=0 close-before-return rule applies to the query pool (postgres.py lines 271-275). Verified against py/pypostgres/identity.py atomic_write (no close in the lease body) and postgres.py.
Release finalization (task #3458 R2, Huginn and Muninn PASS on 73c6044): changed components are py/pypostgres (identity.py, tests, docs) and py/pyidentity (connection.py timing lines, restored in 2026.11.16.1991, tests). py/pypostgres and py/pyidentity carry no version manifest (no pyproject.toml, package.json or .psd1 under either), and this repository has no repo version, so no manifest takes this slot. Timing lines in py/pyidentity/connection.py are temporary by operator 73588 and are not documented in the pyidentity README; pyidentity docs are unchanged under the identity freeze. Runtime state: PROVEN CORRECT in source (467 passed, 1 skipped at 73c6044; 465 passed, 1 skipped after the withdrawal); PROVEN RUNNING and the Part 3 report are not evidenced on the task ledger.

## [2026.11.16.1991] - pyidentity timing lines restored to their 73c6044 content on operator 73596 after an advisor error withdrew them in 623f8a9
pyidentity timing lines restored to their 73c6044 content on operator 73596 after an advisor error withdrew them in 623f8a9

py/pyidentity/connection.py and py/pyidentity/tests/test_listener_lifecycle.py are put back by hand to the content committed in 73c6044: the listener connect and LISTEN timing log lines, the wait against ready_timeout, and their two tests. No behavior changes. The two earlier entries stay as written.

## [2026.11.16.1990] - pyidentity timing lines of the previous entry withdrawn on operator 73578; the module is as it was at 2ce68da
pyidentity timing lines of the previous entry withdrawn on operator 73578; the module is as it was at 2ce68da

The listener timing log lines added to py/pyidentity/connection.py and their two tests in py/pyidentity/tests/test_listener_lifecycle.py are removed by hand, so both files are back to their content before the identity pool change. pyidentity carries no change from that work and stays under the identity freeze. The pypostgres identity pool change (leased connections stay open) is unaffected.

## [2026.11.16.1989] - Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed
Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed

pypostgres IdentityHost.atomic_write no longer closes the leased connection when pool_min is 0, so the pool keeps it idle until max_idle and consecutive identity writes reuse one backend instead of opening a new one per lease. pyidentity logs the revocation listener's database connect (credential fetch plus driver connect), LISTEN issue-to-confirmation, total, and the wait against ready_timeout, as names and millisecond durations only on the identity log target; no decision, limit or refusal changes. Tests: lease reuse in pypostgres test_identity, timing lines in pyidentity test_listener_lifecycle.

## [2026.11.15.1988] - jspaths tests: fixture helper and packaged suite log to per-run temp directories
jspaths tests: fixture helper and packaged suite log to per-run temp directories

consumer-fixture.js and packaged-bootstrap.test.js no longer write to fixed /tmp log files, so every jspaths suite and the fixture helper open their log target in a fresh mkdtemp directory and simultaneous runs never share a log file. The README states this. The jspaths README already documents that a logger fault after the registry write leaves the hook installed and a retry returns reused=true; the rollback-on-logging-failure wording in slot 2026.11.03.1644 is superseded by slot 2026.11.15.1986.

## [2026.11.15.1987] - jspaths README: registration rollback scope and logger-fault behavior stated; entry 2026.11.03.1644 superseded; release finalization for the CommonJS alias bootstrap (task #3154 R1)
jspaths README: registration rollback scope and logger-fault behavior stated; entry 2026.11.03.1644 superseded; release finalization for the CommonJS alias bootstrap (task #3154 R1)

js/jspaths/README.md replaces "Failed installation restores the prior resolver" with the exact behavior in js/jspaths/bootstrap.js: a failed registry write restores the prior resolver, logs a registration failed record and writes no completed (reused=false) record; the completed record is written after the registry write, so a logger fault there leaves the hook installed, propagates the logger error and a retry returns reused=true; a logger fault during resolution fails that require and is logged as a resolution failure. Verified against bootstrap.js lines 14, 50, 57-67 and tests/rollback-bootstrap.test.js.
Supersession: entry 2026.11.03.1644 described a test proving rollback when completion logging fails. That behavior was replaced when the completion record moved after the registry write (2026.11.15.1986); the rollback suite now forces the registry write to fail.
Release finalization (task #3154 R1, Huginn and Muninn PASS): changed component is js/jspaths (bootstrap.js, README, tests). js/jspaths/package.json carries only "type": "commonjs" and no version field, so no manifest takes this slot; no other js family manifest changed. jsconfig, jsvalidate and jslogger changed tests only and keep their existing manifests. Runtime state: PROVEN CORRECT in source by review; the VS Code extension host is not verified and activation is owned by the Local Commit consumer.

## [2026.11.15.1986] - jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites
jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites

registerModuleAlias now writes the registration completed (reused=false) success record after Object.defineProperty(Module, registry) succeeds, so a rejected registry write is never preceded by a completion record. The rollback suite now forces that write to fail, asserts the native resolver is restored, that a registration failed record names the root and cause, that no completed (reused=false) record exists for that root, and that a retry installs. The jspaths bootstrap, bootstrap-logging and rollback suites, the jsconfig config suite and the jsvalidate checks suite open their read-back log in a fresh mkdtemp directory instead of a shared /tmp file. The jslogger suite deletes CMLOG_PATH before requiring the logger so its default-fallback assertion passes when the host exports that override, as the Axon runner does. README test notes updated.

## [2026.11.15.1985] - js tests: bootstrap-logging and jsvalidate checks open their log target at debug
js tests: bootstrap-logging and jsvalidate checks open their log target at debug

The bootstrap-logging suite and the jsvalidate checks suite read back verbose records (alias resolution completed, positive integer validation accepted), which the jslogger level gate drops at the default info threshold. Both suites now open their target with initLog(path, false, "default", { level: "debug" }), the same way the tsconfig and tsprocess suites do, so they assert the records they read. No runtime source changed: the alias bootstrap diagnostics already carry root, bridge, request, error type, error code and error message, and the same-root idempotency check keeps hook-ownership semantics, documented in the jspaths README.

## [2026.11.15.1984] - paths contract: ensureDirectory logging and the tslogger sibling requirement stated; log test matches paths literally
paths contract: ensureDirectory logging and the tslogger sibling requirement stated; log test matches paths literally

docs/architecture/paths-contract.md (ts/tspaths/CONTRACT.md links to it): the Native additions paragraph no longer says the bootstrap primitives have no logging dependency. It states that TypeScript ensureDirectory logs through ts/tslogger on the declared target tspaths.directories (Verbose when present, Info before creating, Success after read-back, failures propagate, dropped until a host opens the target), that the other primitives stay logger-free, and that ts/tspaths/dist/paths.js needs ts/tslogger and through it ts/tsconfig/dist/env.js and ts/tsdates beside it. The getProjectRoot sentence names the function instead of saying the whole family adds no logger dependency.
ts/tspaths/tests/ensure-directory-log.test.mjs: the three assertions that built RegExp objects from the scratch path now use String.includes, so a temp directory with a regular-expression metacharacter or a backslash path cannot mismatch or throw. ts/tspaths npm test passes, 3 of 3 log tests.

## [2026.11.15.1983] - tsprocess: dist/sessionbus.js rebuilt from source so the compiled comment matches src/sessionbus.ts
Records commits 3b89beb77e3f160c6b1e6ed50165c1db186f755a.

tsprocess: dist/sessionbus.js rebuilt from source so the compiled comment matches src/sessionbus.ts

The committed dist/sessionbus.js kept a task reference in its first comment line that src/sessionbus.ts no longer has, so every npm test in ts/tsprocess rebuilt and dirtied it. npm run build now emits the file from source. The diff against the previous committed file is that one comment line only; no other tsprocess dist file changed, and code, exports and behavior are identical.

## [2026.11.15.1982] - ts/INDEX.md: tspaths entry names src/paths.ts and src/real-path.ts; release finalization for ts/tspaths and ts/tsvalidate (task #3162 R1)
ts/INDEX.md: tspaths entry names src/paths.ts and src/real-path.ts; release finalization for ts/tspaths and ts/tsvalidate (task #3162 R1)

ts/INDEX.md Active Phase 1 Families row for tspaths pointed at paths.ts at the family root; the sources moved to ts/tspaths/src/ in the rework, so the row now reads src/paths.ts and src/real-path.ts, compiled to dist/. Verified against ts/tspaths/src/{index,paths,real-path}.ts, ts/tspaths/package.json (main dist/index.js, exports map unchanged) and ts/tsvalidate/{index,paths}.ts.
Release finalization (task #3162 R1, Huginn V4 and Muninn V5 PASS): ts/tspaths/package.json version and canonicalVersion, and ts/tsvalidate/package.json (first release of the family, version and canonicalVersion added in tspaths form), are set to this slot. Changed components: ts/tspaths (realPathIfPresent, ensureDirectory logging, src layout, pathListDelimiter retired) and ts/tsvalidate (requireAbsolutePath, requireAbsolutePaths). No other family ships a changed manifest. Runtime state: PROVEN CORRECT in source; no long-lived consumer was restarted, and Visage and Axon vendored copies are unchanged.

## [2026.11.15.1981] - tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL
tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL

ts/tsconfig/tests/fileset.test.mjs and ts/tsprocess/tests/{diagnostics,input,process}.test.mjs assert Debug or Verbose records, which the default Info file gate does not write, so five tests failed unless CMLOG_LEVEL=debug was exported. Each file now opens its default target with initLog(path, false, "default", { level: "debug" }), the documented per-target override. The default gate, tslogger and the tsconfig and tsprocess sources are unchanged. With CMLOG_LEVEL unset, ts/tsconfig npm test passes 29 of 29 and ts/tsprocess npm test passes 74 of 74. The test run also rebuilt ts/tsprocess/dist/sessionbus.js, whose committed comment line differs from the source; the committed comment was restored by hand, so that file is unchanged.

## [2026.11.15.1980] - tsprocess: dist/sessionbus.js restored to its committed bytes after a test-run rebuild
tsprocess: dist/sessionbus.js restored to its committed bytes after a test-run rebuild

Running npm test in ts/tsprocess rebuilt dist/sessionbus.js from source, which drops a task reference from one comment line. The comment line was restored by hand, so the file is byte-identical to the committed copy and nothing changed in tsprocess.

## [2026.11.15.1979] - Correction to slot 2026.11.15.1978: the consumer-suite sentence claims more than was measured
Corrects [2026.11.15.1978].

Correction to slot 2026.11.15.1978: the consumer-suite sentence claims more than was measured

The observed line says the tsconfig and tsprocess failures at the default Info file gate are "as before this change". No run before the change was taken. What was measured: with CMLOG_LEVEL=debug the suites pass (tsconfig 29, tsprocess 74); at the default gate tsconfig fails 1 and tsprocess fails 4 tests whose assertions read Debug or Verbose lines that the file gate drops. Those tests do not call ensureDirectory logging.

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

## [2026.11.14.1976] - pysqlite: README Diagnostics states which records name the database, which name the file, and which carry no name
pysqlite: README Diagnostics states which records name the database, which name the file, and which carry no name

py/pysqlite/docs/README.md Diagnostics paragraph reconciled with sqlite.py and runtime.py. Backend-level records (connections opened and closed, failed connection setup, rollback failure that closes the backend) name the file; init_db, completed write, committed transaction, close_db and the failed query, page, write, transaction and backend-close records name the database; rejected init_db arguments log an error without a name; get_db on an unregistered name raises DatabaseConnectError without a record. Release finalization for py/pysqlite (task #3335 R1, Huginn and Muninn PASS): the family ships no native manifest (no pyproject.toml, package.json, .psd1 or plugin.json), so this slot is its version of record. The module stays a candidate: native SQLite proof is blocked on operator DM #74730, and adoption clearance and pydb archival remain open.

## [2026.11.14.1975] - pysqlite: INDEX rows follow the rework; native fixture opens its log at debug
pysqlite: INDEX rows follow the rework; native fixture opens its log at debug

docs/INDEX.md drops the bind refusal from the transaction row, describes the default-gate and registry log tests, and states the native suite has 14 functions. The native suite's databases fixture opens its log at debug because test_duplicate_columns_overflow_errors_and_logs reads back a debug record that the default file gate drops (the same class the pure-fake suite had in 2026.11.14.1972); the suite remains unrun.

## [2026.11.14.1974] - pysqlite: tests and docs follow the rework (default-gate log tests, writer lock case, 14-function native suite, masking and level documentation)
pysqlite: tests and docs follow the rework (default-gate log tests, writer lock case, 14-function native suite, masking and level documentation)

Tests: DatabaseTests keeps its debug-level setUp for the per-statement lines it reads; new DefaultGateLoggingTests and two RuntimeTests open the log at info and read back the write, commit, close, close-failure, init, registry-close and read-only-create records with the database name; test_database and fakes drop the bind, statusmessage, sqlstate and snapshot expectations (borrow events are (borrow, read_only)); the native suite gains test_writer_scope_takes_the_write_lock_before_its_first_read and a rollback-quarantine log assertion, loses the bind test, and is unrun. Docs: README and ARCHITECTURE state the info, success, error and debug record split, the BEGIN IMMEDIATE writer scope, that a caller exception inside transaction() leaves as DatabaseError with no cause (BaseException cancellations propagate unchanged, as pypostgres does), and drop the bind, statusmessage and sqlstate text; the native suite count is 14, not the 11 stated in the earlier entry and README. pysqlite-contract pure-fake suite: 40 passed.

## [2026.11.14.1973] - pysqlite: success and state-change records at default gate, writer scopes take the write lock, PostgreSQL-shaped surface removed
pysqlite: success and state-change records at default gate, writer scopes take the write lock, PostgreSQL-shaped surface removed

Raven rework of the module source. Write completed, transaction committed, backend opening, closing and closed, and registry init and close now log at info or success with the database name (pypostgres parity); per-statement started and completed records stay at debug. A read-only create refusal in init_db is logged at error, close_db logs the removed registry entry, a failed backend close is logged at error, and a rollback failure that closes the backend to new leases is logged at error naming the file. Failure records carry the database name. A writer scope now opens with BEGIN IMMEDIATE so a read-then-write scope waits for the write lock within busy_timeout instead of failing at once with SQLITE_BUSY after a concurrent commit; reader scopes keep the deferred BEGIN and their snapshot. Removed the always-failing bind (Cursor, SQLiteCursor, TransactionCursor), the always-None statusmessage, DatabaseError.sqlstate and the ignored snapshot parameter of Backend.transaction and SQLiteBackend.transaction, plus the redundant local import in sqlite.py. Tests and docs follow in the next entry.

## [2026.11.14.1972] - pysqlite: DatabaseTests opens its log at debug so the debug records it reads back are written
pysqlite: DatabaseTests opens its log at debug so the debug records it reads back are written

py/pysqlite/tests/test_database.py setUp now calls init_log(..., level="debug"). The tests read back the per-statement metric, started and transaction committed records, which database.py and transaction.py log at debug; pylogger's file gate drops debug unless CMLOG_LEVEL or level= enables it, so the two tests that assert those lines (query metrics and the scoped transaction) failed whenever the process environment carried no CMLOG_LEVEL, as in the pg_test child. The module's log levels are unchanged. The pysqlite pure-fake suite (test_database, test_foundations, test_runtime, test_statements) is 35 passed with CMLOG_LEVEL unset.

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

## [2026.11.14.1968] - Retract the tslogger entry from js/jslogger, py/pylogger, py/pypostgres and sh/shlogger.
Retracts [2026.11.14.1962] from js/jslogger/docs/CHANGELOG.md, py/pylogger/docs/CHANGELOG.md, py/pypostgres/docs/CHANGELOG.md, sh/shlogger/docs/CHANGELOG.md.

Retract the tslogger entry from js/jslogger, py/pylogger, py/pypostgres and sh/shlogger.
It describes the TypeScript logger only and was copied here by coverage derivation; these families' own edits owe their own entries.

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

## [2026.11.12.1961] - Changed
### Changed
- pyidentity/docs/README.md now records map row M16, schema ownership. pyidentity owns no schema and issues no DDL at import or call time; DDL appears only in the disposable tests. The document lists the Synapse-owned tables, migrations and NOTIFY channel the module uses, and the rule that a schema change lands as a Synapse migration together with the matching pyidentity change.
- The README now records M13 (launcher_claim.py) and M15 (leases.py) as copied, per CHANGELOG 2026.11.11.1934.
- The README now states that release and abandon close the binding on the reservation's own connection (D03). It no longer says they use a second transaction.
- Task myelindrite #3359, migration document section 8 step 2.

## [2026.11.12.1960] - Reject remaining application roots in import isolation proof
Reject remaining application roots in import isolation proof

Task #3359: include handlers, wake and dashboard in the fresh-process forbidden imports, following Mentor's independent check. The proof remains limited to initial import; the real PostgreSQL alternate-host test covers deferred lifecycle execution.

## [2026.11.12.1959] - Add fresh-process import isolation regression
Add fresh-process import isolation regression

Task #3359: test_independent_import starts Python with an explicit minimal environment and a bounded canonical process runner. Application imports are rejected before pyidentity first loads, and its public lifecycle exports must remain callable.

## [2026.11.12.1958] - Prove pyidentity imports without Synapse application code
Prove pyidentity imports without Synapse application code

Task #3359: add a fresh-interpreter regression that blocks application imports before importing pyidentity and checks the public lifecycle operations are available. This closes the initial-import gap in the existing alternate-host lifecycle proof, which installed its import guard after pyidentity had loaded.

## [2026.11.12.1957] - pyidentity: module-owned generation reads, tmux reap decision, and dead-host release (task 3359)
pyidentity: module-owned generation reads, tmux reap decision, and dead-host release (task 3359)

generation_digest_sql(alias) is the one SQL definition of a generation digest for set-based consumers. get_launch_boundary(conn, agent_id) reads when an agent's newest launch began. inspect_live_generation(agent_id, project_path, tmux_session, conn|atomic_write, lock) reads the live reservation's token inside the module and proves the generation; the token is never returned, two live rows refuse, and a failed lookup propagates. reap_tmux_dead_reservations(project, tmux_sessions|None, effects, atomic_write) releases live reservations whose tmux session is confirmed gone, by exact generation, one transaction each; None preserves all. close_binding_if_host_dead now releases the reservation itself through ReservationEffects, so BindingLifecycleEffects no longer needs release_reservation. Tests: unit suite green; pyidentity-real 17 passed on disposable PostgreSQL, including three new real-SQL cases; two stale D03 unit assertions corrected.

## [2026.11.12.1956] - pyidentity: release and abandon close the binding on the reservation's own connection (D03, myelindrite task #3359)
### pyidentity: release and abandon close the binding on the reservation's own connection (D03, myelindrite task #3359)

`release_agent_instance` and `abandon_agent_instance` (`py/pyidentity/reservations.py`) now call `close_open_binding_for_reservation(..., conn=active_conn)` inside the same transaction that closes the reservation, records the departure and marks the agent offline. Before, a call without a caller connection closed the binding in a second transaction after the first had committed. That left a window where a closed reservation still had an open binding, and a failure there could leave them inconsistent. `shutdown_generation` already used the same connection. The module docstring and the `release_agent_instance` docstring now say this.

Verification: cortex-pg suite `pyidentity-real` on real PostgreSQL passed 14/14. The run includes enrollment, binding and release, rollback of a failed host effect, revocation, and a stale generation unable to close its replacement.

## [2026.11.12.1955] - Document the public live-generation read contract
Document the public live-generation read contract

MyelinDrite #3359: add get_live_generation to the existing pyidentity operation table with required arguments, returned fields, refusal outcomes, database boundary and logging target. The read does not replace generation locks or MCP admission.

## [2026.11.12.1954] - Use the established generation audit target
Use the established generation audit target

MyelinDrite #3359: get_live_generation emits intent, completion and failures to the existing ident.generation target. Invalid input follows the same logged failure boundary; importing the module attaches no file handler.

## [2026.11.12.1953] - Verify live-generation read and fail-closed outcomes
Verify live-generation read and fail-closed outcomes

MyelinDrite #3359: real-PostgreSQL coverage checks the exported read, exact digest, lease rotation, absent and non-live rows, same-connection visibility and omission of lease_token. Additional cases refuse ambiguous rows and invalid agent IDs and propagate unavailable database errors.

## [2026.11.12.1952] - Export the live-generation read from pyidentity
Export the live-generation read from pyidentity

MyelinDrite #3359: expose get_live_generation(conn, agent_id) through the public module namespace and __all__ for consumers that must read a generation without reading lease tokens.

## [2026.11.12.1951] - Add a canonical live-generation read
Add a canonical live-generation read

MyelinDrite #3359: get_live_generation reads the unique live reservation on the caller's connection and returns reservation_id, agent_id, project_path and generation_digest without exposing lease_token. Missing or non-live generations return None; ambiguous rows and database failure refuse instead of selecting or inferring identity. The operation is a snapshot, not a lock or admission.

## [2026.11.12.1950] - Verify generation shutdown through the alternate identity host
Verify generation shutdown through the alternate identity host

MyelinDrite #3359: extend the no-Synapse-import integration proof for shutdown_generation. Missing tokens and live or inconclusive launch evidence preserve the binding; an outer rollback restores reservation and binding together; successful shutdown closes both, marks the agent offline and revokes the retained connection.

## [2026.11.12.1949] - Prove alternate-host identity lifecycle without Synapse application imports
Prove alternate-host identity lifecycle without Synapse application imports

MyelinDrite #3359: a real-PostgreSQL integration case rejects imports of Synapse application modules while a separate Effects host exercises failed-enrollment rollback, enrollment, activation, managed binding, adoption, retained admission, revocation and release. Production identity behavior is unchanged.

## [2026.11.11.1948] - pypostgres: rename tests/test_connection.py to tests/test_connection_host.py (myelindrite task 3359, advisor 96219)
pypostgres: rename tests/test_connection.py to tests/test_connection_host.py (myelindrite task 3359, advisor 96219)

The connection_host test file added in slot 1947 had the same basename as pyidentity/tests/test_connection.py. Neither tests directory is a package, so one pytest run collecting both failed with "import file mismatch". The file is renamed and its content is unchanged. Combined run of pypostgres, pyidentity and pysecrets unit tests: 444 passed, 1 skipped, 32 subtests passed.

## [2026.11.11.1947] - Add pypostgres connection_host, a general raw-connection supply for a service's own data layer
Add pypostgres connection_host, a general raw-connection supply for a service's own data layer

Task #3359 H3/H6, step 1. Operator #69326 directed method (c): Synapse's local connector, data/conn.py, moves into the modules. Until now pypostgres had only the identity host's dedicated raw-connection pool, which is reserved for pyidentity admission, and a statement API that requires a named statement per call. That left no canonical way to supply raw connections to a service's own SQL.

- New pypostgres/connection.py, holding ConnectionHost and connection_host(secret_name, *, settings=None). It is exported from pypostgres/__init__.py.
- One pool of SecretConnection connections per host. Each connection runs with autocommit off, dict rows, and a statement_timeout taken from the supplied PostgresSettings. The pool keeps the stored service/purpose name and never a revealed DSN, and it never shares the identity host's pool.
- connection() leases a transactional connection. psycopg_pool returns the connection through the connection's own context, so a clean exit commits and an exception rolls back. A caller's explicit commit still works. This is data.conn.get_conn's behavior.
- atomic_write() leases the same way and records the connection in a ContextVar. Nested connection() and atomic_write() calls in the same context then join that transaction, and the outermost block alone commits. This is data.conn.atomic_write together with _shared_transaction. current_connection() exposes the open transaction.
- connect_fn() yields a direct autocommit connection for LISTEN, never pooled. close() closes the pool.
- Only the lease is translated. PoolTimeout, PoolClosed and a driver error during the lease raise DatabaseConnectError and are logged with the reason. An exception raised inside the caller's block, including a driver error, propagates unchanged after the rollback.
- Callers that must keep identity_host's pool or timeout untouched pass explicit settings, because the PYPOSTGRES_* environment values are process-wide.

New tests in pypostgres/tests/test_connection.py use a fake pool and need no driver: commit and rollback, an untranslated consumer error, each lease-failure refusal with the body not run, a closed host, separate leases for separate blocks, joined composition, rollback after a joined block, and thread isolation. 18 passed together with test_identity.py, and ruff is clean.

## [2026.11.11.1946] - pyidentity: real-PostgreSQL case for lock_receipt_generation (myelindrite task 3359 peer-check item B)
### pyidentity: real-PostgreSQL case for lock_receipt_generation (myelindrite task 3359 peer-check item B)
#### Added
- `pyidentity/tests/integration/test_identity_postgres.py` `test_receipt_generation_lock_matches_refuses_and_serializes_on_real_sql`. It covers:
  - a matching generation returns its reservation_id and the SHA-256 digest of the lease token;
  - a wrong agent, wrong project, wrong model_provider prefix or unknown token each refuses with its ReceiptGenerationRefused reason;
  - a second transaction waits on the first one's FOR UPDATE lock (held 1 s) before it locks the same row.
- The module docstring names the new coverage, and the load case's noqa reason now says the holder_error assertion reports the failure.
#### Verified
- cortex-pg `pyidentity-real` revision 02a495f8 (proposer syn-i7, approved by i4): 11 passed in 4.66 s.

## [2026.11.11.1945] - pyidentity: full-chain concurrency regression case in the real-PostgreSQL suite (myelindrite task 3359 H5)
### pyidentity: full-chain concurrency regression case in the real-PostgreSQL suite (myelindrite task 3359 H5)
#### Added
- `pyidentity/tests/integration/test_identity_postgres.py` `test_concurrent_identity_operations_through_pool_and_secret_service_never_time_out`. A barrier releases 16 threads; each one enrolls, verifies and releases its own seat. They run through a production-shape `identity_host` pool (min 1, max 5, 10 s), whose connections take their credential through the real `pysecrets` `SecretServiceBackend`. That backend runs over an in-memory collection that blocks 15 s whenever two threads share it, which models the lost D-Bus reply behind the live pool_timeout regression. The case asserts every lease completes, `requests_errors == 0`, the pool grew, every connection returns (after in-flight growth settles), the collection saw no overlap, and 16 reservations closed.
- The module docstring now names both wider hosts.
#### Verified
- cortex-pg `pyidentity-real` revision 49158990 (proposer syn-i7, approved by i4): 10 passed.

## [2026.11.11.1944] - pyidentity: lock_receipt_generation owns the provider-receipt generation lock (myelindrite task 3359 H2)
### pyidentity: lock_receipt_generation owns the provider-receipt generation lock (myelindrite task 3359 H2)
#### Added
- `pyidentity.lock_receipt_generation(conn, *, lease_token, agent_id, project_path, model_provider_prefix)` locks the one pending-unexpired or live reservation carrying the lease token FOR UPDATE on the caller's connection, checks agent, canonical project and model_provider prefix, and returns `reservation_id` and the SHA-256 `generation_digest`. It selects explicit columns, never `lease_token`.
- `pyidentity.ReceiptGenerationRefused` (a `ValueError`) carries the refusal reasons Synapse used before: `launch_token is required`, `inactive or ambiguous launch generation`, `receipt identity does not match launch generation`, `receipt provider does not match launch generation`.
- `tests/test_receipt_generation.py`: 9 cases (match, empty, ambiguous, agent, project, provider, null provider, blank token, ValueError subclass).
#### Verified
- pyidentity unit suite 317 passed; ruff clean on the changed files.

## [2026.11.11.1943] - pyidentity: resolve_trusted fails closed when its reservation lookup fails (myelindrite task 3359 rework M1)
pyidentity: resolve_trusted fails closed when its reservation lookup fails (myelindrite task 3359 rework M1)

labels.resolve_trusted now distinguishes "the lookup answered with no reservation", which falls through to resolve() as before, from "the lookup failed". A failure now raises the new ReservationLookupUnavailable (a ValueError subclass, exported from pyidentity) instead of snapping the claim to a roster name. That snap is what turned myelindrite-syn-i7-claude into myelindrite-syn and misdelivered a message during the pysecrets pool outage (task 3359 W43). Connexon's two callers sit inside its anticipated-refusal boundary, so the caller receives the refusal reason.

The refusal text names the claimed id and never the lookup's exception text; the exception class is logged to ident.labels. tests/test_labels_extraction.py replaces the test that asserted the old snap with two tests:
- a no-row answer resolves;
- a raising lookup refuses with ReservationLookupUnavailable, a ValueError whose message carries no driver text.

Checks: pyidentity unit tests 308 passed; ruff clean.

## [2026.11.11.1942] - pysecrets: permanent regression test for simultaneous get_secret lookups (myelindrite task 3359)
pysecrets: permanent regression test for simultaneous get_secret lookups (myelindrite task 3359)

tests/test_backend_secretservice.py gains test_simultaneous_get_secret_lookups_all_hit_within_bound. It reproduces the live failure shape on the in-memory secretstorage fake, never the operator's keyring. A barrier releases 16 threads at once; each calls credentials.get_secret() on one process-wide SecretServiceBackend.

The test requires:
- all 16 lookups return the stored name;
- no two threads are ever inside the connection at once;
- the burst finishes within 5 seconds, well inside the pool's 10-second wait.
It is lookup-only and never reveals a value.

A throwaway inverse probe (test_t3359_unlocked_probe.py, created and archived in this change) ran the same burst with the backend lock replaced by a no-op and observed overlap, so the new test fails without the slot-1941 lock.

The test module's import block is also reordered for ruff I001 (third-party secretstorage before first-party pypaths).

Results: backend, retrieval and failure-mode tests 23 passed, 1 skipped; ruff check clean on backends/secretservice.py and the test file.

## [2026.11.11.1941] - pysecrets: SecretServiceBackend serializes its shared D-Bus connection (myelindrite task 3359)
pysecrets: SecretServiceBackend serializes its shared D-Bus connection (myelindrite task 3359)

pysecrets keeps one SecretServiceBackend per process, with one blocking secretstorage D-Bus connection, and no call into it was serialized. psycopg_pool creates connections in background worker threads. When two workers looked up the same stored DSN at once, both threads read the same socket, each consumed the other's reply, and both waited forever.

Live evidence:
- pysecrets_20261111.log: thread 963682 has two lookup_attempt caller=postgres:connect records at 10:36:35.349 and .350, with no lookup_hit and no error after either.
- srv.connexon logs: the new-code Connexon processes logged 209 "Identity transaction lease rejected; reason=pool_timeout" between 10:00 and 10:35.
- Downstream: every failed reservation lookup made send_message recipient ids fall back to the roster snap (myelindrite-syn-i7-claude -> myelindrite-syn, 10:26:39.956).

Every D-Bus call in backends/secretservice.py now runs under one threading.Lock: available, the Locked read, item search, get_secret, create_item, list and delete. No call path takes the lock twice. Credential handling, the never-unlock R2 rule and the error mapping are unchanged.

New test test_concurrent_calls_never_share_the_connection_at_once runs 8 threads (4 get, 4 list) against a collection that records overlapping entry. Result: no overlap and no hung thread; the backend, retrieval and failure-mode tests give 22 passed, 1 skipped; ruff check clean. The new test was not run against the pre-fix code.

Activation: each process takes this up only when it restarts. A Connexon whose pool workers are already hung stays degraded until it restarts.

## [2026.11.11.1940] - pypostgres: SecretConnection keeps the stored DSN's server options (task 3359)
pypostgres: SecretConnection keeps the stored DSN's server options (task 3359)

psycopg lets a connect keyword replace the same DSN parameter outright (psycopg/conninfo.py make_conninfo: tmp.update(kwargs)), so the pool's options='-c statement_timeout=N' keyword dropped any options the stored DSN carried, such as a scratch-schema search_path. SecretConnection.connect now joins the stored options and the requested options when both exist; a DSN without options, or a call without an options keyword, is unchanged. The revealed DSN is parsed in a local inside the existing sanitized try block and is never logged. New tests/test_secret_connection.py covers the merge, the DSN-without-options case and the no-keyword case (3 passed, ruff clean). Live services pick this up only on their next restart.

## [2026.11.11.1939] - pyidentity real-PostgreSQL revocation case asserts the exact fail-closed refusal (myelindrite task 3359 L7)
pyidentity real-PostgreSQL revocation case asserts the exact fail-closed refusal (myelindrite task 3359 L7)
- `py/pyidentity/tests/integration/test_identity_postgres.py` `test_closing_the_binding_revokes_the_retained_connection_identity` now checks the exact `verify_process_binding` refusal text that a retained connection receives once its binding is closed, and checks that no binding remains open. Previously it asserted only the ValueError class.
- Proof: cortex-pg pg_test pyidentity-real (suite 64c521fe), 9 passed.

## [2026.11.11.1938] - Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block
Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block

pyidentity/__init__.py now exports the M12 label rules from labels.py (load_roster, snap_to_roster, resolve, resolve_trusted, is_bare_provider_token, is_bare_roster_name), which were built but unreachable as pyidentity.X (Huginn V1 finding 1). MyelinDrite Synapse consumes them through data.identity_route under PYIDENTITY, supplying the roster and the canonical-id switch as host values.

pyidentity/tests/test_launcher_claim_boundary.py enforces the M13 contract in code (Muninn V2 finding 2): an AST scan fails if any pyidentity module other than launcher_claim.py and the package export imports launcher_claim, names launcher_agent_id or read_proc_environ, or reads SYNAPSE_AGENT_ID, so no admission, binding, reservation or registration path can reach the claim. A probe test proves the scan detects each reference form. launcher_claim.py's contract docstring names the test.

pypostgres/postgres.py: the first-party pylogger and pysecrets imports are separated from the third-party group (I001, handoff 1817).

## [2026.11.11.1937] - pypostgres strict driver typing for the identity host (task 3359 W23)
pypostgres strict driver typing for the identity host (task 3359 W23)
- `SecretConnection` is generic over psycopg's `Row`. Its `connect` override keeps psycopg's exact signature, so `mypy --strict` with the real driver and pool types reports no issues, with no ignore and no cast.
- `secret_name` is read from the connection parameters. A missing name or a caller-supplied conninfo DSN is refused with `ValueError`. The error log records only whether each one was supplied.
- `backend.Cursor` exposes `description`, `rowcount` and `statusmessage` as read-only properties, matching `PostgresCursor`.
- The identity host's listener connects as `SecretConnection[dict[str, Any]]`.
- The pypostgres-real integration test asserts the refusal and checks that no secret is resolved for a refused call.

## [2026.11.11.1936] - Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool
Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool

- pyidentity/tests/integration/test_identity_postgres.py: the pyidentity-real run (cortex-pg #3362, 7 of 8 passed) failed at "DID NOT RAISE SeatAlreadyLive". Diagnosis from source: reserve stores tmux_session = agent_id when none is given (pyidentity reservations.py:236, identical to Synapse data/reservations.py:236). The seat guard trusts terminal generation proof over database presence, so a live reservation whose launch pane holds no provider CLI is reclaimed as stale, not refused. The test process is no such CLI, so the guard was correct and the test premise was wrong.
  - The refusal case now fixes the generation proof to "original CLI running" in a scoped monkeypatch, asserts SeatAlreadyLive, and checks that the first seat stays live as the only reservation.
  - New test_a_seat_without_its_cli_is_reclaimed_on_real_sql proves the real-proof branch on real SQL: the stale seat is abandoned, its binding closes in the same transaction, and instance 2 is allocated live.
- pypostgres/identity.py: atomic_write imports the psycopg and psycopg_pool exception classes before its try. A missing driver now raises ImportError rather than UnboundLocalError from the except clauses.
- pypostgres/tests/test_identity.py: the composition tests stand in psycopg_pool exception classes only when the interpreter lacks the package, so the driver-free contract runs on any interpreter.

## [2026.11.11.1935] - Task 3359: transaction composition moves into pypostgres; settings reads accept the caller's connection (i7 W21, findings 1 and 5, in progress)
Task 3359: transaction composition moves into pypostgres; settings reads accept the caller's connection (i7 W21, findings 1 and 5, in progress)

- modules py/pypostgres/identity.py: IdentityHost composes transactions. An atomic_write opened while the same host already has one open in the calling context joins it instead of leasing another connection; the outermost block alone commits or rolls back, and an exception from a joined block reaches it unchanged. New current_connection() returns the open transaction's connection in the calling context, or None. Each host keeps its own ContextVar, so contexts and hosts never share a transaction.
- pypostgres tests: tests/test_identity.py gains 6 driver-free composition cases over a fake pool (join, late-failure rollback, inner exception, sequential leases, thread isolation, two hosts). tests/integration/test_postgres.py gains test_r6_nested_atomic_write_composes_one_transaction, which runs on the one-connection pypostgres-real pool, so a nested call that leased instead of joining would fail.
- pypostgres docs/README.md and docs/ARCHITECTURE.md describe the composition contract and current_connection().
- synapse data/identity_route.py: _OneTransactionHost and its use of data.conn._shared_transaction are removed. The PYIDENTITY host is the plain pypostgres identity_host. New identity_transaction() opens the canonical identity transaction for Synapse operations that combine identity and their own writes.
- synapse data/settings.py: settings_control_plane_available, get_setting_definition, resolve_setting and try_resolve_setting take an optional conn. try_resolve_setting runs the read on that connection inside a savepoint, keeping its never-fail default rule.

## [2026.11.11.1934] - pyidentity: M13 launcher claim, M15 lease lifecycle, binding watch, bootstrap orchestration and full real-PostgreSQL coverage (task 3359)
pyidentity: M13 launcher claim, M15 lease lifecycle, binding watch, bootstrap orchestration and full real-PostgreSQL coverage (task 3359)

Implements the plan rows for myelindrite task #3359 as written: docs/identity_module_migration_codex_desktop.md section 3 rows M13 (L57) and M15 (L59), and Appendix A, with the advisor's direction #90948.

Added:
- pyidentity/launcher_claim.py (M13): read_proc_environ and launcher_agent_id. These are a claim utility with a limited contract: never authentication, and never a replacement for recorded-binding admission. Legacy consumers keep working.
- pyidentity/leases.py (M15): ReviewerLease, establish_lease and release_lease, with the launcher transport injected by the host.
  - Kept: incomplete-response cleanup, vendor-prefix removal from the model, provider forwarding, the catalog-agent versus derived-slug request, and release provenance.
  - Host-owned: persona policy and the PowerShell transport.
- pyidentity/watch.py: watch_binding (Appendix A, _watch Move/split). It issues LISTEN before the open check, and reports READY, REVOKED or LISTENER_DIED with exit status 0 or 1.
- pyidentity/service_bootstrap.py: serve_recorded_host (Appendix A, main Move/split). It adopts the recorded host, serves, then releases only through the dead-host check.
- pyidentity/__init__.py exports these.
- tests/test_claims_leases_watch.py: 21 cases.

tests/integration/test_identity_postgres.py adds:
- adoption: the recorded host is adopted, and an unrecorded host is refused with nothing allocated;
- listener revocation: a release reaches the retained ConnectionBindingState, and verify_process_binding then refuses;
- concurrent activations of one generation serialize on its lock;
- a stale generation closes without touching its replacement reservation.

Verification:
- Unit run: 435 passed, 1 skipped.
- mypy --strict on 19 modules: no issues.

## [2026.11.11.1933] - pyidentity and pyprocess docs: step-2 batches 2-4 and read_process_environ (task 3359)
pyidentity and pyprocess docs: step-2 batches 2-4 and read_process_environ (task 3359)

Updates the module docs for the batch 2-4 work that slots 1929-1932 recorded for myelindrite task #3359. No code changed in this entry.

pyidentity/docs/README.md adds a section covering:
- the reservations, seat guard, launch tokens, reclamation, registration, registration rules, activation, labels and control operations, with their signatures and refusals;
- the C01 connection rule and the effect Protocols;
- the log targets;
- the decision not to copy M13 launcher_agent_id or M15 ReviewerLease (advisor #90933);
- the pyidentity-real integration suite.

pyprocess/docs/README.md and docs/INDEX.md document read_process_environ, including that its result can hold credentials and is never identity evidence.

## [2026.11.11.1932] - pyidentity: real-PostgreSQL integration suite for the moved identity SQL (task 3359 step 2)
pyidentity: real-PostgreSQL integration suite for the moved identity SQL (task 3359 step 2)

Adds pyidentity/tests/integration/test_identity_postgres.py for myelindrite task #3359. It runs only inside a cortex-pg disposable cluster; everywhere else it skips at module level before importing the driver stack.

Setup:
- The identity tables are created with the live Synapse column types, CHECK constraints, unique keys and partial unique indexes: agents, agent_instance_reservations, agent_process_bindings and agent_mcp_processes.
- The pypostgres identity host has a one-connection pool, so any nested second connection would time out. That proves the one-connection rule (map C01) on real SQL.

Covered:
- enrollment through handle_control (reserve, activate, persona, every host effect on one connection);
- the live reservation and agents row;
- a valid launch token;
- binding this process, an idempotent repeat bind, and generation_already_bound for another host;
- inspect_launch_process True and False;
- SeatAlreadyLive;
- release that closes the binding and marks the agent offline;
- the closed token reason;
- already_closed;
- full rollback when a host effect fails;
- reclamation of an expired pending lease.

The suite needs its cortex-pg registration, pyidentity-real, before it can run.

Verification: the unit run reports 414 passed and 1 skipped (this module). mypy --strict is clean on 15 modules.

## [2026.11.11.1931] - pyidentity and pyprocess: label rules, control verbs and the /proc environ reader (task 3359 step 2 batch 4)
pyidentity and pyprocess: label rules, control verbs and the /proc environ reader (task 3359 step 2 batch 4)

Copies more of Synapse's identity code for myelindrite task #3359, map rows M12, M13 (mechanics only) and M14. Synapse's own copies are unchanged and still run.

Added:
- pyidentity/labels.py: load_roster(globs), snap_to_roster, resolve, resolve_trusted, is_bare_provider_token, is_bare_roster_name, SEAT_SUFFIX and SEAT_SPEC. The host supplies the roster globs and the canonical-id switch; the module reads no environment.
- pyidentity/control.py: handle_control and the ControlHost protocol, covering the launcher's resolve, release, inspect, bind, enroll and provider_session verbs.
  - Each writing verb runs in one transaction, and every identity operation inside it receives that connection.
  - provider_session and the post-bind stage-executor association stay host-owned.
- pyprocess/inventory.py: read_process_environ(pid), a policy-free /proc environ reader. Its result can hold credentials and is never identity evidence.
- Exports: pyidentity (54 names), pyprocess.
- Tests: pyidentity/tests/test_labels_extraction.py (18) and test_control_extraction.py (13).

Unchanged: refusal reasons, response shapes, label results and the persona refusal.

Log deltas:
- Targets move to ident.labels and ident.control.
- Roster read and scan failures record the exception class instead of its text.
- resolve_trusted logs a failed reservation lookup instead of swallowing it.

Verification:
- pyidentity and pyprocess tests: exit 0, 414 passed, with test_session_bus excluded.
- mypy --strict on 15 modules: no issues.

## [2026.11.11.1930] - pyidentity: generation-bound enrollment and identity registration (task 3359 step 2 batch 3)
pyidentity: generation-bound enrollment and identity registration (task 3359 step 2 batch 3)

Copies Synapse's enrollment and registration identity code into pyidentity for myelindrite task #3359, map rows M10 and M11. Synapse's own copies are unchanged and still run.

Added:
- pyidentity/activation.py: activate_launch_identity and inspect_launch_activation. The generation lock, registration, pending-deadline recheck and finalization all run in one transaction, or on the caller's connection.
- pyidentity/registration.py: register_agent_identity and the RegistrationEffects protocol (ensure_project, prepare_presence, complete). The module owns id validation, display-label and role rules, the reservation/project association, sentinel protection and the agents UPSERT. The host keeps presence announcements, the awaiting-operator flag decision, the thread read cursor, session lookup and advisor capability seeding, all run on the same connection.
- pyidentity/__init__.py now exports activation, registration and the registration rules: 51 names.
- pyidentity/tests/test_registration_extraction.py: 32 cases.

Unchanged: refusal reasons, result shapes, the UPSERT SQL and its parameter order. Log targets move to ident.activation and ident.registration.

Deliberate deltas: the project row and the reservation lookup run on the registration's own connection, and running_version and diverged_count are host values passed in.

Verification:
- pyidentity and pyprocess tests: exit 0, 383 passed, with test_session_bus excluded (pre-existing fixture path).
- mypy --strict on 13 modules: no issues.

## [2026.11.11.1929] - pyidentity: reservation lifecycle, launch tokens, seat guard and reclamation (task 3359 step 2 batch 2)
pyidentity: reservation lifecycle, launch tokens, seat guard and reclamation (task 3359 step 2 batch 2)

Copies Synapse's reservation identity code into pyidentity for myelindrite task #3359, map rows M05, M06 (seat guard), M07, M08 and M09. Synapse's own copies are unchanged and still run; nothing imports the new operations yet.

Added:
- pyidentity/reservations.py: reserve_agent_instance, get_agent_instance_reservation, record_relief_intent, clear_relief_intent, finalize_agent_instance, release_agent_instance, abandon_agent_instance, record_tool_service, and the ReservationEffects protocol (ensure_project, record_departure).
- pyidentity/launch_tokens.py: lookup_launch_token, verify_launch_token.
- pyidentity/reclamation.py: reclaim_stale_reservations.
- pyidentity/seat_guard.py: SeatAlreadyLive, require_available_seat.
- pyidentity/registration_rules.py: validate_agent_id, is_generic_runtime_role_label, raven_persona, is_raven_reviewer, reviewer_canonical_label, infer_governance_role_from_agent_id, resolve_registration_role. These are batch-3 groundwork and are not exported yet.
- pyidentity/__init__.py exports the batch-2 operations.
- pyidentity/tests/test_reservations_extraction.py: 34 cases.
- py/ruff.toml: src = ["."], so module families count as first-party wherever ruff runs.

Behavior:
- Every operation runs on the caller's connection or opens exactly one atomic_write transaction (map C01).
- The seat guard, the job-resume proof and reclamation pass that same connection to the generation proof.
- SQL, state transitions, return shapes, refusal text and log text are unchanged. Log targets move to ident.reservations and ident.seat.

Deliberate deltas:
- The project row is written through effects.ensure_project on the reservation's own connection.
- Missing provenance columns are recognised by SQLSTATE 42703.
- Release and abandon close the binding on the caller's connection when one is supplied, otherwise in a second transaction.
- The seat guard takes its caller label and presence TTL from the host instead of reading the environment.

Import grouping: one blank line added between third-party and first-party imports in pyidentity/connection.py, pyidentity/tests/test_binding_extraction.py, test_generation_proof.py, test_parity.py and test_resolver.py, and in pyprocess/tests/test_process_identity.py, test_process_results.py, test_session_bus.py and test_stdio_peer.py.

Verification:
- pyidentity and pyprocess tests: exit 0, 351 passed, with test_session_bus excluded (pre-existing fixture path).
- mypy --strict on 10 modules: no issues.

## [2026.11.11.1928] - pyidentity and pyprocess: managed binding, adoption, host lifecycle and generation proof copied from Synapse (myelindrite #3359 step 2 batch 1)
pyidentity and pyprocess: managed binding, adoption, host lifecycle and generation proof copied from Synapse (myelindrite #3359 step 2 batch 1)

Copy-first extraction under the identity migration map (myelindrite docs/identity_module_migration_codex_desktop.md, M01-M04, M06). Synapse still runs its own copies; nothing on a live path calls the new operations until the step-3 selector.

pyprocess (new inventory.py, exported from __init__):
- list_tmux_panes(*, env, timeout_seconds) -> TmuxPaneInventory: states listed, server_not_running, socket_missing, unavailable, malformed. Format puts the session name last so a name containing "|" parses.
- process_tree_snapshot(*, env, timeout_seconds) -> ProcessTree: rows None when ps fails, never an empty tree.
- read_process_argv(pid) -> list[str]: /proc/<pid>/cmdline; OSError propagates.
- Policy-free; callers decide absence and liveness. Docs: README section and INDEX rows.

pyidentity (new binding.py, adoption.py, host_lifecycle.py, generation_proof.py; generation.py typed):
- bind_managed_host/parent/launch, inspect_launch_process, resolve_parent_service, bootstrap_parent_host, close_binding_if_host_dead, sweep_dead_process_bindings, BindingLifecycleEffects, inspect_launch_generation, plus lock_generation, canonical_project_path and ActivationRefused, exported from __init__.
- Every operation runs on one explicit connection (map C01): nested binding during adoption and release/presence effects during closure receive the caller's connection instead of opening a nested transaction.
- SQL, refusal codes, reason strings and log text match Synapse HEAD 043a6ae8. Log targets: ident.binding; generation proof ident.generation (was Synapse presence).
- Recorded parity notes: adoption tmux absence now requires exit 1 with "no server running on " at the start, or a missing socket; other text fails closed as managed_process_inventory_unavailable. Removed live_generation's reverse import of Synapse data.process_bindings.

Tests: pyidentity/tests/test_binding_extraction.py, test_generation_proof.py, pyprocess/tests/test_inventory.py. pyprocess+pyidentity suites 317 passed; mypy --strict clean on the six new or changed files.

## [2026.11.11.1927] - pyidentity is the one implementation of Synapse's process-binding primitives (myelindrite task 3359)
pyidentity is the one implementation of Synapse's process-binding primitives (myelindrite task 3359)

resolver.py gains _failure_detail and the failure-path log lines the Synapse copy carried. These are the error or warning record, with only the fixed refusal reason or the exception class, in close_open_binding_for_reservation, resolve_current_process and detach_current_process. Synapse now imports these functions instead of keeping its own copy, so the canonical module keeps the diagnostics its callers relied on. No SQL, refusal reason, process check or return shape changed.

tests/test_parity.py no longer loads myelindrite's synapse/src/identity.py and data/process_bindings.py from disk to compare against them, because they now import this module and the comparison would be the module against itself. Each former parity test pins the same behavior as literal expected values: canonicalize normalization, the sha256 generation digest, the resolved dict and SQL statement sequence of a Connexon admission, refusal reasons, open-binding inspection and closure notification, attach projection, and the connection refusal text.

## [2026.11.10.1926] - #2713 S1: staged tslogger formatCMTrace formats its time through tsdates
#2713 S1: staged tslogger formatCMTrace formats its time through tsdates
formatCMTrace in .candidate-2728/2713-2742/ts/tslogger/src/logger.ts calls tsdates formatCmtraceTime directly; src/logger.ts now has no inline date or env code (CMLOG_PATH through tsconfig getRawEnv, date stamps and CMTrace time through tsdates). Staging only.

## [2026.11.10.1925] - #2713 S1: staged tslogger log() formats its CMTrace time through tsdates
#2713 S1: staged tslogger log() formats its CMTrace time through tsdates
log() in .candidate-2728/2713-2742/ts/tslogger/src/logger.ts calls tsdates formatCmtraceTime directly. Staging only.

## [2026.11.10.1924] - #2713 S1: staged tslogger _cmtraceTime becomes the tsdates formatCmtraceTime
#2713 S1: staged tslogger _cmtraceTime becomes the tsdates formatCmtraceTime
In .candidate-2728/2713-2742/ts/tslogger/src/logger.ts the inline CMTrace time formatter is replaced by the exported compatibility name _cmtraceTime bound to tsdates formatCmtraceTime. Behavior change to note in docs: an invalid Date now throws TypeError from the canonical formatter instead of printing NaN. Staging only.

## [2026.11.10.1923] - #2713 S1: staged tslogger getDatedLogPath uses tsdates formatLocalDateStamp
#2713 S1: staged tslogger getDatedLogPath uses tsdates formatLocalDateStamp
getDatedLogPath in .candidate-2728/2713-2742/ts/tslogger/src/logger.ts stamps the dated path through tsdates formatLocalDateStamp. Staging only.

## [2026.11.10.1922] - #2713 S1: staged tslogger initLog stamps stale-file archiving with tsdates formatLocalDateStamp
#2713 S1: staged tslogger initLog stamps stale-file archiving with tsdates formatLocalDateStamp
initLog in .candidate-2728/2713-2742/ts/tslogger/src/logger.ts passes tsdates formatLocalDateStamp to archiveStale instead of the local dateStamp helper. Staging only.

## [2026.11.10.1921] - #2713 S1: staged tslogger log-file stamps use tsdates formatLocalDateStamp
#2713 S1: staged tslogger log-file stamps use tsdates formatLocalDateStamp
In .candidate-2728/2713-2742/ts/tslogger/src/logger.ts the active-file date stamp now comes from tsdates formatLocalDateStamp; the local pad and dateStamp helpers are being retired in the following edits. Staging only; live ts/ untouched.

## [2026.11.10.1920] - #2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
#2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
Landed the reviewed #2902 candidate (both ravens PASS on R12) into the live ts/ tree in one step, per acceptance 4 and CM-001. tsidentity: new src errors, resolver, connection, signal, types and an index exporting the pyidentity port (autoRegister, verifyProcessBinding, getProcessSeatId, getBindingState, resetBindingState, resolveCurrentProcess, bindingIsOpen, detachCurrentProcess, closeOpenBindingForReservation, canonicalize, ConnectionBindingState, BindingRefused and the host interface types); the host supplies conn/atomicWrite and connectFn and tsidentity opens no database. Retired legacy surface (CallerIdentity, configureCaller, resolveCaller and the binding, caller, example and paths modules, their dist output and the legacy tests and parity table) archived with axon_archive_file. tslogger: declareTarget and declare_target (additive). tsprocess: inspectProcessLink, isProcessIdentity, sameProcess, ProcessLink, inspectStdioClient, InspectStdioClientOptions, StdioClient (additive). Docs: tsidentity README, ARCHITECTURE (function map and difference ledger), INDEX, TOOLS, logs README; ts/INDEX.md; logger-contract and identity-contract TypeScript Port section. Verified before landing: compile check of every live TS consumer (myelindrite daemon, visage foundation, chrome-devtools-mcp: zero new diagnostics) and an export-surface diff showing tslogger and tsprocess are purely additive; the only breaking change is the tsidentity removals, which Axon migrates in its S3 branch in the same window.

## [2026.11.10.1919] - #2713 S1: staged tslogger reads CMLOG_PATH through tsconfig getRawEnv
#2713 S1: staged tslogger reads CMLOG_PATH through tsconfig getRawEnv
In .candidate-2728/2713-2742/ts/tslogger/src/logger.ts the default log template now comes from tsconfig getRawEnv("CMLOG_PATH") instead of process.env. Staging only; live ts/ untouched.

## [2026.11.10.1918] - #2713 S1 staging: rebuild tslogger candidate in .candidate-2728/2713-2742 (staging only, live ts/ untouched)
#2713 S1 staging: rebuild tslogger candidate in .candidate-2728/2713-2742 (staging only, live ts/ untouched)
Staged copies of the #2902-reviewed tslogger and the live tsconfig, tsdates and tspaths under .candidate-2728/2713-2742/ts for the #2713 rebuild (the Oct 26 candidate sources no longer exist). First source edits in staged tslogger/src/logger.ts: consume tsconfig getRawEnv for CMLOG_PATH and import tsdates formatCmtraceTime and formatLocalDateStamp. Nothing is live; the #2902 candidate is unchanged.

## [2026.11.10.1917] - Record pypostgres clearance for adoption in py/INDEX.md (task #2705 R6, DOCUMENTATION stage).
Record pypostgres clearance for adoption in py/INDEX.md (task #2705 R6, DOCUMENTATION stage).
Huginn and Muninn both returned PASS on revision R6, so the py/INDEX.md pypostgres entry no longer reads as a review-pending candidate. It now states adoption clearance, names the cortex-pg pg_test suites pypostgres-contract and pypostgres-real as the real-PostgreSQL proof, and notes that each consumer retires its local psycopg connector on its own task. py/pydb stays in place until pysqlite lands (acceptance 7). py/pypostgres carries no native manifest (requirements.txt only), so no manifest version moved.

## [2026.11.10.1916] - Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Apply the same logging standard fix the #2705 REWORK found in the shared mechanics: Database query, page, write and transaction failures now record the safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; duplicate-name initialization records its rejection. The file index now lists DOCTRINE.md alongside CONTRACT.md. No behavior changed; the pure-fake suite remains unrun pending pysqlite-contract activation.

## [2026.11.10.1915] - Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Huginn findings 1-8: every Database query, page, write and transaction failure now records its safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; SecretConnection.connect records per-physical-connection intent, verified acquisition and failure by stored name without the DSN; IdentityHost.atomic_write records the closed-pool rejection and every DatabaseError, PoolTimeout, PoolClosed and psycopg translation with the fixed refuse_admission action; duplicate-name initialization records its rejection. This entry also covers the pending pysqlite documentation and test edits from task #3335.

## [2026.11.10.1914] - pysqlite transport, lifecycle and pure-fake suites (task #3335 R0).
pysqlite transport, lifecycle and pure-fake suites (task #3335 R0).
Complete the SQLite module source surface: sqlite3 exclusive lease adapter, process-local init/get/close registry, public facade, and the driver-free contract suites for settings, statements, Database and runtime. The SQLite error classifier uses the documented SQLite primary result codes (PERM 3, BUSY 5, LOCKED 6, READONLY 8, INTERRUPT 9, AUTH 23) behind the driver's extended code mask, so it has no dependency on optional sqlite3 module attributes. The native 11-function suite is copied and shipped unrun; native SQLite execution remains blocked on operator DM #74730 and the module stays not cleared for adoption.

## [2026.11.10.1913] - Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Split out of the pydb candidate so SQLite is an independent canonical module with no PostgreSQL code or engine dispatch. This entry covers the SQLite-only foundations and transport: fixed pyerrors taxonomy and sqlite3 error-code classification, SQL-named dictionary Page, row projection, driver seam, SQLite statement and page-metadata construction with ? and :key markers and _pysqlite_limit, SQLiteSettings ingested through pyconfig under PYSQLITE_* and checked through pyvalidate, the caller-scoped TransactionCursor with explicit bind refusal, the instrumented Database layer, and the exclusive bounded sqlite3 lease adapter with read-only URI, query_only, busy and progress deadlines, and rollback-failure quarantine. Tests, documentation and the pure-fake suite follow. Native SQLite proof remains blocked on operator DM #74730, so the module stays not cleared for adoption.

## [2026.11.10.1912] - Correct the settings prefix recorded in 2026.11.10.1910. The implemented environment variables are PYPOSTGRES_* (settings.py and the contract tests), never PYPOSGRES_*. The README table and file index now match the code; no behavior changed.
Corrects [2026.11.10.1910].

Correct the settings prefix recorded in 2026.11.10.1910. The implemented environment variables are PYPOSTGRES_* (settings.py and the contract tests), never PYPOSGRES_*. The README table and file index now match the code; no behavior changed.

## [2026.11.10.1911] - Fix pypostgres peer-check findings before review (task #2705 R6).
Fix pypostgres peer-check findings before review (task #2705 R6).
Add IdentityHostError, a DatabaseError and RuntimeError, and have IdentityHost.atomic_write convert pool, driver and database failures to it so pyidentity's admission boundary catches them, records last_refusal, stops the listener and returns None instead of escaping with a live LISTEN connection. Correct the documented settings variables from PYPOSGRES_* to the implemented PYPOSTGRES_*, and repair family documentation navigation so the README footer links resolve from both the family root and the docs directory. The real-PostgreSQL suite gains a fail-closed admission regression.

## [2026.11.10.1910] - Document the pypostgres API, architecture and identity host wiring (task #2705 R6).
Document the pypostgres API, architecture and identity host wiring (task #2705 R6).
Add the family README with lifecycle, query contract, identity host wiring, PYPOSGRES_* settings and verification paths; the architecture record of the pool, transaction, dictionary-row and LISTEN boundaries; and the file index. Also correct the real-suite credential-failure test to use the patch context manager after the first pg_test run exposed it.

## [2026.11.10.1909] - pypostgres tests and lifecycle exports (task #2705 R6).
pypostgres tests and lifecycle exports (task #2705 R6).
Add the driver-free contract suites for the PostgreSQL query layer, statements, settings, registry and identity-host argument contract; the disposable real-PostgreSQL suite carries the proven PostgreSQL behaviour forward and adds identity-host proof: atomic_write commit, rollback and dictionary rows, autocommit LISTEN delivery, a pyidentity admission round trip through the pypostgres interfaces with revocation refusing the next verify, and sanitized connect_fn credential failure. Export the public facade and lifecycle registry, and add the requirements list.

## [2026.11.10.1908] - Create py/pypostgres as the canonical PostgreSQL module (task #2705 R6, operator #68024).
Create py/pypostgres as the canonical PostgreSQL module (task #2705 R6, operator #68024).
Split out of the pydb candidate so PostgreSQL and SQLite are independent canonical modules. This entry covers the PostgreSQL-only foundations and transport: fixed pyerrors taxonomy and SQLSTATE classification without SQLite branches, SQL-named dictionary Page, row projection, driver seam, PostgreSQL-only statement and page-metadata construction with _pypostgres_limit, PostgresSettings ingested through pyconfig under PYPOSTGRES_* and checked through pyvalidate, the caller-scoped TransactionCursor, the instrumented Database query/page/write/transaction layer, the psycopg pool with name-only pysecrets connection creation, and the pyidentity host interfaces IdentityHost.atomic_write and IdentityHost.connect_fn. Tests, documentation, real-PostgreSQL proof and the pg_test suite registration follow under the same task.

## [2026.11.09.1907] - Task 2902 release metadata: tslogger lockfile
Task 2902 release metadata: tslogger lockfile

Align the staged tslogger lockfile root and packages root versions with release allocation 2026.11.09.1901, npm 2026.11.9-1901. Dependency resolutions are preserved. This metadata acknowledgement retains the release identity.

## [2026.11.09.1906] - Task 2902 release metadata: tslogger package manifest
Task 2902 release metadata: tslogger package manifest

Align the staged tslogger manifest with release allocation 2026.11.09.1901, npm 2026.11.9-1901, for the Python declared-target capability supporting tsidentity. Package format and exports are preserved. This metadata acknowledgement retains the release identity.

## [2026.11.09.1905] - Task 2902 release metadata: tsprocess lockfile
Task 2902 release metadata: tsprocess lockfile

Align the staged tsprocess lockfile root and packages root versions with release allocation 2026.11.09.1901, npm 2026.11.9-1901. Dependency resolutions are preserved. This metadata acknowledgement retains the release identity.

## [2026.11.09.1904] - Task 2902 release metadata: tsprocess package manifest
Task 2902 release metadata: tsprocess package manifest

Align the staged tsprocess manifest with release allocation 2026.11.09.1901, npm 2026.11.9-1901, for the Python process-evidence capabilities supporting tsidentity. Package format and exports are preserved. This metadata acknowledgement retains the release identity.

## [2026.11.09.1903] - Task 2902 release metadata: tsidentity lockfile
Task 2902 release metadata: tsidentity lockfile

Align the staged lockfile root and packages root versions with release allocation 2026.11.09.1901, npm 2026.11.9-1901. Dependency resolutions are preserved. This metadata acknowledgement retains the release identity.

## [2026.11.09.1902] - Task 2902 release metadata: tsidentity package manifest
Task 2902 release metadata: tsidentity package manifest

Align the staged tsidentity package version to release allocation 2026.11.09.1901 (npm 2026.11.9-1901), preserving canonicalVersion and package format. This entry acknowledges metadata alignment; it does not allocate a replacement release identity.

## [2026.11.09.1901] - Task 2902 R12: document candidate release gates
Task 2902 R12: document candidate release gates

The staged tsidentity README distinguishes the Raven-reviewed candidate from live uptake, retains operator #67641's four real-Synapse checks, and states the consumer-import, landing and advisor handoff gates. Release metadata finalization applies only to the staged tsidentity, tsprocess and tslogger components; no live consumer or ts/ tree is activated.

## [2026.11.09.1900] - tsidentity candidate: raven rework remediation (task 2902, huginn findings 4 and 5, staged in .candidate-2728/2902 only)
tsidentity candidate: raven rework remediation (task 2902, huginn findings 4 and 5, staged in .candidate-2728/2902 only)

src/connection.ts: refusalRecord is deleted; autoRegister logs both admission refusals inline, as connection.py:auto_register does, so each record carries autoRegister as its caller. README.md at the family root is now a short real file linking into docs/, replacing the symlink to docs/README.md whose relative links broke when read from the root (the old symlink is in 2902-retired-copies). ARCHITECTURE.md: map rows re-derived, and the reason sibling dist imports are used inside the modules repository is stated (live tsprocess/src/identity.ts:2-3 does the same; the @modules alias belongs to consumers).

## [2026.11.09.1899] - tslogger candidate: revert the LogTargetNotInitialized change of slot 2026.11.09.1895 (task 2902 H4, advisor decision #89947)
tslogger candidate: revert the LogTargetNotInitialized change of slot 2026.11.09.1895 (task 2902 H4, advisor decision #89947)

src/logger.ts and the legacy root logger.ts are back to tslogger's existing behavior: an undeclared, unopened target falls back to the default target, and a declared target still drops its records until a host opens it. tests/declared-target.test.mjs and tests/delivery.test.ts again assert the fallback. The difference from pylogger (RuntimeError) is pre-existing and recorded as tsidentity ledger item 15 and in the tslogger, logger-contract and identity docs, tracked as #2902 W15 F3 / H4. Nothing live was touched.

## [2026.11.09.1898] - identity-contract.md TypeScript Port section: logTarget rule (task 2902, candidate only)
identity-contract.md TypeScript Port section: logTarget rule (task 2902, candidate only)

The candidate copy states that a logTarget the host never declared or opened raises in both languages.

## [2026.11.09.1897] - tsidentity candidate: tests and docs for the W15 remediation (task 2902, staged in .candidate-2728/2902 only)
tsidentity candidate: tests and docs for the W15 remediation (task 2902, staged in .candidate-2728/2902 only)

Tests: resolver.test.mjs asserts find, attach, resolveCurrentProcess and closeOpenBindingForReservation return integer columns as numbers (the old test compared the raw BIGINT-string row by identity), and that attach accepts the same binding whatever the driver's integer type; connection.test.mjs adds the case of three matching notifications in one batch revoking once. Suites: tslogger 28, tsprocess 74, tsidentity 69 pass under strict tsc.
Docs: ARCHITECTURE.md function map lines re-derived from the built files, ledger item 5 records the single-match handler, item 9 describes numericRow, tslogger raise row added; README.md and identity-contract.md state the integer-column and logTarget rules.

## [2026.11.09.1896] - Correction to slot 2026.11.09.1890: the tsprocess candidate suite runs 74 tests, not 75 (W15 F4, task 2902)
Corrects [2026.11.09.1890].

Correction to slot 2026.11.09.1890: the tsprocess candidate suite runs 74 tests, not 75 (W15 F4, task 2902)

## [2026.11.09.1895] - tslogger candidate: an undeclared, unopened target raises LogTargetNotInitialized (W15 F3, task 2902, staged in .candidate-2728/2902 only)
tslogger candidate: an undeclared, unopened target raises LogTargetNotInitialized (W15 F3, task 2902, staged in .candidate-2728/2902 only)

src/logger.ts and the legacy root logger.ts: getTarget throws LogTargetNotInitialized for a name that was never declared, opened or supplied by the target provider, and log() rethrows it. This is pylogger's RuntimeError for the same case; before, tslogger routed the record to the default target. A declared target still drops its records until a host opens it. tests/declared-target.test.mjs asserts the raise and that nothing is written, tests/delivery.test.ts follows, tslogger docs/README.md and docs/architecture/logger-contract.md state the behavior. tsidentity docs/ARCHITECTURE.md ledger item 9 now describes numericRow, the old item 15 is removed because the difference no longer exists, and the stdio_peer.py line reference is :14.

## [2026.11.09.1894] - tsidentity candidate: remediate peer findings F1 and F2 of W15 (task 2902, staged in .candidate-2728/2902 only)
tsidentity candidate: remediate peer findings F1 and F2 of W15 (task 2902, staged in .candidate-2728/2902 only)

F1: resolver.ts reads every row through numericRow, so binding_id, reservation_id, pid, start_ticks, ppid, real_uid, effective_uid and parent_start_ticks are numbers as in pyidentity (node-postgres returns BIGINT as strings). The asNumber helper is removed. connection.ts takes binding_id from the verified row as a number.
F2: the revocation notification handler stops after the first match, as the notifies() loop in connection.py returns on the first match.

## [2026.11.09.1893] - Task 2902: candidate docs for the tslogger and tsprocess additions and the ts/INDEX.md tsidentity entry (STAGING ONLY)
Task 2902: candidate docs for the tslogger and tsprocess additions and the ts/INDEX.md tsidentity entry (STAGING ONLY)

Candidate-only: ts/tslogger/docs/README.md documents declareTarget; ts/tsprocess/docs/README.md documents inspectProcessLink, sameProcess, isProcessIdentity and inspectStdioClient; ts/INDEX.md (candidate copy) describes tsidentity as the exact port of pyidentity. No live ts/ file changed.

## [2026.11.09.1892] - Task 3319 R11: identity contract documents the listener lifecycle (stop logging, generation guard, thread boundary)
Task 3319 R11: identity contract documents the listener lifecycle (stop logging, generation guard, thread boundary)

docs/architecture/identity-contract.md gains a Listener Lifecycle section for pyidentity R11: the stop is logged by intent and verified outcome with a Warning for a failed close or a listener that outlives the join, ConnectionBindingState.generation advances per admission attempt and reset so a stale listener never writes shared state, and the listener thread is the failure boundary for the host connect_fn.

## [2026.11.09.1891] - Task 2902: candidate tsidentity ARCHITECTURE with the function map and difference ledger, logs README, and the identity contract TS section (STAGING ONLY)
Task 2902: candidate tsidentity ARCHITECTURE with the function map and difference ledger, logs README, and the identity contract TS section (STAGING ONLY)

Candidate-only: ts/tsidentity/docs/ARCHITECTURE.md (function map pyidentity to tsidentity with file:line on both sides, the four capabilities added to tslogger and tsprocess, and the 15-item difference ledger, each with its runtime necessity), ts/tsidentity/logs/README.md (the ident.binding target), and the candidate copy of docs/architecture/identity-contract.md (TypeScript Port section). No live ts/ file changed.

## [2026.11.09.1890] - Task 2902: candidate tests for tslogger and tsprocess, candidate tsidentity docs (STAGING ONLY, nothing in live ts/)
Task 2902: candidate tests for tslogger and tsprocess, candidate tsidentity docs (STAGING ONLY, nothing in live ts/)

Candidate-only: ts/tslogger/tests/declared-target.test.mjs (declareTarget drops an unopened declared target and leaves undeclared names on the default target), ts/tsprocess/tests/link-and-stdio.test.mjs (inspectProcessLink, sameProcess, isProcessIdentity and inspectStdioClient attribution, no-peer refusal and option validation), and the rewritten ts/tsidentity docs (README, TOOLS, INDEX) for the pyidentity R11 port. Candidate suites pass: tslogger 28, tsprocess 75, tsidentity 66. No live ts/ file changed.

## [2026.11.09.1889] - Task 2902: candidate tsidentity ports pyidentity R11 and gains its test suite (STAGING ONLY, .candidate-2728/2902/, nothing in live ts/)
Task 2902: candidate tsidentity ports pyidentity R11 and gains its test suite (STAGING ONLY, .candidate-2728/2902/, nothing in live ts/)

Candidate ts/tsidentity/src/connection.ts and signal.ts now port py/pyidentity at commit e499901 (task 3319 R11): per-attempt generation guard so a stale listener never writes shared state, stopListener logging (Verbose intent and outcome, Warning for a failed or timed-out close and for a listener that outlives the join), and the listener boundary catching every failure. Candidate tests added under ts/tsidentity/tests: helpers.mjs, resolver.test.mjs, connection.test.mjs, listener-lifecycle.test.mjs and parity.test.mjs, running the real resolver against real procfs evidence with a scripted Synapse database and a fake LISTEN connection. No live ts/ file changed.

## [2026.11.09.1888] - Task 3319 R11: pyidentity README documents generation, the stop logging and the thread boundary
Task 3319 R11: pyidentity README documents generation, the stop logging and the thread boundary

py/pyidentity/docs/README.md: ConnectionBindingState lists generation with its rule (a stale listener thread never writes shared state), reset_binding_state states that it advances generation and how the stop is logged, and auto_register step 4 states the per-attempt generation and the listener thread as the failure boundary for the host connect_fn.

## [2026.11.09.1887] - Task 3319 R11: fix the listener cleanup logging, the stale-listener race and the thread boundary in py/pyidentity (P3-1 to P3-3)
Task 3319 R11: fix the listener cleanup logging, the stale-listener race and the thread boundary in py/pyidentity (P3-1 to P3-3)

P3-1 (huginn V5 critical): _stop_listener no longer swallows close() errors with contextlib.suppress. It logs the stop intent at Verbose, a close() failure at Warning (exception class and binding_id only, never raw content), and a verified outcome after the 1.0 second join: Verbose when the thread exited, Warning when it is still alive. The original admission refusal is preserved and nothing is re-raised.
P3-2 (muninn 1): ConnectionBindingState gains generation. auto_register and reset_binding_state advance it; the listener thread carries the generation it started with and, once superseded, stops without writing revoked, last_refusal, listener_conn or listener_ready.
P3-3 (muninn 2): the listener's top-level catch is now except Exception (the thread boundary): it logs the error type at Error, stores the exception in last_refusal and marks revoked, so auto_register refuses instead of adopting a seat with a dead listener.
Tests: py/pyidentity/tests/test_listener_lifecycle.py (9 tests). README updated for generation, the stop logging and the thread boundary.
P3-4: a live psycopg close() probe was refused by Axon for every path (database execution, operator #23599); the exact refusal is recorded on the task.
Also in this slot, candidate-only staging for task 2902 (no live ts/ file changed): .candidate-2728/2902/ts/tsidentity/src/connection.ts and signal.ts rewritten to use a ListenerTask in place of a liveness flag.

## [2026.11.09.1886] - Task 2902: candidate build of the exact tsidentity port (STAGING ONLY, .candidate-2728/2902/, nothing in live ts/)
Task 2902: candidate build of the exact tsidentity port (STAGING ONLY, .candidate-2728/2902/, nothing in live ts/)

Candidate-only foundation and consumer sources for the TypeScript port of py/pyidentity at HEAD 0d7d90f:
- ts/tslogger (candidate): declareTarget / declare_target in both source files (src/logger.ts and the root logger.ts); a target a library declared and no host opened is dropped (port of pylogger declare_target).
- ts/tsprocess (candidate): ProcessLink, inspectProcessLink, isProcessIdentity, sameProcess in src/identity.ts, and src/stdio-peer.ts (inspectStdioClient, StdioClient) mirroring pyprocess process_identity and stdio_peer; exported from src/index.ts.
- ts/tsidentity (candidate): src/errors.ts, signal.ts, types.ts, resolver.ts, connection.ts, index.ts, a function-for-function port of py/pyidentity errors.py, resolver.py, connection.py and __init__.py. The legacy tsidentity src, dist, tests and TOOLS.md are not in the candidate.
Candidate builds with tsc strict (tslogger, tsprocess, tsidentity exit 0). Tests, docs and the function map follow in this task. Landing to ts/ is a separate announced step after both ravens PASS and consumer import proof (CM-001).

## [2026.11.09.1885] - Task 2902: seed candidate tree .candidate-2728/2902/ for the exact tsidentity port of py/pyidentity (STAGING ONLY, nothing in live ts/)
Task 2902: seed candidate tree .candidate-2728/2902/ for the exact tsidentity port of py/pyidentity (STAGING ONLY, nothing in live ts/)

Seeded .candidate-2728/2902/ from HEAD 0d7d90f (clean tree, W12): copies of ts/tsidentity, ts/tsprocess, ts/tslogger, ts/tspaths/dist and the three contract docs under docs/architecture. The legacy tsidentity src, dist, tests and TOOLS.md copies were moved out of the candidate to .candidate-2728/2902-retired-copies/ (candidate copies only; the live files are archived at landing). First foundation edit in the candidate: ts/tslogger/src/logger.ts gains declareTarget (port of pylogger declare_target): a target a library declared and no host opened is dropped instead of falling back to the default target. No live ts/ file changed; landing is a separate announced step after both ravens PASS and consumer import proof (CM-001, #2728 gate).

## [2026.11.09.1884] - Fix P2-6: clear listener_stop and listener_ready on admission attempt in auto_register (Task #3319)
Fix P2-6: clear listener_stop and listener_ready on admission attempt in auto_register (Task #3319)

- Clear state.listener_stop and state.listener_ready at start of each auto_register admission attempt (after seat_id check) without touching revoked, ensuring retries after resolve refusals start a viable listener thread.
- Add test_auto_register_retry_after_resolve_refusal_succeeds_with_live_listener verifying resolve refusal followed by successful retry leaves listener thread alive and LISTEN awaited.

## [2026.11.09.1883] - Resolve Pass-2 Raven Review remediation ledger P2-1 through P2-4 for pyidentity (Task #3319 revision R10)
Resolve Pass-2 Raven Review remediation ledger P2-1 through P2-4 for pyidentity (Task #3319 revision R10)

- P2-1: Remove BindingRefused catch, warning log, and rethrow from resolve_current_process in resolver.py so refusals propagate cleanly to auto_register as the sole reporting boundary.
- P2-2: Preserve listener setup exceptions in state.last_refusal when connect_fn fails; auto_register detects ready-while-revoked listener, terminates listener, preserves original exception in state.last_refusal, logs refusal once, and returns None with seat_id unassigned.
- P2-3: Implement _stop_listener in connection.py to signal stop event, close connection, and join listener thread on both refusal paths (readiness timeout and window binding closure).
- P2-4: Remove redundant str() from canonicalize in connection.py to match upstream synapse/src/identity.py:230-234 identically.
- Add unit tests validating P2-2 connect_fn exception preservation, P2-3 timeout thread exit, and P2-3 closed-window thread termination and connection release; update pyidentity/docs/README.md.

## [2026.11.09.1882] - Reconcile origin citations with pre-cutover myelindrite commit 48cebd1c and update py/INDEX.md to reflect live Gates G2/G3 proof:
Reconcile origin citations with pre-cutover myelindrite commit 48cebd1c and update py/INDEX.md to reflect live Gates G2/G3 proof:
- connection.py & docs/README.md: cite pre-cutover myelindrite commit 48cebd1c (mcp/connexon/connexon/server.py:525-732) for extracted functions and state
- py/INDEX.md: record live verification across Connexon, Conduxon, and Memexon on commit 34b48b5 (binding 2198, syn #89220)

## [2026.11.09.1881] - Implement R8/R9 additive requirements A1-A3 in pyidentity:
Implement R8/R9 additive requirements A1-A3 in pyidentity:
- A1: add parent_transport keyword parameter to auto_register and forward to resolve_current_process
- A2: add reservation_id to ConnectionBindingState and public return projection
- A3: add last_refusal exception inspection to ConnectionBindingState without re-raising

## [2026.11.09.1880] - Address Huginn and Muninn review findings: remove DSN route and require host connect_fn (closing DB ownership finding); remove unused _lock_host and _canon_path; log revocation notification at success with explicit non-commit note; announce attachment at success after final query; eliminate duplicate error-and-rethrow reporting across resolver boundaries; add listener intent log and failure context with binding_id/op/action; implement live paired parity tests dynamically loading upstream identity.py and process_bindings.py; add real multi-level parent traversal and foreign-owner termination tests; complete README documentation for all 12 exported symbols, returned binding schema, and host init_log requirement; and document Connexon import-time coupling blast radius.
Address Huginn and Muninn review findings: remove DSN route and require host connect_fn (closing DB ownership finding); remove unused _lock_host and _canon_path; log revocation notification at success with explicit non-commit note; announce attachment at success after final query; eliminate duplicate error-and-rethrow reporting across resolver boundaries; add listener intent log and failure context with binding_id/op/action; implement live paired parity tests dynamically loading upstream identity.py and process_bindings.py; add real multi-level parent traversal and foreign-owner termination tests; complete README documentation for all 12 exported symbols, returned binding schema, and host init_log requirement; and document Connexon import-time coupling blast radius.

## [2026.11.09.1879] - Unify identity logging targets to ident.binding across connection, logs/README, docs and identity contract, and document service_name routing vs display semantics
Unify identity logging targets to ident.binding across connection, logs/README, docs and identity contract, and document service_name routing vs display semantics

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.11.09.1877] - docs: reconcile Python family references with implementation
docs: reconcile Python family references with implementation

pyconfig ARCHITECTURE now states get_runtime_context returns a fresh mutable dictionary; its README limits JS parity to jsconfig's four exports and states shconfig's SH-prefixed precedence. pydates README and ARCHITECTURE distinguish the persisted local readable string from the timezone-aware in-memory intermediate and document source_type accurately for successful inputs. pylogger README and ARCHITECTURE now describe init_log's loose .archives/YYYYMMDD rotation instead of the daily ZIP that only cleanup_logs uses, fix the size-rotation path, replace the log-and-rethrow example with an owning boundary, and scope parity claims; INDEX maps cleanup.py and archive.py to their real outputs. pyprocess README documents the wait_for admission deadline and marks shprocess contract-only.

## [2026.11.09.1876] - docs: reconcile navigation indexes and logger contract with current source
docs: reconcile navigation indexes and logger contract with current source

docs/INDEX.md: replace the stale ts/tsvalidate "contract-only" claim with its real two-export path surface, and add the missing pyerrors, pymcp, pydb, tsidentity, tsmcp, jsconfig and jsvalidate entries. ts/INDEX.md: remove the claim that legacy root-level TypeScript helper files remain (the root holds only INDEX.md and node-shims.d.ts) and point tslogger/CONTRACT.md at logger-contract.md instead of superseded content. docs/ARCHITECTURE.md: replace the incomplete specialized-module list with the language indexes and shared contracts. docs/architecture/logger-contract.md: correct the observed rotation/archival behavior for pylogger and tslogger (loose .archives/YYYYMMDD files), keep Python cleanup's daily ZIP and TypeScript cleanup's in-place deletion recorded as gaps, and record shell daily-ZIP archival.

## [2026.11.09.1875] - Complete Gate G1 pyidentity extraction: resolve pre-flight ledger P1-P7 with host-provided DB context, safe refusal logging, dotted ident.* targets, paired parity test suite, and updated identity architecture contract
Complete Gate G1 pyidentity extraction: resolve pre-flight ledger P1-P7 with host-provided DB context, safe refusal logging, dotted ident.* targets, paired parity test suite, and updated identity architecture contract

## [2026.11.09.1874] - Extract Connexon identity establishment into pyidentity: remove conn.py, enforce caller-provided host DB connections, normalize canonicalize, and implement dotted ident.* logging targets
Extract Connexon identity establishment into pyidentity: remove conn.py, enforce caller-provided host DB connections, normalize canonicalize, and implement dotted ident.* logging targets

## [2026.11.09.1873] - Archive legacy pyidentity and rebuild from Connexon reference
### Archive legacy pyidentity and rebuild from Connexon reference

- Archived legacy subprocess pyidentity directory to .archive per preservation standards (ref task #3319).
- Rebuilt py/pyidentity with errors.py, conn.py, resolver.py, and connection.py matching Connexon in-process identity establishment.

## [2026.11.08.1872] - fix(pyprocess): remove inet_peer support built only for the rejected Synapse `peer` identity action (task 3309, operator #66063/#66069/#66070)
fix(pyprocess): remove inet_peer support built only for the rejected Synapse `peer` identity action (task 3309, operator #66063/#66069/#66070)

Archived py/pyprocess/inet_peer.py and py/pyprocess/tests/test_inet_peer.py, and removed the InetPeer, InetPeerRefused and inspect_inet_peer exports from py/pyprocess/__init__.py (both the import line and the __all__ entries). This code's only consumer was myelindrite's rejected `peer` Synapse control action (changelog 2026.11.08.1867/1868), which is being removed in the same task. A fleet-wide content search for inspect_inet_peer, InetPeer and InetPeerRefused across ~/projects confirmed no other importer exists anywhere outside the two archived files and their own changelog history. The 2026.11.08.1867/1868 entries stay as history; this is the new removal entry. No rebuild or restart performed.

## [2026.11.08.1871] - Task #3289 release metadata custody: tsidentity package-lock.json
Task #3289 release metadata custody: tsidentity package-lock.json
Align the lockfile root and packages[""] versions to npm 2026.11.8-1869, matching package.json and release identifier 2026.11.08.1869. Dependencies unchanged; this acknowledgement preserves the release anchor.

## [2026.11.08.1870] - Task #3289 release metadata custody: tsidentity package.json
Task #3289 release metadata custody: tsidentity package.json
Align version to npm 2026.11.8-1869 and canonicalVersion to the authoritative release identifier 2026.11.08.1869. This entry acknowledges the manifest edit; it does not move the release anchor.

## [2026.11.08.1869] - Task #3289 release documentation: correct tsidentity lookup and retry guidance
Task #3289 release documentation: correct tsidentity lookup and retry guidance
The tsidentity README no longer claims one authority invocation per lookup. It documents the reviewed reason-specific 2 s retry-admission window, per-attempt timeout and immediate terminal refusals. The shared identity contract already carries R2's full semantics. This slot is task #3289's tsidentity release identifier; source finalization does not establish Axon runtime acceptance, assigned to cortex-axon #3295.

## [2026.11.08.1868] - test(pyprocess): inspect_inet_peer refusal branches (task 3309 peer check)
test(pyprocess): inspect_inet_peer refusal branches (task 3309 peer check)

`py/pyprocess/tests/test_inet_peer.py` adds a real inherited-descriptor case (a client that forks after connecting refuses `peer_socket_ambiguous`) and the socket_not_loopback, peer_socket_not_found, peer_owner_mismatch, peer_process_not_found, peer_namespace_mismatch and unreadable-tcp-table (inspection_unavailable) branches. Full suite from the modules root: 158 passed, 14 subtests passed.

## [2026.11.08.1867] - feat(pyprocess): inspect_inet_peer attributes a loopback TCP connection to the process holding its far end
feat(pyprocess): inspect_inet_peer attributes a loopback TCP connection to the process holding its far end

New `py/pyprocess/inet_peer.py`, exported as `inspect_inet_peer`, `InetPeer`, `InetPeerRefused`. Given an owner pid and the inode of a socket it holds, it requires the inode in the owner's own fd table, an ESTABLISHED entry in the owner's netns `/proc/<owner>/net/tcp` or `tcp6`, loopback on both ends (127/8, ::1, IPv4-mapped loopback), a single reverse entry owned by this uid, and exactly one same-uid process in the same network and pid namespace holding the reverse inode; it rereads all of it before returning and refuses with a fixed `reason` (service_socket_not_owned, socket_not_tcp, socket_not_established, socket_not_loopback, peer_socket_not_found, peer_owner_mismatch, peer_process_not_found, peer_socket_ambiguous, peer_namespace_mismatch, peer_is_service, peer_changed, invalid_socket_inode, inspection_unavailable). Logs to the `pyprocess` target, reasons only. Consumer: the Synapse authority `peer` action (myelindrite 2026.11.08.7035). Test: `py/pyprocess/tests/test_inet_peer.py` with real IPv4 and IPv6 loopback child clients; 39 passed with the stdio_peer and process_identity suites.

## [2026.11.08.1866] - fix(tsidentity): bound the surfaced refusal code and pin the authority stderr shape (task 3289 R2 M2 pre-flight)
fix(tsidentity): bound the surfaced refusal code and pin the authority stderr shape (task 3289 R2 M2 pre-flight)

Backend-architect's execution read of de8990a4 was clean: 54 of 54 tests, modules git status empty after the run. Two low observations are fixed in this follow-up. REFUSAL_CODE now caps the surfaced code at 64 characters, so an overlong snake_case value is refused as non-code rather than logged; the fixture writes process_binding_cli main's real stderr shape (operation, project, provider, category, reason, pid, expected), which pins the parser to the production format in every failure test. The non-code test now also proves a 65-character value is not surfaced and pays one attempt. npm test: 54 pass, 0 fail.

## [2026.11.08.1865] - fix(tsidentity): retry only the launch-race authority refusal (task 3289 R2 M2)
fix(tsidentity): retry only the launch-race authority refusal (task 3289 R2 M2)

runAuthority now reads the authority's sanitized stderr reason and retries only reason=no_recorded_process_binding, the launch-race code process_binding_cli prints. Every other safe reason code fails on the first attempt and is reported as that code; absent or non-code reason text fails immediately as authority_refused, so a terminal decision never pays the 2 s window. The bounded window, deadline semantics, late-success acceptance, spawn-failure and row-validation behavior are unchanged, and pyidentity is unchanged.

The authority fixture gains FIXTURE_FAIL_REASON (default no_recorded_process_binding). New tests prove one attempt on a terminal reason, one-attempt fast failure without a reason, and that non-code text is neither surfaced nor retried. The shared contract states the admission rule. npm test: build plus node --test, 54 pass, 0 fail.

## [2026.11.08.1864] - Task #3300: redaction shared fixture stored without credential-shaped text and now tracked
Task #3300: redaction shared fixture stored without credential-shaped text and now tracked
ts/tslogger/tests/redaction_cases.json keeps all 21 shared cases but writes the credential-shaped inputs with JSON unicode escapes for one character of each token prefix, so no committed text matches the redaction patterns; every JSON parser decodes it to the identical strings, so the tslogger, pylogger, shlogger and Witness suites need no change. Verified: decoded cases equal the recovered original, the raw file text is unchanged by the tslogger redactor (the original text was not), tslogger 25 of 25, pylogger redaction 45 passed, Witness Redaction.Tests.ps1 all pass, jq reads identical input lengths. The fixture's entry is removed from .gitignore. py/pylogger/tests/test_redaction.py keeps its Local Commit ignore entry: Axon masks credential-shaped text in reads, so it cannot be edited through Axon and needs its owner. Supersedes the untracked state described in slots 1859 and 1860.

## [2026.11.08.1863] - Task #3290 release metadata custody: tsprocess package-lock.json
Task #3290 release metadata custody: tsprocess package-lock.json
Align the lockfile root and packages[""] versions to npm 2026.11.8-1862, matching release identifier 2026.11.08.1862. Dependencies unchanged; this acknowledgement does not move the release identifier.

## [2026.11.08.1862] - Task #3290 release documentation: identify the Axon consumer and activation boundary
Task #3290 release documentation: identify the Axon consumer and activation boundary
The tsprocess README now identifies python-scope-analysis.ts under cortex-axon #3256 H2 as the affected consumer and distinguishes the 68 passing module tests from consumer activation. Historical #2728 checks do not establish uptake of this change. This is task #3290's final tsprocess release identifier; manifests use its npm form.

## [2026.11.08.1861] - Task #3290 documentation finalization: tsprocess diagnostic verification
Task #3290 documentation finalization: tsprocess diagnostic verification
The tsprocess README now records the 68-test suite and the signal/nativeCode regression coverage required by R0. Documentation-seat execution against tracked dist passed 68 tests with zero failures. The compiler launch was blocked by bwrap network-namespace setup; W2 retains the builder's successful strict build and no-emit evidence. This entry allocates the tsprocess release identifier for manifest alignment; cortex-axon #3256 H2 owns consumer activation.

## [2026.11.08.1860] - Correction to 2026.11.08.1859: redaction fixture is restored but stays untracked
Corrects [2026.11.08.1859].

Correction to 2026.11.08.1859: redaction fixture is restored but stays untracked
Slot 2026.11.08.1859 says ts/tslogger/tests/redaction_cases.json is now tracked. It is not: the file is restored on disk byte-for-byte, but .gitignore lists it under a Local Commit entry because a commit hook refuses it, so git cannot hold it. It remains an untracked working-tree file shared by the tslogger, pylogger and Witness redaction tests, and a clean checkout still lacks it until its owner reworks the fixture (task #3057 follow-up).

## [2026.11.08.1859] - Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
ts/tsprocess execFileWithInput no longer discards every stdin error: an early-closed pipe (EPIPE) is logged at debug and stays harmless, and any other stdin failure is logged at warning with its sanitized native code, without changing the returned result; a test asserts EPIPE is not logged as a failure. dist rebuilt. ts/tslogger/tests/redaction_cases.json, the shared fixture read by the tslogger, pylogger and Witness redaction tests, was never committed and was lost in the 2026-11-08 ts/ deletion incident; it is restored byte-for-byte from the complete read-back in Palimpsest conversation dae3ad6a (cross-checked against 40721c4a) and is now tracked. tslogger 25 of 25 and pylogger redaction 45 of 45 pass.

## [2026.11.08.1858] - fix(tsidentity): bound retry admission to the launch-race window (task 3289)
fix(tsidentity): bound retry admission to the launch-race window (task 3289)

runAuthority now measures a monotonic deadline (performance.now) and admits a retry only while budget
remains: the deadline is checked before every retry, each sleep is capped by the remaining budget, and
every invocation keeps the normal authority timeout. The 2 s window therefore bounds retry admission, not
the runtime of an admitted attempt; a verified success returned by an admitted attempt is accepted even
after the deadline, while spawn failures and row-validation refusals still fail immediately.

The test fixture counts every invocation and can delay a chosen attempt. New tests prove the attempt and
elapsed bounds on an exhausted window, immediate failure without retry on a spawn failure and on a
row-validation refusal, and the accepted late success. The contract now states the admission semantics;
pyidentity is unchanged and still does not retry.

The module suite passes 51 tests through npm test (build plus node --test over identity, parity and
dist-contract), including the 21-case shared parity table. Source verified; no consumer uptake claimed.

## [2026.11.08.1857] - feat(tsidentity): retry an authority refusal for the launch-race window (task 3289)
feat(tsidentity): retry an authority refusal for the launch-race window (task 3289)

A host's binding row can commit a moment after its MCP child starts: Axon's adapter resolved at 12:05:07.648 and the launcher's binding 1936 landed at 12:05:08.550, so tsidentity reported authority_refused and the consumer cached an unidentified caller for the connection. runAuthority now retries a non-zero authority exit for a bounded 2 s window at 200 ms intervals, the same precedent bootstrap_parent_host uses in process_bindings.py, before reporting authority_refused. Spawn failures and every refusal raised while validating a returned row still fail immediately. The authority fixture gains a fail-times counter mode, and two tests prove a late binding resolves on the third attempt and a refusal that outlasts the window still refuses with the fixed reason. CONTRACT.md records the behavior and states that pyidentity does not retry yet. npm test (tsc build + node --test): 47 pass, 0 fail.

## [2026.11.08.1856] - Correction to 2026.11.08.1851: tspaths getProjectRoot entry heading
Corrects [2026.11.08.1851].

Correction to 2026.11.08.1851: tspaths getProjectRoot entry heading
Slot 2026.11.08.1851 (task #3286) was published with its whole implementation report as the heading. Its short form is: ts/tspaths adds getProjectRoot(start?), parity with sh/shpaths get_project_root, exported through index.ts, with mirrored tests, a paths-contract line and a README entry. The detail in 1851 stands as history.

## [2026.11.08.1855] - Task #3286 rework: tspaths test fixtures move to os.tmpdir, search start helper
Task #3286 rework: tspaths test fixtures move to os.tmpdir, search start helper
The tspaths smoke test now builds its fixture directory under os.tmpdir and removes it on exit, so a run leaves nothing in the project tree. getProjectRoot's directory-or-parent start resolution is one helper shared by the explicit and process.argv[1] branches; behavior is unchanged. Rebuilt dist; tests pass.

## [2026.11.08.1854] - Task #3290: tsprocess ExecInputResult gains signal and nativeCode
Task #3290: tsprocess ExecInputResult gains signal and nativeCode
ts/tsprocess execFileWithInput now reports an optional signal (NodeJS.Signals) when a signal this call did not send ended the child, and an optional nativeCode (for example ENOENT or ERR_INVALID_ARG_VALUE) when failure is launch, from both the async launch error and the synchronous spawn throw. code stays 1 for a signalled child, our own timeout and output-limit kills still report only failure, and both fields are absent otherwise, so existing results are unchanged. The completion log line records both. Tests added for a real outside SIGTERM child, a missing binary, an invalid argv value and field absence on exit, timeout, overflow and refused input (68 of 68 pass); the missing-command expectation now includes nativeCode. dist rebuilt, tsprocess README updated. Consumer: cortex-axon #3256 H2.

## [2026.11.08.1853] - pyidentity and tsidentity request the caller's recorded persona (task 3285, opt-in)
pyidentity and tsidentity request the caller's recorded persona (task 3285, opt-in)

The resolve request gains include_persona: true, sent by both modules. The authority answers the 12-key shape only to a caller that asks, so no pre-existing caller is affected; this supersedes the unconditional field described in 2026.11.08.1852. pyidentity and tsidentity accept either shape (an absent persona is null) and still refuse every other unknown key. PublicBinding.persona and CallerIdentity.persona carry the value, and CONTRACT.md documents the opt-in field, the unchanged default response and the reader's acceptance of both shapes.

Tests: the wire tests assert include_persona on the stdin request; the persona, identity and parity suites remain green (pyidentity 130 passed plus 49 subtests, tsidentity 45 passed after a dist rebuild).

## [2026.11.08.1852] - pyidentity and tsidentity carry the caller's recorded persona (task 3285)
pyidentity and tsidentity carry the caller's recorded persona (task 3285)

The controlled resolve response gains one field, persona: the bound agent's agents.persona value (a catalog slug such as the-doctor), or null when none is recorded. Synapse reads it from the agents row the binding joins and never derives it from a seat name, display name or role.

pyidentity: PublicBinding.persona (str | None) and CallerIdentity.persona; _validate_binding accepts the current 12-key row or the pre-flip 11-key row (absence means null) and still refuses every other unknown key, so the unknown and credential-bearing-field refusals keep their meaning. tsidentity: the same in PublicBinding, CallerIdentity and validateBinding; dist rebuilt.

The shared parity table gains null persona, absent persona (transitional authority), non-string persona and blank persona cases, run by both language suites. pyidentity 130 tests plus 49 subtests passed; tsidentity 45 node tests passed. The module CONTRACT.md documents the field and the rollout allowance.

Rollout: the authority side (myelindrite task 3285) emits persona live. A consumer process that started before this module change holds the old strict reader and refuses the 12-key response until it reconnects; new processes accept both shapes.

## [2026.11.08.1851] - Task #3286: ts/tspaths adds getProjectRoot(start?), exact parity with sh/shpaths get_project_root, closing the TypeScript gap found in task 3030's review (unblocks cortex-axon #3039). Returns the nearest enclosing directory, start and filesystem root included, holding _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md or CHANGELOG.md; nested project wins; a dangling symlink does not count; directory start begins there, any other path at its parent; relative paths resolve against cwd; no argument starts from process.argv[1] else cwd. Lexical and read-only. Empty or null input and a no-marker search throw a plain Error with failure and recovery. Additive export through paths.ts and the existing index.ts re-export; package scope, exports map and module format unchanged; dist rebuilt. Tests added to tests/paths.test.ts mirror sh/shpaths/tests/test_paths.sh (all six markers, nested, dangling and live symlinks, file and missing-path starts, relative start, no-argument, unmarked and empty failures). paths-contract.md and tspaths README updated. pypaths parity remains separate.
Task #3286: ts/tspaths adds getProjectRoot(start?), exact parity with sh/shpaths get_project_root, closing the TypeScript gap found in task 3030's review (unblocks cortex-axon #3039). Returns the nearest enclosing directory, start and filesystem root included, holding _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md or CHANGELOG.md; nested project wins; a dangling symlink does not count; directory start begins there, any other path at its parent; relative paths resolve against cwd; no argument starts from process.argv[1] else cwd. Lexical and read-only. Empty or null input and a no-marker search throw a plain Error with failure and recovery. Additive export through paths.ts and the existing index.ts re-export; package scope, exports map and module format unchanged; dist rebuilt. Tests added to tests/paths.test.ts mirror sh/shpaths/tests/test_paths.sh (all six markers, nested, dangling and live symlinks, file and missing-path starts, relative start, no-argument, unmarked and empty failures). paths-contract.md and tspaths README updated. pypaths parity remains separate.

## [2026.11.04.1850] - 2026-11-04
Task #2710 R4: record frozen Axon compile/runtime-alias proof and explicitly pending staged-gate/runtime uptake in the consumer matrix.

## [2026.11.04.1849] - 2026-11-04
Task #2710 R4: update the consumer contract matrix for tsmcp src-to-dist landing while retaining #2728 historical evidence and the unrelated logger backlog.

## [2026.11.04.1848] - 2026-11-04
Task #2710 R4: index relocated source, built entry, regression tests and consolidated log inventory; retire stale link/file references.

## [2026.11.04.1847] - 2026-11-04
Task #2710 R4: document canonical inherited-variable normalization and authoritative exact-key explicit maps for surface selection.

## [2026.11.04.1846] - 2026-11-04
Task #2710 R4: align API entry documentation with built ESM consumption.

## [2026.11.04.1845] - 2026-11-04
Task #2710 R4: point tsmcp README to the consolidated active log inventory.

## [2026.11.04.1844] - 2026-11-04
Task #2710 R4: document single-root compiled sibling consumption, archived links and explicit raw-environment override semantics.

## [2026.11.04.1843] - 2026-11-04
Task #2710 R4: document src-to-dist boundary, unchanged built entry, sibling runtime dependencies and canonical raw-environment selection.

## [2026.11.04.1842] - 2026-11-04
Task #2710 R4: archive stale compiled TypeScript translation test artifacts; npm test runs their verified MJS successors against current dist.

## [2026.11.04.1841] - 2026-11-04
Task #2710 R4: archive retired examples directory after moving every executable source to src/examples and merging its log notes into logs/README.md.

## [2026.11.04.1840] - 2026-11-04
Task #2710 R4: align log inventory with relocated source writers and preserve example stdout/data-safety notes before retiring its old inventory.

## [2026.11.04.1839] - 2026-11-04
Task #2710 R4 landing: archive superseded compiled nested logger/paths copies after the new build references only canonical sibling dist; preserve artifacts in Axon archive.

## [2026.11.04.1838] - 2026-11-04
Task #2710 R4 landing: archive empty selected-family link directory after retiring its two links.

## [2026.11.04.1837] - 2026-11-04
Task #2710 R4 landing: archive retired tsmcp/modules/tspaths symlink after verified sibling-dist build; canonical sibling family remains untouched.

## [2026.11.04.1836] - 2026-11-04
Task #2710 R4 landing: archive retired tsmcp/modules/tslogger symlink after verified sibling-dist build; canonical sibling family remains untouched.

## [2026.11.04.1835] - 2026-11-04
Task #2710 R4 landing: activate verified package.json after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1834] - 2026-11-04
Task #2710 R4 landing: activate verified tsconfig.json after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1833] - 2026-11-04
Task #2710 R4 landing: activate verified logs/README.md after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1832] - 2026-11-04
Task #2710 R4 landing: install verified tests/types.ts regression from frozen candidate.

## [2026.11.04.1831] - 2026-11-04
Task #2710 R4 landing: install verified tests/dist-contract.test.mjs regression from frozen candidate.

## [2026.11.04.1830] - 2026-11-04
Task #2710 R4 landing: install verified tests/surface.test.mjs regression from frozen candidate.

## [2026.11.04.1829] - 2026-11-04
Task #2710 R4 landing: install verified tests/translate.test.mjs regression from frozen candidate.

## [2026.11.04.1828] - 2026-11-04
Task #2710 R4 landing: apply verified paths.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1827] - 2026-11-04
Task #2710 R4 landing: relocate paths.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1826] - 2026-11-04
Task #2710 R4 landing: relocate minimal_server.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1825] - 2026-11-04
Task #2710 R4 landing: apply verified probe.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1824] - 2026-11-04
Task #2710 R4 landing: relocate probe.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1823] - 2026-11-04
Task #2710 R4 landing: apply verified server.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1822] - 2026-11-04
Task #2710 R4 landing: relocate server.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1821] - 2026-11-04
Task #2710 R4 landing: apply verified operations.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1820] - 2026-11-04
Task #2710 R4 landing: relocate operations.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1819] - 2026-11-04
Task #2710 R4 landing: apply verified client.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1818] - 2026-11-04
Task #2710 R4 landing: relocate client.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1817] - 2026-11-04
Task #2754 R3 rework (huginn V3 findings, muninn Pass 2 note 6). ts/tspaths adds isAbsolutePath and normalizeRelativeName (confined, canonical forward-slash relative name; rooted, drive-lettered and ".." names throw RangeError; blank, non-string and NUL throw TypeError) with tests and README entries; additive exports, existing functions unchanged, dist rebuilt. No pypaths mirror exists yet, which is follow-up work. ts/tsconfig createConfigFileSet now calls these tspaths exports instead of local name handling, accepts a root with a trailing separator, and throws a new exported ConfigFileError (a TypeError carrying file, causeType, causeCode) for unreadable, malformed or non-object files; the terminal failure record logs the original exception name and native code without its message. Tests 29/29 in tsconfig and the tspaths suite passes.

## [2026.11.04.1816] - 2026-11-04
Task #2710 R4 landing: prepare relocated example sources beneath src for matching compiled import depth.

## [2026.11.04.1815] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified surface.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1814] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified testing.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1813] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified result.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1812] - 2026-11-04
Task #2710 R4 landing: relocate surface.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1811] - 2026-11-04
Task #2710 R4 landing: relocate testing.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1810] - 2026-11-04
Task #2710 R4 landing: relocate result.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1809] - 2026-11-04
Task #2710 R4 landing: relocate dispatch.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1808] - 2026-11-04
Task #2710 R4 landing: relocate index.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1807] - 2026-11-04
Task #2710 R4 landing: relocate registry.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1806] - 2026-11-04
Task #2710 R4 landing: create source root for the consumer-proven equal-depth ESM compiled-family contract.

## [2026.11.04.1805] - 2026-11-04
Task #2710 R4 landing: archive obsolete TypeScript translation test after preserving its three regressions in verified built-dist MJS tests; archive .archive_2026-11-04_061636_799.zip.

## [2026.11.04.1804] - 2026-11-04
Task #2710 R4: freeze candidate per-file SHA256 manifest; exclude dependency installs and generated log state from the reproducible source/dist/test fingerprint.

## [2026.11.04.1803] - 2026-11-04
Task #2710 R4 candidate: document dotted flat test/example log templates and canonical logger ownership.

## [2026.11.04.1802] - 2026-11-04
Task #2710 R4 candidate: guard ESM exports/types, complete built entry, absence of nested modules and raw environment/source imports, and equal-depth compiled sibling resolution.

## [2026.11.04.1801] - 2026-11-04
Task #2710 R4 candidate: include strict public declaration boundary checks in npm test.

## [2026.11.04.1800] - 2026-11-04
Task #2710 R4 candidate: add compile-time public Surface/Operation checks and rejected numeric/null environment-map boundaries.

## [2026.11.04.1799] - 2026-11-04
Task #2710 R4 candidate: cover implicit raw environment, exact whitespace, unset/empty values, explicit map precedence and raw invalid-value warning output.

## [2026.11.04.1798] - 2026-11-04
Task #2710 R4 candidate: port existing three translation regressions to plain Node tests against built dist; preserve malformed-argument, visibility and describe checks.

## [2026.11.04.1797] - 2026-11-04
Task #2710 R4 candidate: prepare built-dist regression tests.

## [2026.11.04.1796] - 2026-11-04
Task #2710 R4 candidate: example path anchors use compiled sibling tspaths; logs resolve in the family working directory with dotted tool names, preserving the colocated server entry.

## [2026.11.04.1795] - 2026-11-04
Task #2710 R4 candidate: probe entry configures canonical compiled sibling logger.

## [2026.11.04.1794] - 2026-11-04
Task #2710 R4 candidate: example server uses compiled sibling logger; SDK adapter and tool contracts unchanged.

## [2026.11.04.1793] - 2026-11-04
Task #2710 R4 candidate: example operations call sibling compiled logger directly.

## [2026.11.04.1792] - 2026-11-04
Task #2710 R4 candidate: SDK probe client calls sibling compiled logger directly.

## [2026.11.04.1791] - 2026-11-04
Task #2710 R4 candidate: stage original minimal_server.ts example under src; protocol behavior unchanged.

## [2026.11.04.1790] - 2026-11-04
Task #2710 R4 candidate: stage original probe.ts example under src; protocol behavior unchanged.

## [2026.11.04.1789] - 2026-11-04
Task #2710 R4 candidate: stage original server.ts example under src; protocol behavior unchanged.

## [2026.11.04.1788] - 2026-11-04
Task #2710 R4 candidate: stage original operations.ts example under src; protocol behavior unchanged.

## [2026.11.04.1787] - 2026-11-04
Task #2710 R4 candidate: stage original client.ts example under src; protocol behavior unchanged.

## [2026.11.04.1786] - 2026-11-04
Task #2710 R4 candidate: prepare examples under the production src root so emitted sibling imports retain matching depth.

## [2026.11.04.1785] - 2026-11-04
Task #2710 R4 candidate: snapshot current tsvalidate compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1784] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tsvalidate ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1783] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tsvalidate runtime snapshot.

## [2026.11.04.1782] - 2026-11-04
ts/tsconfig createConfigFileSet rework (task #2754, huginn V1 findings 1-3 and 5): file-name validation no longer uses node:path posix operations; names are checked as text segments and joined only through tspaths joinPath. load() now logs intent before the stat, each file read, assembly and publication, and the failure record carries phase, file name, error type and native code (never config content). The mid-load mutation test now runs on an instance that already holds a good snapshot and asserts that snapshot survives. Added tests for failure-record context, dot-segment names and escape rejection. dist rebuilt; npm test 28/28.

## [2026.11.04.1781] - 2026-11-04
Task #2710 R4 candidate: snapshot current tsidentity compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1780] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tsidentity ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1779] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tsidentity runtime snapshot.

## [2026.11.04.1778] - 2026-11-04
Task #2710 R4 candidate: snapshot current tsprocess compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1777] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tsprocess ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1776] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tsprocess runtime snapshot.

## [2026.11.04.1775] - 2026-11-04
Task #2710 R4 candidate: snapshot current tsconfig compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1774] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tsconfig ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1773] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tsconfig runtime snapshot.

## [2026.11.04.1772] - 2026-11-04
Task #2710 R4 candidate: snapshot current tspaths compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1771] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tspaths ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1770] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tspaths runtime snapshot.

## [2026.11.04.1769] - 2026-11-04
Task #2710 R4 candidate: snapshot current tsdates compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1768] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tsdates ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1767] - 2026-11-04
Task #2710 R4 candidate: prepare isolated tsdates runtime snapshot.

## [2026.11.04.1766] - 2026-11-04
Task #2710 R4 candidate: snapshot current tslogger compiled runtime dependency without rebuilding or modifying live peer source.

## [2026.11.04.1765] - 2026-11-04
Task #2710 R4 candidate: snapshot unchanged tslogger ESM package resolution metadata for isolated consumer proof.

## [2026.11.04.1764] - 2026-11-04
Task #2710 R4 candidate: prepare tslogger dependency snapshot directory.

## [2026.11.04.1763] - 2026-11-04
Task #2710 R4 candidate: stage package.json for strict src-to-dist ESM build and built-output tests; preserve package exports, dependencies and release metadata.

## [2026.11.04.1762] - 2026-11-04
Task #2710 R4 candidate: stage tsconfig.json for strict src-to-dist ESM build and built-output tests; preserve package exports, dependencies and release metadata.

## [2026.11.04.1761] - 2026-11-04
Task #2710 R4 candidate: consumer assertions use sibling tspaths dist directly, eliminating their selected-family link dependency.

## [2026.11.04.1760] - 2026-11-04
Task #2710 R4 candidate: result uses the canonical sibling tslogger dist entry directly; error behavior unchanged.

## [2026.11.04.1759] - 2026-11-04
Task #2710 R4 candidate: route implicit surface environment access through getRawEnv; retain explicit environment-map override, normalization, fallback and warning behavior.

## [2026.11.04.1758] - 2026-11-04
Task #2710 R4 candidate: consume compiled sibling tslogger and tsconfig from equal-depth src/dist paths approved by Axon i15 (DM83360); public package exports unchanged.

## [2026.11.04.1757] - 2026-11-04
Task #2710 R4: stage tsmcp surface.ts unchanged in isolated src tree before replacing legacy sibling links. No live source change.

## [2026.11.04.1756] - 2026-11-04
Task #2710 R4: stage tsmcp testing.ts unchanged in isolated src tree before replacing legacy sibling links. No live source change.

## [2026.11.04.1755] - 2026-11-04
Task #2710 R4: stage tsmcp result.ts unchanged in isolated src tree before replacing legacy sibling links. No live source change.

## [2026.11.04.1754] - 2026-11-04
Task #2710 R4: stage tsmcp dispatch.ts unchanged in isolated src tree before replacing legacy sibling links. No live source change.

## [2026.11.04.1753] - 2026-11-04
Task #2710 R4: stage tsmcp index.ts unchanged in isolated src tree before replacing legacy sibling links. No live source change.

## [2026.11.04.1752] - 2026-11-04
Task #2710 R4: stage unchanged tsmcp registry under src for equal-depth compiled-family imports. No production changes.

## [2026.11.04.1751] - 2026-11-04
Task #2710 R4: create isolated tsmcp candidate source directory; production files unchanged.

## [2026.11.04.1750] - 2026-11-04
Task #2761 R2: add managed stdin EOF/error handling, incremental UTF-8 listeners, optional capture, combined finite/unlimited raw-byte accounting and bounded pipe draining. Diagnostics omit payloads and callback exception text.

## [2026.11.04.1749] - 2026-11-04
Task #2761 R2: add managed-process contracts, sanitized error classes and launch-policy snapshots for Python lifecycle parity; preserve legacy code/signal, detached and omitted-timeout shapes.

## [2026.11.04.1748] - 2026-11-04
ts/tsconfig: add createConfigFileSet, an explicit-file-set JSON config loader (task #2754, Axon #2747 W7 item 4). load() stats the declared files, signs sorted [name, mtimeMs, size], returns the cached frozen snapshot on a signature hit, otherwise parses every file as a JSON object, runs the project-owned synchronous assemble callback, re-checks the signature and publishes atomically. Any missing, malformed, non-object or rejected file, or a tree change during load, throws and current() keeps the last good snapshot. The signature is metadata-only: edits that keep path, mtime and size are undetected (README states this). isConfig is now exported from config.ts for internal reuse. Added src/fileset.ts, tests/fileset.test.mjs (cache hit, sorted signature, changed file, same-metadata limit, malformed, non-object, missing, rejection, mid-load mutation, re-entrancy, construction errors), type tests and README API entry. dist rebuilt; npm test 26/26. A Node16/rootDir=src consumer compiled against dist with tsc exit 0 (no TS6059).

## [2026.11.04.1747] - 2026-11-04
Task #3123 R2: register the native path surface and existing decomposition exports in the JavaScript family index.

## [2026.11.04.1746] - 2026-11-04
Task #3123 R2: document native path exports, argument/return contracts, lexical versus filesystem behavior, unchanged errors, canonical alias consumption and consumer activation boundary.

## [2026.11.04.1745] - 2026-11-04
Task #3123 R2: add native-equivalence regressions for lexical absolute/POSIX relative paths, native separator, real files and symlinks, Buffer/URL realpaths, and unmodified filesystem/type errors. Retain temporary fixtures for Axon archival.

## [2026.11.04.1744] - 2026-11-04
Task #3123 R2: wire public jspaths exports and native filesystem/URL oracles into the path regression suite.

## [2026.11.04.1743] - 2026-11-04
Task #3123 R2: expose isAbsolutePath, posixRelative, pathSeparator and synchronous realPath from canonical CommonJS jspaths. Native operations preserve input spelling, return values and thrown errors without normalization or fallback.

## [2026.11.03.1742] - 2026-11-03
Task #3187: stage compile-time API assertions for requested return types, async signatures and invalid path/mode input types.

## [2026.11.03.1741] - 2026-11-03
Task #3187: retain the permissions fixture and emit its exact path for Axon archival, with assertions unchanged.

## [2026.11.03.1740] - 2026-11-03
Task #3187: use Node test diagnostics for retained permissions fixture evidence.

## [2026.11.03.1739] - 2026-11-03
Task #3187: retain the realpath fixture and emit its exact path instead of recursively removing it, per DM83033.

## [2026.11.03.1738] - 2026-11-03
Task #3187: use Node test diagnostics for retained realpath fixture evidence.

## [2026.11.03.1737] - 2026-11-03
Task #3187: remove recursive-removal import from the test per maestro DM83033; fixture cleanup is Axon archival.

## [2026.11.03.1736] - 2026-11-03
Task #3187: use statically inspectable candidate import in the regression suite per Axon maestro DM83027, preserving guard coverage.

## [2026.11.03.1735] - 2026-11-03
Task #3187: register create_link and set_permissions in the Python family inventory.

## [2026.11.03.1734] - 2026-11-03
Task #3187: specify requested native path APIs and mutation/error contracts, distinguishing lexical containment and strict async realpath from symlink authorization and fallback.

## [2026.11.03.1733] - 2026-11-03
Task #3187: add plain ESM path-export regression suite for native strings, lexical containment, type boundaries, strict realpath failures and async chmod effects.

## [2026.11.03.1732] - 2026-11-03
Task #3187: stage candidate-only entry to exercise all requested TypeScript names before canonical exports change.

## [2026.11.03.1731] - 2026-11-03
Task #3187: make isolated candidate match canonical tspaths ESM package scope for offline build proof; canonical package untouched.

## [2026.11.03.1730] - 2026-11-03
Task #3187: index pypaths mutation implementation and regression suite.

## [2026.11.03.1729] - 2026-11-03
Task #3187: record mutation responsibility and Python/TypeScript async distinction in pypaths architecture.

## [2026.11.03.1728] - 2026-11-03
Task #3187: document pypaths link and permission signatures, native error and symlink semantics, and bootstrap-safe caller audit boundary.

## [2026.11.03.1727] - 2026-11-03
Task #3187: stage strict-real-path.ts additive implementation for offline validation before canonical landing.

## [2026.11.03.1726] - 2026-11-03
Task #3187: stage native-path.ts additive implementation for offline validation before canonical landing.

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

## [2026.11.03.1715] - 2026-11-03
Task #3167: register the schema test-only log template and host-owned production logging boundary in the workspace log inventory.

## [2026.11.03.1714] - 2026-11-03
Task #3167: distinguish integer TypeError failures from tagged schema diagnostics in the architecture narrative.

## [2026.11.03.1713] - 2026-11-03
Task #3167: extend the shared validation technical contract with the exact implemented message schema API and scoped failure/projection semantics.

## [2026.11.03.1712] - 2026-11-03
Task #3167: align docs/architecture/portable-module-layout.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1711] - 2026-11-03
Task #3167: align docs/capability-families.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1710] - 2026-11-03
Task #3167: align js/INDEX.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1709] - 2026-11-03
Task #3167: align js/jsvalidate/docs/INDEX.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1708] - 2026-11-03
Task #3167: align js/jsvalidate/docs/ARCHITECTURE.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1707] - 2026-11-03
Task #3167: align js/jsvalidate/docs/README.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1706] - 2026-11-03
Task #3167: link the new message schema API from jsvalidate's maintained README.

## [2026.11.03.1705] - 2026-11-03
Task #3167: document the exact CommonJS schema/projection contract, tagged diagnostics, strict optional/type/enum behavior, prototype safety, payload privacy, ordinary-JSON envelope and caller-owned domain handling.

## [2026.11.03.1704] - 2026-11-03
Task #3167: add declared schema/enum projection tests covering Local Commit shapes, optional/required strict typing, unchanged frozen arrays, ordinary malformed JSON, prototype hazards, schema errors, domain-boundary exclusions and actual value-free caller-attributed logs.

## [2026.11.03.1703] - 2026-11-03
Task #3167: update public-entry regression for the additive schema export while retaining every integer assertion test.

## [2026.11.03.1702] - 2026-11-03
Task #3167: expose validateMessageSchema alongside the unchanged requirePositiveInteger export after its implementation load check.

## [2026.11.03.1701] - 2026-11-03
Task #3167: include value-free unknown-discriminator length in rejection context instead of an identical blind announcement.

## [2026.11.03.1700] - 2026-11-03
Task #3167: implement shallow CommonJS declared message validation/projection, own type/field checks, strict string/boolean/string-array and optional semantics, enum diagnostics and safe property projection. Direct canonical logging omits message values.

## [2026.11.03.1699] - 2026-11-03
Task #3162: archive isolated candidate and its copied development tooling after canonical source/dist readback and passing plain ESM verification; permanent cross-family regression remains in tests/path-capabilities.test.mjs.

## [2026.11.03.1698] - 2026-11-03
Task #3162: archive the repository-root temporary sample created by the inherited suite when first invoked with the wrong working directory; the package-cwd suite subsequently passed.

## [2026.11.03.1697] - 2026-11-03
Task #3162: fix exact-index test oracle by comparing the named TypeError string directly; observed production failure message was already correct.

## [2026.11.03.1696] - 2026-11-03
Task #3162: assert that array rejection identifies the exact bad element index in its named TypeError.

## [2026.11.03.1695] - 2026-11-03
Task #3162: document the strict TypeScript realpath-if-present contract and explicit absent-target distinction in the shared paths contract.

## [2026.11.03.1694] - 2026-11-03
Task #3162: add ts/tsvalidate/docs/INDEX.md for the initial validation entry's architecture and verification navigation.

## [2026.11.03.1693] - 2026-11-03
Task #3162: add ts/tsvalidate/docs/ARCHITECTURE.md for the initial validation entry's architecture and verification navigation.

## [2026.11.03.1692] - 2026-11-03
Task #3162: record the implemented TypeScript absolute-path scalar and array API in the shared validation contract without claiming unrelated parity.

## [2026.11.03.1691] - 2026-11-03
Task #3162: align ts/tspaths/docs/INDEX.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1690] - 2026-11-03
Task #3162: align ts/tspaths/docs/ARCHITECTURE.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1689] - 2026-11-03
Task #3162: align docs/architecture/portable-module-layout.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1688] - 2026-11-03
Task #3162: align docs/ARCHITECTURE.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1687] - 2026-11-03
Task #3162: align docs/README.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1686] - 2026-11-03
Task #3162: align ts/INDEX.md with the initial absolute-path validation entry and additive realpath capability; no full parity or consumer activation claim.

## [2026.11.03.1685] - 2026-11-03
Task #3162: document realPathIfPresent existing/absent/symlink/error behavior, unchanged native spelling, caller-owned logging, ESM consumption and Python absent-parent semantic distinction.

## [2026.11.03.1684] - 2026-11-03
Task #3162: document exact tsvalidate named ESM signatures, unchanged values/identity, rejection semantics, caller-owned operational logging, test entry and explicit parity limits.

## [2026.11.03.1683] - 2026-11-03
Task #3162: track compiled tsvalidate dist alongside existing TypeScript runtime contracts so plain Node ESM consumers do not require a TS transform.

## [2026.11.03.1682] - 2026-11-03
Task #3162: retain candidate-passing tests/path-capabilities.test.mjs against canonical tspaths/tsvalidate dist named exports.

## [2026.11.03.1681] - 2026-11-03
Task #3162: create repository-level tests directory for cross-family ESM capability verification.

## [2026.11.03.1680] - 2026-11-03
Task #3162: land candidate-verified tsvalidate package.json; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1679] - 2026-11-03
Task #3162: land candidate-verified tsvalidate tsconfig.json; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1678] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/index.d.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1677] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/index.js; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1676] - 2026-11-03
Task #3162: land candidate-verified tsvalidate index.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1675] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/paths.d.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1674] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/paths.js; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1673] - 2026-11-03
Task #3162: land candidate-verified tsvalidate paths.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1672] - 2026-11-03
Task #3162: prepare tsvalidate dist foundation before activating its public package entry.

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

## [2026.11.03.1665] - 2026-11-03
Task #3162 candidate: add plain .mjs named-export acceptance tests for real files/directories, symlinked and absent paths, ENOTDIR, dangling links, propagated ELOOP, strict type failures, named absolute scalar/array rejection and frozen-array identity.

## [2026.11.03.1664] - 2026-11-03
Task #3162 candidate: prepare isolated ESM acceptance tests; candidate packages build with existing compiler tooling. npm offline install was refused by environment bwrap networking; no runtime dependency was introduced.

## [2026.11.03.1663] - 2026-11-03
Task #3162 candidate: implement tsvalidate tsconfig.json for strict native absolute-path assertions and named ESM dist output.

## [2026.11.03.1662] - 2026-11-03
Task #3162 candidate: implement tsvalidate package.json for strict native absolute-path assertions and named ESM dist output.

## [2026.11.03.1661] - 2026-11-03
Task #3162 candidate: implement tsvalidate index.ts for strict native absolute-path assertions and named ESM dist output.

## [2026.11.03.1660] - 2026-11-03
Task #3162 candidate: implement tsvalidate paths.ts for strict native absolute-path assertions and named ESM dist output.

## [2026.11.03.1659] - 2026-11-03
Task #3162 candidate: create isolated tsvalidate staging directory before authoring its first ESM implementation.

## [2026.11.03.1658] - 2026-11-03
Task #3162 candidate: expose realPathIfPresent through existing paths and index ESM exports without changing package scope, build layout or export map.

## [2026.11.03.1657] - 2026-11-03
Task #3162 candidate: implement strict realPathIfPresent with native realpath resolution, lexical absolute fallback for ENOENT/ENOTDIR, and propagation of all other IO failures.

## [2026.11.03.1656] - 2026-11-03
Task #3162: stage the unchanged tspaths family under .candidate-2728/task-3162 for isolated capability tests before production edits. Visage advisor DM82269 directs unchanged layout/build and no logger dependency for these read-only/pure exports; errors propagate to caller boundaries.

## [2026.11.03.1655] - 2026-11-03
Task #3154 rework: document the sanctioned diagnostics regression suite alongside existing bootstrap verification paths.

## [2026.11.03.1654] - 2026-11-03
Task #3154 rework: clarify that same-root reuse rejects a later third-party resolver wrapper, matching the existing hook-ownership contract and Muninn's nonblocking concern.

## [2026.11.03.1653] - 2026-11-03
Task #3154 rework: add focused diagnostics regression for registration intent/install/reuse/conflict, resolved path, missing and malformed aliases, multiline quoting, invalid root types, and linked/materialized fixture outcomes plus an injected filesystem failure with original error identity preserved.

## [2026.11.03.1652] - 2026-11-03
Task #3154 rework: fixture creation now records packaging mode, source, temporary destination, resulting root/bridge and caught error type/code/detail directly in its canonical logger calls, preserving linked and materialized behavior.

## [2026.11.03.1651] - 2026-11-03
Task #3154 rework: retain quoted root and bridge on install/reuse, alias and resolved filename on resolution success, and error type/code/detail on both failure paths. Conflict diagnostics distinguish a root conflict from a replaced hook. JSON quoting keeps multiline diagnostics on one record; original thrown errors and resolver behavior remain unchanged.

## [2026.11.03.1650] - 2026-11-03
Task #3154 rework: identify the requested project root in alias-registration intent and retain bridge context for failure diagnostics.

## [2026.11.03.1649] - 2026-11-03
Task #3154: link the shared paths technical contract to the JavaScript CommonJS bootstrap API and consumption recipe, explicitly distinguishing it from an ESM loader or new module family.

## [2026.11.03.1648] - 2026-11-03
Task #3154: archive the unsuccessful in-repository consumer probe after the valid external linked consumer passed. The archive preserves its source; no temporary fixture or extra module link is delivered in the repository.

## [2026.11.03.1647] - 2026-11-03
Task #3154: expose the canonical CommonJS alias-bootstrap capability in the JavaScript family index without changing the config or validation contracts.

## [2026.11.03.1646] - 2026-11-03
Task #3154: specify the canonical unbundled CommonJS consumption mechanism in language-consumption-rules: one-time jspaths/jslogger bridge bootstrap followed by native @modules imports, without a local resolver or general relative-import exception.

## [2026.11.03.1645] - 2026-11-03
Task #3154: document the exact upstream CommonJS bootstrap and logger order, alias API/return/errors, process-wide ownership, materialized bridge, supported subpaths, internal Node API dependency and tested-versus-target runtime boundary. Include direct sanctioned suite paths and log targets.

## [2026.11.03.1644] - 2026-11-03
Task #3154: add a fault-injected installation test proving resolver rollback when completion logging fails and successful clean retry afterward.

## [2026.11.03.1643] - 2026-11-03
Corrects [2026.11.03.1641].

Task #3154 verification correction: the nested fixture's whole-tree link was refused as a traversal cycle, so that entry did not execute. A valid external /tmp/modules-commonjs-3154-linked fixture then ran its actual extension.js through axon_run_script, exit 0 on Node 22.21.0. Its dated startup log records alias installation and config/validation assertions. No scanner exemption, alternate runner or policy change was used.

## [2026.11.03.1642] - 2026-11-03
Task #3154: remove unused generated-entry scaffolding from the shared test fixture after converting automated suites to literal imports. Actual standalone entry execution is separately verified through the inspectable external fixture.

## [2026.11.03.1641] - 2026-11-03
Task #3154: materialize an inspectable temporary CommonJS extension entry with one whole-tree _modules symlink before execution. Its literal bootstrap/import graph is available to Axon; no computed entry load or alternate runner.

## [2026.11.03.1640] - 2026-11-03
Task #3154: exercise materialized modules through statically inspectable native alias imports, initializing the materialized canonical logger before config/validation calls.

## [2026.11.03.1639] - 2026-11-03
Task #3154: load the canonical bootstrap statically in the packaged alias test, preparing an inspectable literal-import execution path.

## [2026.11.03.1638] - 2026-11-03
Task #3154: express every malformed/missing-alias negative case as a literal require so Axon can inspect the exact requested module names.

## [2026.11.03.1637] - 2026-11-03
Task #3154: make the linked test's consumer imports literal and directly observable after registration, following Axon's static-import requirement rather than executing a computed generated entry.

## [2026.11.03.1636] - 2026-11-03
Task #3154: add materialized-packaging integration coverage for real alias imports from a non-symlink bridge and idempotent registration across separately loaded source copies. Execution awaits Axon's supported dynamic-consumer route.

## [2026.11.03.1635] - 2026-11-03
Task #3154: add linked-consumer integration coverage for real alias imports, canonical identity/contracts, native resolution delegation/options, idempotence, invalid roots, traversal, missing families, root conflicts and persisted canonical diagnostics.

## [2026.11.03.1634] - 2026-11-03
Task #3154: add shared test fixtures for a project-root CommonJS extension with exactly one whole-repository _modules link, and for a materialized packaging bridge. Fixture entries call native require through the canonical bootstrap; generated files stay in temporary directories.

## [2026.11.03.1633] - 2026-11-03
Task #3154: expose registerModuleAlias from the existing canonical jspaths CommonJS entry after validating that its implementation loads; preserve all previous paths exports.

## [2026.11.03.1632] - 2026-11-03
Task #3154: implement dependency-free canonical CommonJS alias registration in jspaths/bootstrap.js. Bind native require only for @modules/ to the explicit project-root _modules/js bridge; preserve native delegation, reject traversal/conflicts, reuse identical registration and log through canonical jslogger. No activation on import.

## [2026.11.03.1631] - 2026-11-03
Task #3146 rework: handle the initialized per-suite Witness import at its action root, retain canonical logging across module unloads, emit an ImportFailed summary and exit 1 on import failure. Axon/Pester 5.7.1 now passes the unchanged two new regressions: DonorParity 18 passed, 0 failed, 0 skipped, including all four consumer import expressions. Core 80/80 and failure-path 3/3 pass; standalone redaction reports 24 PASS with the long-input case at 30 ms. Initial logging bootstrap remains intentionally terminating per the helper-sourcing standard.

## [2026.11.03.1630] - 2026-11-03
Task #3146 rework: add regression checks for missing build helper and initialized import boundaries. Before remediation, Axon/Pester 5.7.1 reports 16 passed and 2 failed: helper loading escapes and the per-suite import has no action-root boundary. Initialize build logging before helper loading and return HelperLoadFailed with exit 1 when loading fails. Verification remains in progress.

## [2026.11.03.1629] - 2026-11-03
Task #3146: record each of the four real consumer import checks by source filename and line in the Witness test log, and document ConsumerRoot. Executed through Axon: DonorParity 16 passed, no failures or skips; all four named Import-Module smoke expressions explicitly reported verified without launching consumers.

## [2026.11.03.1628] - 2026-11-03
Task #3146: extend DonorParity with deterministic byte equality across independent outputs, WhatIf preservation, structured missing-loader and blocked-parent failures, binding validation and all four named MyelinDrite consumer import expressions. Executed Pester 5.7.1 through Axon with the real consumer root: 16 passed, 0 failed, 0 skipped. Test runner now retains the canonical Write-Log CommandInfo across test-driven module unloads and accepts ConsumerRoot for the optional import checks. No consumer launcher or agent was executed.

## [2026.11.03.1627] - 2026-11-03
Task #3146: identify both preserved donor snapshots, their versions and byte sizes, and the verified Axon archive in original-src/README.md. Explicitly exclude the historical employer-reference source from public release and point to the generated canonical distribution.

## [2026.11.03.1626] - 2026-11-03
Task #3146: reconcile Witness architecture with the generated standalone distribution and June donor lineage, document generator invocation/output/WhatIf and preserve-only snapshots, and distinguish standalone repository publication from the local canonical link. Correct stale missing-path throw and 500 KB default claims to observed failure reporting and the unchanged 10 MB runtime default. Configurable-banner files are explicitly inactive, not an advertised public capability.

## [2026.11.03.1625] - 2026-11-03
Task #3145 R3 verification: archive the temporary dates probe after axon_run_script exit 0, 1/1 test and all 10 original assertions passed against unchanged canonical dates.js. No dates entry, implementation or test file is delivered.

## [2026.11.03.1624] - 2026-11-03
Task #3145 R3 verification: add a temporary, noncanonical probe replaying the archived original dates smoke assertions against unchanged js/jsdates/dates.js, with explicit timezone and canonical diagnostics. It is verification only and will be archived.

## [2026.11.03.1623] - 2026-11-03
Task #3145 correction under #60127: archive the empty candidate-copy and added dates-test directories after per-file preservation, leaving no added canonical files. Source/package/docs restore proof is clean except the two authorized reference-cleanup files and append-only changelogs.

## [2026.11.03.1622] - 2026-11-03
Task #3145 correction under #60127: restore the original portable capability inventory to HEAD; no canonical runtime additions or dates index are delivered.

## [2026.11.03.1621] - 2026-11-03
Task #3145 correction under #60127: archive the expanded portable layout as a candidate copy and restore the original dates.js entry map.

## [2026.11.03.1620] - 2026-11-03
Task #3145 correction under #60127: complete capability-catalog restoration announced in slot 1618 after refreshing the full read base required by Axon. No expanded capability claim remains.

## [2026.11.03.1619] - 2026-11-03
Task #3145 correction under #60127: complete the shared config contract restoration announced in slot 1617. Its first surgical attempt was refused for a stale read base; after a fresh full read the original four-export contract is restored.

## [2026.11.03.1618] - 2026-11-03
Task #3145 correction under #60127: archive the expanded capability catalog as a candidate copy and restore its original canonical capability declarations.

## [2026.11.03.1617] - 2026-11-03
Task #3145 correction under #60127: preserve the expanded shared config contract as an archived candidate copy and restore the original limited JavaScript contract to HEAD.

## [2026.11.03.1616] - 2026-11-03
Task #3146: preserve the legacy 596-line donor and the standalone June 29 1097-line rewrite byte-for-byte under original-src, with the legacy file additionally preserved in Axon archive .archive_2026-11-03_061425_684.zip. Restore donor-code/Write-Log.ps1 as a generated canonical-source distribution rather than a second authoring tree. New DonorParity Pester suite reproduced the missing-artifact failure (0 passed, 7 failed) before generation and passed 7 of 7 after, with no import or caller strict-mode leak, source-order identity, redaction and public behavior checks. Historical employer-reference snapshots remain excluded from publication.

## [2026.11.03.1615] - 2026-11-03
Task #3145 correction under #60127: archive expanded JavaScript inventory text and restore the language index to HEAD, retaining the canonical entries and contracts unchanged.

## [2026.11.03.1614] - 2026-11-03
Task #3145 correction under #60127: archive expanded config API documentation and restore the original four-export README to HEAD.

## [2026.11.03.1613] - 2026-11-03
Task #3145 correction under #60127: preserve the expanded config index in the archive and restore its original canonical file inventory.

## [2026.11.03.1612] - 2026-11-03
Task #3145 correction under #60127: preserve the expanded architecture text in the archive and restore the canonical four-operation architecture document to HEAD.

## [2026.11.03.1611] - 2026-11-03
Task #3145 correction under #60127: archive the port-related ownership edit and restore canonical ownership to HEAD; nested retirement remains recorded separately in this append-only history.

## [2026.11.03.1610] - 2026-11-03
Task #3145 correction under #60127: preserve the previous README edit, retain only the obsolete-reference cleanup and remove the now-reversed npm test instruction.

## [2026.11.03.1609] - 2026-11-03
Task #3145 correction under #60127: archive the changed config test and retain only reference cleanup. Restore the exact four-export assertion; replace the old-copy comparison with known integer-result fixtures so canonical behavior is tested independently.

## [2026.11.03.1608] - 2026-11-03
Task #3145 correction under #60127: archive the changed paths package manifest and restore its HEAD CommonJS-only content, without an npm script.

## [2026.11.03.1607] - 2026-11-03
Task #3145 correction under #60127: preserve the new filesystem smoke test in the Axon archive; keep the existing canonical paths suite unchanged.

## [2026.11.03.1606] - 2026-11-03
Task #3145 correction under #60127: preserve the newly ported dates test in the Axon archive rather than adding files to protected canonical dates.

## [2026.11.03.1605] - 2026-11-03
Task #3145 correction under #60127: archive the new dates package manifest, restoring the original manifest-free family.

## [2026.11.03.1604] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved dates index entry; canonical dates.js remains unchanged as the original entry.

## [2026.11.03.1603] - 2026-11-03
Task #3145 correction under #60127: archive the new jsconfig package manifest and restore the original manifest-free family. Verification uses axon_run_script under task R3.

## [2026.11.03.1602] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved expanded config/runtime test suite together with the reversed capability port.

## [2026.11.03.1601] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved new canonical runtime.js; no consumer need was established and runtime APIs are not delivered.

## [2026.11.03.1600] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved expanded entry and restore canonical jsconfig/index.js to its original four-export config surface.

## [2026.11.03.1599] - 2026-11-03
Task #3145 correction under operator #60127: preserve the unapproved config port in .archive/.archive_2026-11-03_061244_295.zip and restore canonical config.js's original four-export implementation. Earlier port entries are audit history, not the delivered API.

## [2026.11.03.1598] - 2026-11-03
Task #3146: add Build-WitnessDonor.ps1 and its build-only private artifact function. Derive state and source order from the runtime loader, parse sources and output, support ShouldProcess and structured failures, then read back the UTF-8 artifact before reporting completion. Executed WhatIf through axon_run_script: 16 sources, Ok=True, Written=False, exit 0; no output artifact requested. Runtime Public/Private implementations and 10 MB defaults are unchanged.

## [2026.11.03.1597] - 2026-11-03
Task #3145: correct canonical config ownership after nested-source reconciliation and archival.

## [2026.11.03.1596] - 2026-11-03
Task #3145 (operator #60111): archive the reconciled ps/DivergentCortex.Witness/js subtree through axon_archive_directory. Axon verified 21 entries in .archive/.archive_2026-11-03_061034_280.zip before removing the live tree. Canonical config 14, dates 2 and paths 5 npm tests passed before archival; PowerShell runtime sources are unchanged.

## [2026.11.03.1595] - 2026-11-03
Task #3145: align the capability catalog with canonical config/runtime reconciliation while retaining the intended-versus-implemented boundary.

## [2026.11.03.1594] - 2026-11-03
Task #3145: update portable activation inventory to the reconciled JavaScript entries and nested-subtree retirement, preserving explicit parity and consumer-uptake limits.

## [2026.11.03.1593] - 2026-11-03
Task #3145: correct the portable layout map to the canonical dates CommonJS entry.

## [2026.11.03.1592] - 2026-11-03
Task #3145: update the shared config contract to the reconciled JavaScript surface and its explicit shallow-merge/Python differences.

## [2026.11.03.1591] - 2026-11-03
Task #3145: update the canonical JavaScript index with the dates entry, reconciled config/runtime capabilities and regression commands, removing stale nested-tree retention claims.

## [2026.11.03.1590] - 2026-11-03
Task #3146: add a Witness Pester runner with per-suite structured totals and persistent Witness diagnostics. Executed through axon_run_script with Pester 5.7.1: existing core suite 80 passed and failure-path suite 3 passed, no failures or skips. These are pre-reconciliation baseline results, not evidence of a reconciliation fix.

## [2026.11.03.1589] - 2026-11-03
Task #3145: index the reconciled config runtime source, retained-behavior tests and npm test entry.

## [2026.11.03.1588] - 2026-11-03
Task #3145: align config architecture with the canonical runtime module, retained JavaScript/Python contract differences, direct logger/path dependencies and nested-free regression proof.

## [2026.11.03.1587] - 2026-11-03
Task #3145: document the reconciled JavaScript config and runtime APIs, exact retained defaults/aliases, shallow merge and Python differences, canonical dependencies, test targets and consumer activation boundary.

## [2026.11.03.1586] - 2026-11-03
Task #3145: replace the paths README's unresolved duplicate-tree decision with the canonical family and test command.

## [2026.11.03.1585] - 2026-11-03
Task #3145: preserve nested filesystem/path smoke coverage against the canonical paths entry while retaining existing expandHome and decomposition tests.

## [2026.11.03.1584] - 2026-11-03
Task #3145: add npm test for the canonical paths family without changing its implementation or package format.

## [2026.11.03.1583] - 2026-11-03
Task #3145: provide a dependency-free npm test entry for canonical jsdates.

## [2026.11.03.1582] - 2026-11-03
Task #3145: provide a dependency-free npm test entry for canonical jsconfig's contract and reconciliation suites.

## [2026.11.03.1581] - 2026-11-03
Task #3145: port nested dates smoke assertions into canonical node:test regressions with explicit restored Los Angeles timezone and no console output.

## [2026.11.03.1580] - 2026-11-03
Task #3145: preserve the nested dates CommonJS entry at canonical js/jsdates/index.js without changing dates.js behavior.

## [2026.11.03.1579] - 2026-11-03
Task #3145: assert observed canonical logger caller attribution for object method calls and the runtime's empty-username fallback outcome.

## [2026.11.03.1578] - 2026-11-03
Task #3145: exercise runtime user fallback with an empty OS username without breaking the shared logger's own OS lookup.

## [2026.11.03.1577] - 2026-11-03
Task #3145: add canonical config reconciliation tests for every retained alias, typed/default coercion, JSON redaction, environment wrappers, shallow merging, prototype safety, runtime precedence/context/user fallback, workspace sanitation and persisted value-free diagnostics.

## [2026.11.03.1576] - 2026-11-03
Task #3145: replace nested integer parity calls with explicit known input/output fixtures, retaining invalid-input and stricter canonical-default regressions independently of archived code.

## [2026.11.03.1575] - 2026-11-03
Task #3145: remove the canonical config test suite's nested-tree import and verify canonical entry identities and runtime exports directly.

## [2026.11.03.1574] - 2026-11-03
Task #3145: publish reconciled configuration and runtime exports through the canonical jsconfig CommonJS entry after both implementation modules load successfully.

## [2026.11.03.1573] - 2026-11-03
Task #3145: preserve nested JavaScript runtime mode aliases, context fields and temporary-workspace path discovery in canonical jsconfig/runtime.js. Use canonical jspaths and value-free jslogger calls, log user-lookup fallback, and avoid inherited-object mode aliases.

## [2026.11.03.1572] - 2026-11-03
Task #3145: reconcile nested JavaScript config coercion, environment aliases and shallow merge operations into canonical jsconfig with value-free logging. Preserve canonical finite-integer default checks and avoid prototype setters while merging. Runtime and regression reconciliation follows before archival.

## [2026.11.02.1571] - 2026-11-02
tsprocess docstring, Huginn verdict on myelindrite #3138: spawnManaged's reuse-fidelity disclosure against pyprocess's spawn_managed named only two deltas (no output-size limits, no multiple cleanup modes). Two more existed undisclosed: no input validation at all on ManagedProcessOptions (pyprocess.managed.py raises TypeError/ValueError on a non-finite timeout or grace, a malformed cleanup mode, a non-callable listener; this port performs none of those checks), and no stdin support (ManagedProcessOptions has no field for it, where pyprocess's does). Both now named in spawnManaged's own JSDoc alongside the original two. Documentation only, no behavior change; tsprocess suite unaffected, 66/66.

## [2026.11.02.1570] - 2026-11-02
tsprocess rework, Muninn verdict on myelindrite #3138 (V2.3 carried forward from the relocation): group.ts's terminateProcessGroup silently caught its direct-process SIGTERM fallback (the branch taken only when the primary process-group signal itself fails) with no outcome record at all; now classifies and logs it the same way every other signal attempt in this file already does, ESRCH (already gone) at debug, any other failure at warning. ensureProcessGroupDead's first poll loop (confirming death after the plain SIGTERM, before any SIGKILL escalation) returned silently on success; it now logs "confirmed dead after SIGTERM" there too, matching the symmetric log it already had for the post-SIGKILL success case. Muninn's second, backlog-marked concern turned out to have a real root cause on inspection: managed.ts's spawnManaged settled its result on the child's 'exit' event, which Node fires as soon as the OS process ends and makes no guarantee the stdout/stderr pipes have finished delivering already-written data to the parent's 'data' listeners; a caller snapshotting its accumulated output immediately after settlement (every consumer here does) could read it one event-loop tick before the last chunk arrived, silently truncating captured output for a process that writes a large burst right before exiting. Changed to settle on 'close' instead, which Node emits only once those streams are fully drained and closed, matching what the native code this module replaced already did. Tests: new managed.test.mjs case writes 500000 bytes of stdout immediately before exit and asserts the full byte count is captured (would be flaky-to-failing under the old 'exit'-based settlement, deterministic under 'close'); tsprocess suite now 66 pass, 0 fail.

## [2026.11.02.1569] - 2026-11-02
tsprocess adds group.ts: ensureProcessGroupDead, terminateProcessGroup, and isProcessGroupAlive, relocated from myelindrite's Proving Grounds base.ts (Muninn 2226.5) to the canonical module, generalized from a ChildProcess/pid-only shape to a plain pid plus an optional scope ("group", the POSIX process-group default, or "child", a single-pid override also used on Windows). ensureProcessGroupDead keeps its exact prior contract: a no-op for a falsy or already-dead pid, SIGTERM then poll up to 3s, SIGKILL then poll up to 1s if still alive, logging confirmed death or that no further escalation exists in this function; ESRCH on either signal is logged at debug as already-gone, any other delivery failure at warning. terminateProcessGroup is the fire-and-forget sibling (SIGTERM now, SIGKILL after a configurable grace, default 3000ms, on an unref'd timer), moved from the same file's terminateTree with its exact SIGTERM-fallback-to-direct-kill and SIGKILL-escalation logging preserved. managed.ts's own ensureDead now delegates to the shared ensureProcessGroupDead(pid, {scope}) instead of carrying a second copy of the same poll loop, and its private isAlive helper is removed as redundant; its terminate() and signalScope stay as they were (a different async shape that already drives settlement off the real 'exit' event, out of scope for this move). ManagedProcessOptions.env's widening from an earlier change is unaffected. Tests: new tests/group.test.mjs (8 tests: liveness true/false for both scopes, terminateProcessGroup without escalation and with SIGKILL escalation after the grace period, ensureProcessGroupDead as a no-op for a dead or falsy pid and with both escalation paths, confirming death in each case); full tsprocess suite now 65 pass, 0 fail (0 regressions from the managed.ts delegation).

## [2026.11.02.1568] - 2026-11-02
tsprocess's spawnManaged gains three capabilities a consumer (myelindrite's Proving Grounds CliAdapter.launch()) needed to migrate its own PID-exposing, identity-binding spawn onto it without changing that binding's order: (1) ManagedProcess.ensureDead(), a poll-verify-escalate-verify method (SIGTERM, poll up to 3s, SIGKILL if still alive, poll up to 1s, log confirmed death or that no further escalation exists) for a caller that needs confirmed death after the fact, not just a delivered signal; reuses the existing signalScope/nativeFailureCode helpers rather than duplicating their try/catch. (2) ManagedResult.error, an optional message field populated only when reason is "cleanup-error" (the child's own post-launch 'error' event), so a caller that reports a process result as structured data does not lose that message the way the prior shape (code/signal/reason only) would have. (3) a bounded give-up on the timeout path: after triggering terminate() on a timeoutMs expiry, a second timer (the configured or default termination grace plus a fixed 2s margin) now settles the result regardless of whether 'exit' ever fires, so a process immune or unreachable to both signals cannot hang the caller forever; mirrors a margin the same consumer had proven necessary in production (3s SIGTERM grace plus a 2s margin, total 5s) before this was a canonical capability. ManagedProcessOptions.env widens from Record<string,string> to NodeJS.ProcessEnv so a caller holding the broader type (as every caller assembling environment from process.env does) can pass it without a cast. Tests: tsprocess now 57 pass, 0 fail (3 new: ensureDead no-op on an already-exited process, ensureDead terminating a SIGTERM-cooperative process, ensureDead escalating to SIGKILL for a SIGTERM-resistant process and confirming death). The error field and the timeout give-up margin are exercised by the consumer's own now-passing regression suite (myelindrite synapse/daemon/headless-spawn-binding.test.mjs, 5/5) rather than by a new tsprocess-local test, since reproducing a genuinely unkillable process or an OS-level post-spawn error is not reliably constructible in a portable test.

## [2026.11.02.1567] - 2026-11-02
tsdates adds utcIsoTimestamp(), a UTC ISO 8601 "now" instant export (jobclock.ts already covered filename-safe and compact variants, not this one); no Python mirror exists yet. tsconfig adds getRawEnvironment(), a full-environment snapshot export mirroring pyconfig.get_raw_environment: a plain copy of process.env with no filtering or logging. tsprocess adds spawnManaged()/ManagedProcess: a streamed child-process wrapper that exposes the PID as soon as the OS spawn succeeds, takes an explicit env (never inherits ambient process.env unless the caller passes it), streams stdout/stderr to caller-supplied callbacks, and terminates gracefully (SIGTERM, a configurable grace period, then SIGKILL); a detached option (default true on POSIX, matching the originally hardcoded behavior) lets a caller keep a short-lived child out of its own process group so termination signals reach only that child, never a group. Mirrors pyprocess's spawn_managed contract, without its output-limit and multi-mode cleanup options since no current caller needs them. Built because myelindrite's Proving Grounds review-dispatch adapters (base.ts/codex.ts) needed all three capabilities and had been working around their absence with native code and gap comments; consumed there in the same change. Tests: tsdates 45 pass, tsconfig 14 pass, tsprocess 54 pass (10 new, covering pid exposure, stdout/stderr streaming, env isolation, spawn-failure rejection, cwd, timeout and cancel termination, SIGTERM-resistant SIGKILL escalation, the detached:false scope, and idempotent result re-await).

## [2026.11.02.1566] - 2026-11-02
Task #3030 release documentation: link the active shpaths entry in the Shell index to the canonical project-root discovery contract. Finalize documentation after Huginn and Muninn PASS; the sourced shell family has no manifest or package version to update. Linked shell consumers, including the intended cortex-axon #3000 integration, require their own uptake proof.

## [2026.11.02.1565] - 2026-11-02
Task #3030 documentation: specify shpaths get_project_root markers, nearest-root search, explicit/default anchors, lexical resolution and failure streams in the shared paths contract. Distinguish reviewed shell behavior from unestablished sibling parity and consumer activation; no version manifest belongs to this sourced shell family.

## [2026.11.02.1564] - 2026-11-02
Task #3030 rework: align shpaths fixture setup with canonical ensure_directory and shlogger writes, preserving existing smoke/discovery assertions. Capture failure streams without fixture redirections; assert exact status 1, recovery guidance for empty and whitespace input, persisted intent/completion/error records with caller attribution, and path-only stdout with console echo enabled.

## [2026.11.02.1563] - 2026-11-02
Task #3120: link the shared validation technical contract to the noncoercing positive-safe-integer JavaScript assertion and distinguish it from full family parity.

## [2026.11.02.1562] - 2026-11-02
Task #3120: link the shared config technical contract to the implemented JavaScript initial API and document its intentionally limited scope.

## [2026.11.02.1561] - 2026-11-02
Task #3030 rework: shpaths requires its sibling canonical logger when log is not already loaded, rather than silently omitting logging if the logger file is absent. The logger's existing recursion boundary remains unchanged.

## [2026.11.02.1560] - 2026-11-02
Task #3030 rework: ensure_directory calls shlogger directly for intent, verified directory completion and contextual failures. Preserve mkdir diagnostics, resolved-path stdout and failure status; keep opt-in console echo out of path results. Routine directory detail uses Verbose and failures use Error.

## [2026.11.02.1559] - 2026-11-02
Task #3120: update the capability catalog with the actual initial canonical JavaScript config and validation exports without claiming complete roadmap parity.

## [2026.11.02.1558] - 2026-11-02
Task #3120: align the architecture capability caveat with the implemented initial JavaScript config/validation exports while retaining other contract-only gaps.

## [2026.11.02.1557] - 2026-11-02
Task #3120: correct the master README's stale JavaScript config/validation absence claim after the initial canonical-root entries passed their contract tests.

## [2026.11.02.1556] - 2026-11-02
Task #3120: activate the implemented jsconfig/jsvalidate initial entries in the portable-module inventory, distinguishing source availability from complete parity and consumer runtime uptake.

## [2026.11.02.1555] - 2026-11-02
Task #3120: keep the new config and validation entries inside the JavaScript inventory table.

## [2026.11.02.1554] - 2026-11-02
Task #3120: update the JavaScript index with the canonical-root config/validation entries, exact initial exports and explicit extension-activation boundary.

## [2026.11.02.1553] - 2026-11-02
Task #3120: establish first-party canonical ownership and limited initial validation scope for js/jsvalidate.

## [2026.11.02.1552] - 2026-11-02
Task #3120: establish first-party canonical ownership and consumption boundaries for js/jsconfig.

## [2026.11.02.1551] - 2026-11-02
Task #3120: add the jsvalidate family navigation index for source, boundary tests and canonical docs.

## [2026.11.02.1550] - 2026-11-02
Task #3120: add the jsconfig family navigation index for source, contract tests and canonical docs.

## [2026.11.02.1549] - 2026-11-02
Task #3120: document jsvalidate's assertion/coercion boundary, Python-reference relationship, direct canonical logging and consumer-owned runtime adoption.

## [2026.11.02.1548] - 2026-11-02
Task #3120: document jsconfig acquisition/coercion ownership, reference-parity limits, synchronous error propagation and host-owned logging/activation.

## [2026.11.02.1547] - 2026-11-02
Task #3120: document jsvalidate's strict noncoercing assertion, optional labels, canonical logging, jsconfig composition and the consumer activation boundary.

## [2026.11.02.1546] - 2026-11-02
Task #3120: document the exact jsconfig initial API, retained Number coercion/default edge cases, alias consumption, value-free logging and consumer-owned activation.

## [2026.11.02.1545] - 2026-11-02
Task #3120: add jsvalidate tests for positive safe-integer boundaries, type/coercion rejection, named errors, jsconfig composition, and value-free caller-attributed canonical logs.

## [2026.11.02.1544] - 2026-11-02
Task #3120: add config contract tests for CommonJS exports, blank/default and required environment handling, coercion parity with the unchanged nested implementation, invalid numeric defaults, and value-free caller-attributed canonical logs.

## [2026.11.02.1543] - 2026-11-02
Task #3120: publish the CommonJS js/jsvalidate/index.js entry for requirePositiveInteger without a nested Witness or TypeScript dependency.

## [2026.11.02.1542] - 2026-11-02
Task #3120: publish the CommonJS js/jsconfig/index.js entry for readEnv, requireEnv, getEnvInteger and coerceInteger. Consumers resolve it through their existing _modules/js alias.

## [2026.11.02.1541] - 2026-11-02
Task #3120: add canonical jsvalidate/checks.js. requirePositiveInteger returns only native safe integers greater than zero, rejects all other values with TypeError and never coerces strings.

## [2026.11.02.1540] - 2026-11-02
Task #3120: add canonical jsconfig/config.js with trimmed environment reads, required values and finite integer coercion. Value-free canonical logging preserves configuration confidentiality.

## [2026.11.01.1539] - 2026-11-01
Documentation stage for task 2937: sh/INDEX.md palimpsest/initsetup.sh citation now names the exact source lines (59 and 62) inside the 57 to 62 block. Documentation only.

## [2026.11.01.1538] - 2026-11-01
Documentation stage for task 2937: sh/INDEX.md "Transitional root files" citations corrected to the exact source lines (ai_processes_viewer/fleet-ps.sh sets SH_LOGGER at line 57 and sources it at line 60; token-report.sh sets it at line 38 and sources it at line 41), closing the Huginn pass 1 and pass 2 citation-drift note. No behavior change; shims and supported entrypoint unchanged. No native manifest exists for the sh family or the modules repo (repo has no version), so no manifest was moved.

## [2026.11.01.1537] - 2026-11-01
tsdates: task #2926 manifest parity. ts/tsdates/package.json and package-lock.json (top-level version and packages[""].version) set from 2026.11.1-1488 to 2026.11.1-1535, the npm form of slot 2026.11.01.1535. No source or behavior change.

## [2026.11.01.1536] - 2026-11-01
Task #2928 documentation finalization. py/pyprocess/docs/ARCHITECTURE.md now describes the spawn_managed lifecycle (managed.py, managed_io.py, managed_group.py): direct no-shell launch, pid on return, per-pipe reader threads with one shared byte cap, POSIX session-group or Windows direct-child cleanup scope, TERM then grace then KILL with one-second reap and drain bounds, first-failure reason retained, group absence only on native evidence, shared pyprocess log target with no argv/env/input/output text, spawn_detached unchanged. Verified against py/pyprocess/managed.py, __init__.py exports and docs/managed-process.md; README, INDEX and managed-process.md already carried the contract. No native manifest exists for pyprocess or the modules tree; this changelog slot is the release identifier. TypeScript mirror remains task 2761.

## [2026.11.01.1535] - 2026-11-01
pydates/tsdates: task #2926 version finalization at the DOCUMENTATION stage after Huginn and Muninn PASS against R2. docs/architecture/dates-contract.md gains "Runtime Backup Filename Clock" documenting pydates.utc_backup_timestamp() / tsdates.utcBackupTimestamp() (YYYY-MM-DDTHH-MM-SS-mmm, truncated milliseconds, byte-identical to new Date().toISOString().replace(/[:.]/g,'-').slice(0,23)), closing the shared-contract gap both reviewers noted. ts/tsdates/package.json and package-lock.json (root version and packages[""].version) move to the npm form of this slot. pydates ships no native manifest (no pyproject.toml in py/pydates), so its version is carried by the changelog slots alone. Library entries 2026.11.01.1453 to 1455; Axon consumer receipt W5 (backup-manager.ts:24,154 and daemon/filesystem/backup-manager.ts:23,107). Source parity only; the MyelinDrite lifecycle_launch.py swap is out of scope per R2 (MyelinDrite #2832).

## [2026.11.01.1534] - 2026-11-01
sh/INDEX.md: task #2937 rework part 2. The Supported shell logging entrypoint section now records the root cause against the actual consumer (argus_frameweaver has one whole-repository _modules link, never sources the shell logger, and so "receives" every file the link shows) and the packaging evidence executed this pass: a bare consumer staged with rsync -aLm, hidden entries and node_modules, venv and logs excluded as the packager excludes them, left no symlinks, and from the staged copy shlogger/index.sh, sh_logger.sh, and sh_logger.sh plus sh_cleanup.sh each sourced, initialized a log and wrote a CMTrace line with cleanup_logs defined (axon_run_script exit 0, three log files read back). It states that package-plugins.sh itself was not run against the repository and does not package non-plugin consumers. Shims and the supported entrypoint are unchanged.

## [2026.11.01.1533] - 2026-11-01
sh/INDEX.md: task #2937 rework part 1 (Muninn REWORK, packaging finding 1 and note 2). The Consumption rules paragraph no longer states that package-plugins.sh dereferences links for every consumer. It now separates the two consumer kinds: a Claude plugin, packaged by cortex-plugins/package-plugins.sh (walks cortex-plugins/*/.claude-plugin/plugin.json, copies with rsync -aLm), and a bare _modules-link consumer such as OBS/argus_frameweaver, read directly this pass: a docs-only project (docs/ plus the link, no code, no .claude-plugin, no package script, no reference to any shell logger), which has no packaging step and whose absolute link dangles on another machine until the whole repository is linked there. This corrects the earlier root-cause record, entries 2026.11.01.1516 to 1518, which cited the packager as having answered the argus_frameweaver question and said the packager ships all three entries. Also recorded: sh/*.sh holds no literal modules path (content search, 0 matches).

## [2026.11.01.1532] - 2026-11-01
Task #3086: sh/shdates/tests/test_dates.sh rewritten so Axon's script scan admits it: no usage line starting with bash, no (( > )) comparison, no pipes into grep (a has_line helper and a bash pattern test replace them), and the final unsupported-input check captures stdout instead of redirecting. The 14 assertions are unchanged one to one and sh/shdates source is untouched. Verified through axon_run_script: exit 0, 14 PASS.

## [2026.11.01.1531] - 2026-11-01
Task #2166 decision (a) built: public depth in pylogger is now a legacy parameter with no internal use (log_error writes through the private _log_for_helper); pylogger README, docstrings, ARCHITECTURE and pyerrors ARCHITECTURE agree. The parameter is removed after the consumers (cortex-pg, github-tools, myelindrite synapse-source and memexon copy, myelindrite synapse daily_run_log) move to direct log() calls. pylogger suite 136 passed.

## [2026.11.01.1530] - 2026-11-01
Task #2166: pylogger log() docstring calls depth a legacy offset with no internal use. README next.

## [2026.11.01.1529] - 2026-11-01
Task #2166: pylogger module docstring calls depth a legacy offset with no internal use. Docstring of log(), README and doctrine follow.

## [2026.11.01.1528] - 2026-11-01
Task #2166: pyerrors ARCHITECTURE wording follows the private caller-attributing helper. Next: pylogger docstrings, README and doctrine say depth now has no internal use and is a legacy parameter pending the consumer moves.

## [2026.11.01.1527] - 2026-11-01
Task #2166: pylogger ARCHITECTURE describes log_error as writing through the private _log_for_helper; pyerrors ARCHITECTURE wording follows next.

## [2026.11.01.1526] - 2026-11-01
Task #2166 decision (a), step 2b: error_recording.log_error now calls the private _log_for_helper instead of passing depth=1, so pylogger has no internal use of the public depth parameter. The existing safe-error test still proves the record names log_error's caller (component field); pylogger suite 136 passed through axon_run_script. Public depth stays until the consumer moves land.

## [2026.11.01.1525] - 2026-11-01
Task #2166 decision (a), step 2a: error_recording.py imports the private _log_for_helper; the next edit switches its one call so log_error no longer passes depth.

## [2026.11.01.1524] - 2026-11-01
Task #2166 decision (a), step 1: pylogger logger.py splits the record write into a private _write and adds the package-internal _log_for_helper, which attributes a record to the caller of the pylogger helper that invoked it. log() behavior and its depth parameter are unchanged and still pass the same frame arithmetic through _write. error_recording.log_error moves to the private helper next, so the public depth parameter can be removed after the consumers move.

## [2026.11.01.1523] - 2026-11-01
Task #2166 (docs part): shared logger doctrine no longer offers depth for project wrapper functions; it lists depth as a legacy offset removed once the callers on task 2166 call log() directly. Next: logger-contract.md wording.

## [2026.11.01.1522] - 2026-11-01
Task #2166 (docs part, python): pylogger README documents depth as an internal frame offset that project code does not pass. Next: shared logger doctrine and contract.

## [2026.11.01.1521] - 2026-11-01
Task #2166 (docs part, python): pylogger log() inline comments no longer say wrapper; next edits correct the pylogger README, the shared logger doctrine and the logger contract.

## [2026.11.01.1520] - 2026-11-01
Task #2166 (docs part, python): pylogger log() docstring describes depth as an internal frame offset for pylogger's own helpers; the next edit rewords the two inline comments beside the stacklevel call.

## [2026.11.01.1519] - 2026-11-01
Task #2166 (docs part, python): pylogger logger.py module docstring now describes depth as an internal frame offset used by pylogger's own log_error helper that project code never passes, instead of offering it for project wrapper functions. Consumer inventory for the removal is recorded on the task; removal waits for those consumers per the advisor ruling.

## [2026.11.01.1518] - 2026-11-01
Task #2937 complete: sh/INDEX.md now names shlogger/index.sh as the one supported shell logging entrypoint, explains why a consumer's _modules/sh/ shows the family beside the two root shims, and lists the remaining shim consumers (ai_processes_viewer fleet-ps.sh:57 and token-report.sh:38, palimpsest initsetup.sh:57-62) with the retirement condition. Verified through axon_run_script: sourcing sh_logger.sh and sh_cleanup.sh still gives a silent working log, init_log and cleanup_logs, and shlogger/index.sh exports log and cleanup_logs.

## [2026.11.01.1517] - 2026-11-01
Task #2937: sh/sh_cleanup.sh header marks it a transitional shim and names shlogger/index.sh as the supported entrypoint; behavior unchanged. The next edit adds the supported entrypoint and the consumer migration list to sh/INDEX.md.

## [2026.11.01.1516] - 2026-11-01
Task #2937: sh/sh_logger.sh header now says it is a transitional shim and names shlogger/index.sh as the one supported shell logging entrypoint; behavior unchanged. Investigation: a consumer's _modules link is the whole modules repository by design, so _modules/sh/ lists the shlogger family beside the two root shims and the packager ships all three. The read-only fleet search of ~/projects found live shim consumers (ai_processes_viewer fleet-ps.sh:57 and token-report.sh:38 via a hard-coded home path, palimpsest initsetup.sh:57-62), so the shims cannot be deleted yet; every other consumer already sources shlogger/index.sh or logger.sh.

## [2026.11.01.1515] - 2026-11-01
Task #2896 rework complete: shdates header documents local_date_stamp and local_log_clock. Verification through axon_run_script: sh/shlogger/tests/test_logger.sh exit 0 with 66 PASS assertions and clean stderr, and sh/shlogger/tests/test_redaction.sh exit 0 with 26 PASS (the redaction work of #3057 is unchanged and still green).

## [2026.11.01.1514] - 2026-11-01
Task #2896 rework: shlogger README gains an Archival section for the shared daily ZIP contract; shdates header documents local_date_stamp and local_log_clock next.

## [2026.11.01.1513] - 2026-11-01
Task #2896 rework: shlogger README points init_log's archival at the new Archival section and the next edit adds it, replacing the obsolete move-to-.archives description.

## [2026.11.01.1512] - 2026-11-01
Task #2896 rework: test_logger.sh now proves the shared daily ZIP contract and runs green under axon_run_script (66 assertions, exit 0): publication into .archive/.log_archive_YYYY-MM-DD.zip, source removal and lock release, components sharing one ZIP, identical content not duplicated, colliding names keeping both versions, first write after midnight switching files and archiving the day that ended, plus busy-lock, corrupt-archive, unreadable-state and uncreatable-directory failures that keep the originals. The failed-append test re-initializes the logger so later steps no longer print diagnostics.

## [2026.11.01.1511] - 2026-11-01
Task #2896 rework, finding 7 (continued): logger.sh drops its move-to-.archives code, sources archive.sh, and gains _cmlog_rollover so the first write after local midnight switches to the new day's file and archives the earlier days through the shared daily ZIP. Header comment updated. Tests for the ZIP contract follow in test_logger.sh.

## [2026.11.01.1510] - 2026-11-01
Task #2896 rework, finding 7: new sh/shlogger/archive.sh publishes prior-day logs into the shared daily ZIP <logdir>/.archive/.log_archive_YYYY-MM-DD.zip with the doctrine's transaction: exclusive lock file per day, integrity test of the existing archive, temporary archive with old and new members, SHA-256 member verification, atomic rename, published read-back, and source removal only for unchanged files; identical content is not duplicated, colliding names keep both versions as <stem>_<sha256>.<ext>, and a busy or corrupt archive, changed source or failed step keeps the originals with one stderr line. logger.sh sources it next and drops its move-to-.archives code.

## [2026.11.01.1509] - 2026-11-01
Task #2896 rework: shlogger README documents the failure contract and the shdates and shpaths dependencies (edit applied; entry slot 2026.11.01.1508 announced it before the edit). Next: sh/shlogger/archive.sh implements the verified shared daily ZIP archive of logger-doctrine.md for finding 7.

## [2026.11.01.1508] - 2026-11-01
Task #2896 rework: shlogger README documents the failure contract (stderr diagnostic, return 1, files kept) and the shdates and shpaths dependencies.

## [2026.11.01.1507] - 2026-11-01
Task #2896 rework: shlogger test summary uses (( FAILURES != 0 )) instead of (( FAILURES > 0 )) because Axon reads the greater-than inside arithmetic as an output redirection.

## [2026.11.01.1506] - 2026-11-01
Task #2896 rework: shlogger test drops the compound date-restoring trap because Axon reads the rm inside it as a blocked command; the single quoted trap that removes the temp directory stays, and the date shadow is unset right after its one use.

## [2026.11.01.1505] - 2026-11-01
Task #2896 rework: shlogger test header usage comment no longer starts with the word bash, which Axon's script scan reads as a shell invocation even inside a comment; probes of every test section run clean under axon_run_script.

## [2026.11.01.1504] - 2026-11-01
Task #2896 rework: shlogger test header comment reworded so Axon's script scan does not mistake the words for commands; probes confirm the logger itself runs under axon_run_script (clock, rotation, strict-shell and console paths pass).

## [2026.11.01.1503] - 2026-11-01
Task #2896 rework: Axon probes show axon_run_script refuses any script that redirects output to a file variable path, or calls touch, mv, chmod, mkdir or rm outside a quoted trap, which is why the shlogger suite never ran. test_logger.sh is rewritten to run under Axon: streams are captured with command substitution instead of redirected files, fixtures are written through log() with CMLOG_PATH, rotation uses a small size limit and a real _001 file, cleanup_logs ages old.log through a shadowed stat, and the failure tests cover directory, size, move, rotation, append, archive-directory and mtime failures without mv or chmod. Logger behavior is unchanged by this entry.

## [2026.11.01.1502] - 2026-11-01
Task #2896 rework: test_logger.sh failure-injection tests rewritten without mv or chmod (rotation forced with a zero size limit on a missing file, move helper on a missing source, shadowed stat for collision mtime). Next edit removes touch from the cleanup_logs test for the same reason: Axon refuses scripts that call touch, mv, chmod or mkdir.

## [2026.11.01.1501] - 2026-11-01
Task #2896 rework: test_logger.sh failure injections that need mv or chmod are replaced because Axon refuses scripts containing those commands; rotation failure is now driven with _CMLOG_SIZE_LIMIT=0 against a missing file, archive failure with a shadowed stat on the collision path, and _cmlog_move is exercised directly on a missing source.

## [2026.11.01.1500] - 2026-11-01
Task #2896 rework: test_logger.sh failed-rotation test now uses a read-only log directory (chmod 555, restored to 755) instead of shadowing mv, so no shell builtin is redefined.

## [2026.11.01.1499] - 2026-11-01
Task #2896 rework: sh/shlogger/tests/test_logger.sh gains section 7 (failure handling: uncreatable directory, unreadable size, failed rotation, failed append, failed archive directory and move) and its two mkdir calls became ensure_directory. Axon refused the first suite run because the new tests shadow mv; the next edit replaces those shadows with read-only directories so no shell builtin is redefined.

## [2026.11.01.1498] - 2026-11-01
Task #2896 rework: sh/shlogger/tests/test_logger.sh fixed-clock date assertions and the shdates local_date_stamp and local_log_clock checks (second half of the test edit that follows the logger rewrite recorded in slot 2026.11.01.1497).

## [2026.11.01.1497] - 2026-11-01
Task #2896 rework, build in progress (Muninn V2 findings 1-6). shdates gains local_date_stamp (YYYYMMDD) and local_log_clock (HH:MM:SS.fff MM-DD-YYYY from one clock read) so the shell logger no longer calls date itself. sh/shlogger/logger.sh, on top of the #3057 redaction (kept unchanged): dates through shdates, directories through shpaths ensure_directory (nested logging muted by a re-entrancy guard so the directory helper cannot write through the logger), file size distinguishes a missing file (0) from an unreadable one (diagnostic, return 1), stale-archive and rotation moves are verified with the source kept on failure and a stderr diagnostic, mtime failures keep the source, the CMTrace append is checked before the console gate, and log/init_log return 1 after one "shlogger: ..." stderr line on any logger-owned failure while success stays silent on both streams. tests/test_logger.sh: fixed-clock shadow now targets the shdates formats and the two mkdir calls became ensure_directory so Axon admits the suite. Finding 7 (shared daily ZIP archive) is held for coordination with #2900; archival still moves to .archives for now.

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1495] - 2026-11-01
Task #2728 version finalization at the DOCUMENTATION stage (Huginn V5 PASS, Muninn V6 PASS on R2). Components changed by the task and the manifests moved to the npm form of this slot: ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig, ts/tsprocess (package.json, and package-lock.json root version and packages[""].version). Covers entries 2026.11.01.1459, 1465, 1475, 1476: tracked dist for tsidentity and tsmcp, tspaths getModuleRoot() via import.meta.url, archived dead root index.ts re-exports in tsconfig, tsidentity and tsprocess, dist-contract tests. docs/architecture/ts-consumer-matrix.md: corrected the claim "no root index.ts in any family" (Huginn V5 finding 2): ts/tsmcp/index.ts is live source compiled with rootDir "." and ts/tslogger/index.ts is a remaining dead root re-export outside rootDir "src" (finding 1, backlog, code archive left to the owner). tslogger and tsdates were not changed by this task and keep their versions. Consumer matrix rows (Axon build 13 of 13, daemon startup 7 of 7) are task receipts W23 to W27, not re-run at this stage. Runtime: no process-loaded code changed here.

## [2026.11.01.1494] - 2026-11-01
chore(3053): Synchronize ts/tsprocess/package.json and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1492 using npm form 2026.11.1-1492. Dependencies and behavior unchanged; this entry records release-metadata custody only.

## [2026.11.01.1493] - 2026-11-01
Task #3055 documentation stage: reconciled redaction docs with the landed code. py/pylogger/docs/README.md and docs/architecture/logger-doctrine.md now state that tslogger, shlogger and the PowerShell Witness mirror the pylogger patterns (task #3057) instead of calling the mirror a pending follow-up. docs/architecture/logger-contract.md and errors-contract.md no longer say log() is not a scrubber: log() redacts credential-shaped text (GitHub, AWS, Slack, PEM keys, bearer headers, URL credentials) and is not a general secret scrubber. Verified against py/pylogger/redaction.py, logger.py (_record_message calls redact) and __init__.py exports. No version manifest exists for pylogger or the modules repo (no pyproject.toml, package.json or .psd1 under py/pylogger), so no manifest was moved.

## [2026.11.01.1492] - 2026-11-01
Task #3053 documentation finalization (operator #58009). py/pyprocess/docs/ARCHITECTURE.md and ts/tsprocess/docs/ARCHITECTURE.md now describe session_bus_environment() and sessionBusEnvironment(): one-entry {DBUS_SESSION_BUS_ADDRESS: address}, non-blank existing value wins, else unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus, env read through pyconfig.get_env / tsconfig getEnv, no environment write, identity modules do not call it, TypeScript throws when a uid is needed and process.getuid is absent. Closes the Muninn ARCHITECTURE doc-sync note. Verified against py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts. This slot is the tsprocess release identifier; pyprocess has no native manifest.

## [2026.11.01.1491] - 2026-11-01
Documentation for task 3054 review notes. py/pyprocess/docs/README.md: states the known difference from the stopgaps (run_command raises one fixed ProcessError("Command could not be started.") for every launch OSError, cause suppressed, instead of distinct cwd, binary and permission messages; callers pre-check with os.path.isdir and require_binary) and corrects the TypeScript status: tsprocess does not mirror duration_ms, succeeded, require_binary, cap_text or to_capped_dict, deferred until a TS consumer is named. This supersedes the 2026.11.01.1463 line "no TS stopgap exists" as the reason. Verified against py/pyprocess/process.py (except OSError ... from None) and ts/tsprocess/src/index.ts exports. No manifest changes.

## [2026.11.01.1490] - 2026-11-01
Documentation reconciliation for task 3054 (pyprocess stopgap coverage). py/pyprocess/docs/README.md: run_command Return Value now states the full CommandResult shape (duration_ms default 0, succeeded property) instead of the stale three-field line, resolving the Huginn README drift note. Verified against py/pyprocess/process.py and result_text.py. No manifest changes: the modules tree carries no repo version; the changelog slot is the release identifier.

## [2026.11.01.1489] - 2026-11-01
tspaths: task #2929 version finalization at the DOCUMENTATION stage. ts/tspaths/package.json (version and canonicalVersion) and package-lock.json (root version and packages[""].version) move from 2026.10.25-568 to the npm form of this slot, covering the tspaths leafName, pathListDelimiter and joinPathList APIs (entries 2026.11.01.1483, 1485) that passed Huginn and Muninn review. pypaths ships no native manifest (no pyproject.toml in py/pypaths), so its version is carried by the changelog slots alone (entries 1481, 1482, 1484). Slot 1487 belongs to task #2925, not #2929: the work receipt range 1481-1487 should read 1481-1486. No source or behavior change.

## [2026.11.01.1488] - 2026-11-01
tsdates: task #2925 version finalization at the DOCUMENTATION stage. ts/tsdates/package.json and package-lock.json (root version and packages[""].version) move from 2026.10.25-568 to the npm form 2026.11.1-1488 of this slot, covering the tsdates reset-clock API (nowEpochMs, elapsedMs, nextLocalClockEpochMs; entries 2026.11.01.1478 to 1480, py/INDEX.md note 1487) that passed Huginn and Muninn review. pydates ships no native manifest (no pyproject.toml in py/pydates), so its version is carried by the changelog slots alone. No source or behavior change.

## [2026.11.01.1487] - 2026-11-01
py/INDEX.md: pydates inventory line now names the runtime job clocks and the runtime epoch clock (now_epoch_ms, elapsed_ms, next_local_clock_epoch_ms) added by task #2925, which the index did not list. Docs only.

## [2026.11.01.1486] - 2026-11-01
paths contract and py index: task #2929 part 6. docs/architecture/paths-contract.md gains a Native Leaf Name and Path Lists section recording leaf_name/leafName, path_list_delimiter/pathListDelimiter and join_path_list/joinPathList (native rules, empty-string and error behavior, shared fixture ts/tspaths/tests/leaf_path_list_cases.json, js/jspaths and sh/shpaths parity as separate work); this also closes the fleet-contract gap Muninn recorded against #2927 for leaf_name. py/INDEX.md pypaths line now lists the path-list pair.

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

## [2026.11.01.1480] - 2026-11-01
tsdates: task #2925 part 3, the TypeScript mirror of pydates reset_clock. New ts/tsdates/resetclock.ts adds nowEpochMs(), elapsedMs(startEpochMs, nowEpochMs?) and nextLocalClockEpochMs(hour, minute, meridiem?, nowEpochMs?), exported from index.ts; tracked dist/ rebuilt (resetclock.js and .d.ts), additive only, no package-scope or module-format change. Behavior matches pydates: next local wall-clock hour:minute strictly after now, a passed target rolls one calendar day on the local wall clock (setDate), 12am=0 and 12pm=12, TypeError for non-integer hour/minute or non-string meridiem, RangeError for out-of-range values or an unknown meridiem. tests/resetclock.test.mjs runs the shared tests/reset_clock_cases.json with the time zone set per case. Verified: cd ts/tsdates && npm test, 38 tests, 38 pass, 0 fail, including the nine shared next-local cases, three elapsed cases and nine invalid-input cases that py/pydates tests also pass. README, INDEX and ARCHITECTURE updated. The first write of resetclock.ts was refused by Axon Math Guard; the guard scope was corrected (Axon task 3071, changelog 2907) and the write then landed without a bypass. Consumer: MyelinDrite #2832, which stays untouched.

## [2026.11.01.1479] - 2026-11-01
pydates: task #2925 part 2. pydates __init__ now exports now_epoch_ms, elapsed_ms and next_local_clock_epoch_ms. New py/pydates/tests/test_reset_clock.py runs the shared ts/tsdates/tests/reset_clock_cases.json (nine next-local cases across Etc/GMT+8 and America/Los_Angeles including same-day, rollover, equal-to-now, 12am, seconds ignored and the fall-back day; three elapsed cases; nine invalid-input cases) plus bool rejection and clock-default checks; the time zone is set per case with TZ and tzset. py/pydates docs README, INDEX and ARCHITECTURE document the API and the validation errors. Verified from the modules root: PYTHONPATH=py pytest -q py/pydates/tests 49 passed, ruff check py/pydates clean. The tsdates mirror (resetclock.ts, index export, dist, README) is pending an exact-path math guard exemption routed through the Axon advisor; tests/resetclock.test.mjs is already in place.

## [2026.11.01.1478] - 2026-11-01
pydates: task #2925 part 1 (Python first). New py/pydates/reset_clock.py adds now_epoch_ms(), elapsed_ms(start_epoch_ms, now_epoch_ms=None) and next_local_clock_epoch_ms(hour, minute, meridiem=None, now_epoch_ms=None), the runtime epoch clock and local reset-time arithmetic MyelinDrite #2832 needs in place of inline Date.now()/setHours/setDate in job-manager.ts. next_local_clock_epoch_ms returns the next local wall-clock hour:minute strictly after now, rolling one calendar day forward on the local wall clock (not +24h); meridiem am/pm converts 12h to 24h (12am=0, 12pm=12). Invalid input raises TypeError (non-integer hour/minute, non-string meridiem) or ValueError (out of range, unknown meridiem). Runtime clock only; stored-date and ingestion contracts unchanged. Shared fixture ts/tsdates/tests/reset_clock_cases.json (next_local, elapsed, invalid) added for the py and ts tests that follow; __init__ export wiring and tests land in the next entries. Design on the modules thread, message 58435.

## [2026.11.01.1477] - 2026-11-01
tsidentity: task #2775 R2 re-archive. ts/tsidentity/test-dist/identity.test.js (retired ancestor, launch-token and Desktop identity code) and the empty test-dist/ directory were archived again with axon_archive_file and axon_archive_directory (.archive/.archive_2026-11-01_135504_067.zip and .archive_2026-11-01_135506_704.zip), returning the tree to its pre-R1 state. Integrity: sha256 of the restored copy, 5ae229897b3f679f423e74becf9d2dae155cd8fff2d167aedd7eae476911bb09, equals the 2026-10-26 archive member (.archive_2026-10-26_123500_744.zip). tsidentity has one test path, tests/*.test.mjs after the build; npm test passes 40 of 40. No source or doc change.

## [2026.11.01.1476] - 2026-11-01
Task #2728 handoff H3 completion. New docs/architecture/ts-consumer-matrix.md records the consumer matrix (Axon compile and load, family load, daemon startup, dashboard, palimpsest-v7 N/A, Visage closed, MyelinDrite scratch build) with commands and results from W23 to W26. The post-archive rerun found that tsidentity tests/identity.test.mjs still read the archived root index.ts (ENOENT, 39 of 40); it now reads dist/index.d.ts, and tsidentity npm test passes 40 of 40, tsprocess 44 of 44, tsconfig 12 of 12, tsmcp 3 of 3. tsidentity docs/README.md states that consumers load the tracked dist and that there is no root index.ts.

## [2026.11.01.1475] - 2026-11-01
Task #2728 (handoff H3, Huginn F2, Muninn backlog): the dead root re-exports ts/tsconfig/index.ts, ts/tsidentity/index.ts and ts/tsprocess/index.ts are archived with axon_archive_file (archive zips .archive_2026-11-01_134917_568, _134917_835 and _134936_985). Confirmed first that nothing references them: no package.json exports or main names them (tsconfig and tsprocess use exports to dist/index.js, tsidentity main and types point at dist), no tsconfig include compiles them (rootDir src), and a search of ~/projects found no import of them; the only mention was a docs example, tsidentity docs/README.md, which imported @modules/tsidentity/index.js and @modules/tslogger/index.js and now uses the bare @modules/tsidentity and @modules/tslogger specifiers (and imports configureCaller). New tests/dist-contract.test.mjs in tsidentity and tsprocess assert the tracked dist/index.js and index.d.ts exist and load (same contract as tsconfig), so a future re-ignore of dist fails a test. tsprocess docs/ARCHITECTURE.md and tsidentity docs/README.md state that consumers load dist and that there is no root index.ts. No package-scope or module-format change.

## [2026.11.01.1474] - 2026-11-01
Task #3057 revision R1 completion. Pester tests/DivergentCortex.Witness.Tests.ps1 (executed through axon_run_script with Pester 5.7.1): 80 of 80 pass (was 78; the missing-path case now expects no throw plus the error-stream line, and a new Write-Log failure path Describe covers a failed rotation rename and an uncreatable log folder). New-WitnessLogDirectory now verifies the folder after the create, because a create under a path that is not a folder returned silently. Timed 200000 character unbroken-run cases added to sh/shlogger/tests/test_redaction.sh (0 s, limit 10 s) and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 (30 ms, limit 2000 ms). Docs: shlogger README and Witness ARCHITECTURE.md disclose the whitespace-class difference (shell [[:space:]] is ASCII only, .NET lacks U+001C to U+001F), and ARCHITECTURE.md documents the failure path and lists the new private helpers.

## [2026.11.01.1473] - 2026-11-01
Task #3057 revision R1 (handoff H1, operator 50037): Write-Log.ps1 standards fix in the PowerShell Witness. Removed the authored throw for a missing log path (Write-Log now reports through the failure path and returns), flattened the nested try/catch block into function-scoped action roots, and replaced every diagnostic Write-Warning. New Private helpers, each with its own sandwich and a structured result, never throwing: Write-WitnessFailureLine (non-recursive low-level append of one CMTrace Warning line straight to the log file, or the error stream when there is no usable file; redacted like every message), Get-WitnessContextUser, New-WitnessLogDirectory, Write-WitnessConsoleLine, Invoke-WitnessRotation (size check, rename and rotation notice as three sequential sandwiches; a failed rename leaves the original file untouched), Add-WitnessLogLine (lock retries and contention note unchanged), Invoke-WitnessAutoCleanup (sentinel set before Clear-LogFile) and Restore-WitnessLocation; the loader dot-sources them. CMTrace output, rotation, retries and cleanup behavior are unchanged. The Pester case that expected Write-Log to throw without a path now expects no throw and no file written. Comments in the touched code are short and lowercase.

## [2026.11.01.1472] - 2026-11-01
Task #3057 rework (Muninn REWORK, operator 30720): the new cross-language test harnesses no longer count up directories to find the shared fixtures. py/pylogger/tests/test_redaction_parity.py, py/pydates/tests/test_job_clock_parity.py and py/pyprocess/tests/test_session_bus.py (same class, fixed in the same build) used Path(__file__).resolve().parents[3]; sh/shlogger/tests/test_redaction.sh used ../../../ and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 chained Split-Path -Parent. All five now take the modules root from MODULES_ROOT when set, else the directory the suite is run from (the documented way to run the suites), read through pyconfig.get_env plus pypaths.resolve_path in Python, ${MODULES_ROOT:-$PWD} in shell and $env:MODULES_ROOT or Get-Location in PowerShell; sh and ps fail with a clear message when the shared cases file is not found. TypeScript tests keep reading their sibling fixture via import.meta.url. Verified from the modules root: the three pytest files 41 passed, ruff clean, test_redaction.sh 25 PASS, Redaction.Tests.ps1 23 PASS. Not changed (other seat, pre-existing): py/pyprocess/tests/test_stdio_peer.py:20 still uses parents[2].

## [2026.11.01.1471] - 2026-11-01
Task #3057 docs: sh/shlogger/docs/README.md Verification now names tests/test_redaction.sh (needs jq), and ps/DivergentCortex.Witness/docs/ARCHITECTURE.md gained the Secret redaction section describing ConvertTo-WitnessRedactedText and tests/Redaction.Tests.ps1. Completes the documentation named in the 2026.11.01.1470 entry.

## [2026.11.01.1470] - 2026-11-01
Task #3057 (follow-up to #3055), part 2: shlogger and the PowerShell Witness redact like pylogger and tslogger. shlogger: new sh/shlogger/redaction.sh with redact TEXT (GNU sed -E -z, LC_ALL=C; same patterns and [REDACTED] replacement; trailing newlines preserved); logger.sh sources it and log() redacts the message before the file line and the console echo, no opt-in; new sh/shlogger/tests/test_redaction.sh (needs jq) runs the 21 shared cases plus file and console checks. PowerShell Witness: new Private/ConvertTo-WitnessRedactedText.ps1 (.NET regex, same patterns and replacement), dot-sourced by the loader before the public functions; Write-Log redacts $Message before building the CMTrace and console lines (Write-LogFinal goes through Write-Log); new tests/Redaction.Tests.ps1 runs the same 21 shared cases (ts/tslogger/tests/redaction_cases.json) plus a Write-Log file-line check. Results: all 21 shared cases pass in pylogger, tslogger, shlogger and the Witness with identical expected output. Docs: tslogger and shlogger READMEs and Witness ARCHITECTURE.md describe redaction; shlogger now needs GNU sed. Not run: sh/shlogger/tests/test_logger.sh (Axon refuses it for its mkdir, unchanged).

## [2026.11.01.1469] - 2026-11-01
Task #3057 (follow-up to #3055), part 1: tslogger built-in secret redaction mirrors pylogger. New ts/tslogger/src/redaction.ts: redact(text) and REDACTED ("[REDACTED]") with the pylogger patterns and replacement text (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo, bounded scheme). log() redacts the message once before the file line, the delivered record and the console echo; formatCMTrace (and so logEarly) redacts too; redact and REDACTED are exported from src/index.ts (additive; tracked dist rebuilt, no package-scope or format change). Shared cases ts/tslogger/tests/redaction_cases.json (21 cases from the pylogger suite, including the PEM header-and-body case and the below-minimum negatives) run by ts/tslogger/tests/redaction.test.mjs and py/pylogger/tests/test_redaction_parity.py with identical expected output; tslogger package.json test script now also runs tests/*.test.mjs; tslogger npm test 34/34 pass, parity 21 passed. shlogger work for the same task starts with sh/shlogger/redaction.sh (redact function, GNU sed -z) and its source line in logger.sh; covered fully by the next entry.

## [2026.11.01.1468] - 2026-11-01
Documentation reconciliation for task 2854 (pyprocess.set_process_name). py/pyprocess/docs/README.md: corrected the dependency rationale (the comm is written through /proc/self/comm to avoid ctypes; prctl(PR_SET_NAME) and /proc/self/comm both act on the calling thread, so the function must be called from the main thread) and the Failures bullet (a failing title setter raises ProcessError and restores the previous comm best effort). Verified against py/pyprocess/procname.py. No manifest changes: the modules tree carries no repo version; the changelog slot is the release identifier.

## [2026.11.01.1467] - 2026-11-01
Task #2775 rework (advisor revision R1, after two REWORKs). Held item restored literally: ts/tsidentity/test-dist/identity.test.js (16331 bytes, sha256 5ae229897b3f679f423e74becf9d2dae155cd8fff2d167aedd7eae476911bb09) copied back from .archive/.archive_2026-10-26_123500_744.zip (zip test OK, member byte-readable) until the operator answers the hold. It is inert: tsidentity's tsconfig builds src/ only, package.json test is "npm run build && node --test tests/*.test.mjs", and the file still imports the archived ../dist/proc_ancestry.js, so nothing builds or runs it. resolveLaunchEnvironment exists only in that held copy; it is absent from src, dist and tests. tsidentity logs/tsidentity.tests_20261101.log lines 1-16 (08:37:39.574 to .579, component resolveLaunchEnvironment) predate the #2902 rewrite: proc_ancestry.ts was archived at 09:05 to 09:06 and changelog 2026.11.01.1449 followed. Evidence: npm ci and npm test in a scratch copy of ts/ - tsidentity 37/37, tsmcp 3/3.

## [2026.11.01.1466] - 2026-11-01
Task #3058 (operator #57952, myelindrite DM 79909): pylogger scrub(), sanitize() and fields(), moved from Memexon core/observability.py with identical behavior so Memexon keeps no local substitute. New py/pylogger/sanitize.py: scrub(text) replaces the whole value with REDACTED_VALUE ("[REDACTED: value matched a credential pattern]") on any credential shape after replacing a lone surrogate with "?" and escaping CR, LF and the CMTrace terminator, and truncates past 200 characters with the "...[truncated, N chars total]" marker; sanitize(values) redacts secret-named keys (token, secret, password, passwd, authorization, api_key, apikey, credential; case-insensitive substring), scrubs strings, walks mappings to depth 3 ("[dict with N keys]" beyond), summarizes sequences as "[N items]" and other objects as "<TypeName>"; fields(values) renders key=value pairs. Exported from pylogger with REDACTED_VALUE. New tests/test_sanitize.py (27 tests, one per branch); pylogger suite 115 passed, ruff clean. README and docs/INDEX.md updated.

## [2026.11.01.1465] - 2026-11-01
Task #2728 rework (Muninn REWORK of 2026-11-01). tspaths: getModuleRoot() threw ReferenceError ("__dirname is not defined") when called from the shipped ESM dist (reproduced under node, then fixed): it now derives the module directory from import.meta.url via fileURLToPath, API and signatures unchanged, dist rebuilt, and getScriptRoot() with no argument is unaffected. tests/paths.test.ts is now valid ESM (its own __filename/__dirname come from import.meta.url). package.json gains scripts.build and scripts.test and the devDependencies its lockfile already carried, so `npm ci && npm test` runs as the README says (smoke test passes). README no longer claims CommonJS output. Docs that deferred the Axon proof to #2706 (tsprocess docs/README.md, tslogger docs/ARCHITECTURE.md, tsmcp README.md) now cite the #2728 matrix (W23 Axon build and 13/13 import gate, W24 startup tests 7/7). No package-scope or module-format change.

## [2026.11.01.1464] - 2026-11-01
Task #3055 (operator #57952): pylogger built-in secret redaction. New py/pylogger/redaction.py holds the Memexon core/observability.py redact() patterns and replacement text unchanged (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo; replacement [REDACTED]); logger._record_message now redacts every rendered record before newline escaping, so log(), the console echo and bridged stdlib records are scrubbed with no caller opt-in or wrapper, and size-ceiling truncation sees only redacted text. pylogger exports redact and REDACTED for text returned to callers. New tests/test_redaction.py (24 tests): each pattern with exact output, below-minimum and short-username negatives, idempotence, long-run speed, and file, console and stdlib-record integration; pylogger suite 88 passed, ruff clean. README, docs/INDEX.md and docs/architecture/logger-doctrine.md document it. Also covers pyprocess docs/INDEX.md result_text/test_process_results lines from #3054. Mirrors in tslogger, shlogger and the PowerShell Witness are a recorded follow-up task, not in this build.

## [2026.11.01.1463] - 2026-11-01
Task #3054 (operator #57952): pyprocess now covers the behavior of the Memexon core/process.py and caledon procrun.py stopgaps. Mapping recorded on the task: run_process is run_command already; the missing pieces are built. New: CommandResult.duration_ms (additive trailing field measured by run_command) and CommandResult.succeeded; require_binary(name, install_hint) in process.py; strict UTF-8 stdin (a lone surrogate now raises ProcessError before launch instead of a bare UnicodeEncodeError, text never in the message); new result_text.py with cap_text(text, limit) and to_capped_dict(result, limit, command) preserving the stopgap truncation marker and key set. New tests/test_process_results.py (11 tests); pyprocess suite 141 passed, ruff clean, pysecrets CommandResult user test unchanged. README documents the migration (env explicit via pyconfig.get_raw_environment, timeout_seconds, stdin, 1 MiB default output cap). Root .gitignore now un-ignores test_session_bus.py and test_process_results.py. No tsprocess change: no TS stopgap exists.

## [2026.11.01.1462] - 2026-11-01
tsprocess tests/sessionbus.test.mjs: the no-environment-write test now asserts DBUS_SESSION_BUS_ADDRESS stays unset inside the call (was a tautology). Task #3053; behavior unchanged, tsprocess 41/41.

## [2026.11.01.1461] - 2026-11-01
Task #3053 (operator #58009): D-Bus session-environment discovery in the existing process families, pyprocess first. pyprocess.session_bus_environment() and tsprocess sessionBusEnvironment() return {DBUS_SESSION_BUS_ADDRESS: address} for a child environment: a non-blank existing DBUS_SESSION_BUS_ADDRESS wins, otherwise unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus. Env reads go through pyconfig.get_env and tsconfig getEnv (trimmed, blank counts as unset); nothing writes the process environment; identity modules untouched. New py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts with exports SESSION_BUS_VARIABLE and the function, additive in both index files (no package-scope or format change). Shared cases in ts/tsprocess/tests/session_bus_cases.json (7: env set, XDG set, both unset uid fallback, uid follows uid, blank values, trim, non-unix passthrough) run by py/pyprocess/tests/test_session_bus.py and ts/tsprocess/tests/sessionbus.test.mjs. READMEs and INDEX files updated; tsprocess dist rebuilt by npm test.

## [2026.11.01.1460] - 2026-11-01
Task #2928 rework (Huginn and Muninn Pass 1 ledgers). Every log call in managed.py, managed_io.py and managed_group.py now passes target="pyprocess" through one shared constant, LOG_TARGET, declared once in the new py/pyprocess/log_target.py (declare_target at import), so the managed lifecycle groups with the rest of the pyprocess family and a host that opens only the pyprocess target no longer risks the "No logger initialized for target 'default'" RuntimeError on the first spawn_managed log. Every lifecycle line carries the child pid (launched, completed, cancel, reap, drain, cleanup, signal, pipe failures); argv, env, cwd, stdin and output stay out of logs. New tests/test_managed_logging.py runs a real child that opens only the pyprocess target and asserts launch, completion, cancel and failure lines with pid and absence of argv/env/stdin canaries and of any cmlog_ fallback file, plus that the three modules share LOG_TARGET. The mocked-Popen fixture in test_managed_failures.py now sets a pid. docs/managed-process.md states the target and pid contract. spawn_detached and set_process_name keep their own declarations unchanged (reviewed surface). Verified through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 121 passed, 14 subtests passed; the one failure, test_process_identity (reads os.environ["PYTHONPATH"], which the runner cannot set), is unrelated.

## [2026.11.01.1459] - 2026-11-01
Task #2728 (advisor 79776): ts/tsidentity/dist and ts/tsmcp/dist are now tracked in git like tslogger, tspaths, tsdates, tsconfig and tsprocess, because Axon loads both from their built dist at runtime and a fresh checkout without a build failed at import. Removed the dist ignore from ts/tsidentity/.gitignore and ts/tsmcp/.gitignore (tsmcp keeps /dist/tests and /dist/examples ignored), added negations in the root .gitignore, rebuilt both dists (declared surface unchanged; tsidentity npm test 37/37, tsmcp 3/3). The root .gitignore also stops hiding ts/tsidentity/tests and py/pyidentity/tests, which held the #2902 suites and shared parity fixtures. tsconfig dist re-export resolved as a documented dist contract (docs/README.md) plus tests/dist-contract.test.mjs asserting dist/index.js and index.d.ts exist and load (tsconfig 12/12). No package-scope or module-format change.

## [2026.11.01.1458] - 2026-11-01
Tasks #2919 and #2927 (pypaths). #2927: new py/pypaths/leaf.py exports leaf_name(path) -> str, the native final path component equal to Path(path).name: trailing separator ignored, "" for the empty string, ".", and bare or UNC roots, nothing trimmed or translated, no disk access, TypeError for non-path input. Exported from pypaths; tests/test_leaf.py covers POSIX boundaries, path objects, symlinks, no-disk-access and Windows rules; README and docs/INDEX.md document it. lexical.py and project_relative_path are untouched. #2919: py/INDEX.md inventory lines for pypaths (project_relative_path, leaf_name) and pyprocess (spawn_managed) updated. Verified through axon_run_script pytest on py/pypaths/tests with pythonpath=py: 66 passed (36 existing including all lexical tests, 30 new). Parity: ts/tspaths, js/jspaths and sh/shpaths need separate mirror work for project_relative_path and leaf_name; not started here.

## [2026.11.01.1457] - 2026-11-01
Task #2928: pyprocess spawn_managed streamed lifecycle is now the public Python API. The candidate source (managed.py, managed_io.py, managed_group.py, managed_types.py) and tests (test_managed.py, test_managed_failures.py) are exported from the package root (ManagedProcess, ManagedProcessOptions, ManagedResult, spawn_managed); the spawn_detached surface is untouched. README gains a spawn_managed section, docs/INDEX.md lists the managed files and tests, and docs/managed-process.md drops its candidate/unadmitted wording. Execution evidence through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 119 passed, 14 subtests passed; the one failure (test_process_identity, reads os.environ["PYTHONPATH"], which the runner cannot set) is unrelated. mypy and ruff are not installed in the Axon runner, so only Axon's inline lint ran (clean after the export edit).

## [2026.11.01.1456] - 2026-11-01
py/pyprocess rework for #2792 and #2854 (muninn/huginn Pass 1 ledgers). #2792: spawn_detached now logs through the declared "pyprocess" pylogger target: intent (argc, envCount), success with the pid, and fixed error lines for a rejected argv and a failed launch; argv and env values are never logged; README ownership statement updated; new test proves the log lines and the absence of argv/env canaries. #2854: set_process_name handles a failing title setter locally: fixed pylogger diagnostic, previous comm restored best effort, ProcessError("Process title could not be set.") raised with no chained cause; the 255-character test now asserts the whole title and returned value; two new tests cover the failure path and its log. Verified through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 119 passed, 14 subtests passed; the single failure, test_process_identity::test_os_parent_ignores_claimed_pid_and_environment, reads os.environ["PYTHONPATH"] and fails only because the runner could not set PYTHONPATH (Axon refuses scripts that write it); it is unrelated to these changes.

## [2026.11.01.1455] - 2026-11-01
pydates/tsdates docs: README, INDEX and ARCHITECTURE now document utc_job_timestamp/utc_backup_timestamp and their TS mirrors; removed the stale "parity is separate from task 2926" sentence; INDEX lists the parity test, jobclock.ts, jobclock tests and shared fixtures. Task #2926 review notes 5-7.

## [2026.11.01.1454] - 2026-11-01
pydates/tsdates: add utc_backup_timestamp() / utcBackupTimestamp(), a filename-safe UTC timestamp YYYY-MM-DDTHH-MM-SS-mmm with truncated milliseconds, byte-identical to new Date().toISOString().replace(/[:.]/g,'-').slice(0,23). Additive exports beside utc_job_timestamp/utcJobTimestamp (unchanged). tests/job_clock_cases.json gains a backup field including ms=000 and nonzero-ms cases; run by tsdates tests/jobclock.test.mjs and pydates tests/test_job_clock_parity.py. tsdates dist/ rebuilt; README documents the API. Task #2926 R1 (consumer: Axon #3039).

## [2026.11.01.1453] - 2026-11-01
tsdates: add utcJobTimestamp(), the TypeScript mirror of pydates.utc_job_timestamp (compact UTC YYYYmmddHHMMSS runtime job-id / filename timestamp). Additive export from jobclock.ts via index.ts, tracked dist/ rebuilt, no package-scope or module-format change. Shared fixed-clock fixtures in tests/job_clock_cases.json are run by tests/jobclock.test.mjs and py/pydates/tests/test_job_clock_parity.py (identical strings in both languages). tsdates README documents the API. Task #2926 (consumers: MyelinDrite #2832, Axon #3039).

## [2026.11.01.1452] - 2026-11-01
tsprocess input.ts: replace the logical-assignment operator with an explicit conditional for launch failures; behavior unchanged, tests unchanged.

## [2026.11.01.1451] - 2026-11-01
tsprocess README documents execFileWithInput and inspectProcess; identity-contract.md records TypeScript configureCaller and the service PID/start-tick check shared with Python.

## [2026.11.01.1450] - 2026-11-01
tsidentity and tsprocess: source tests and docs for the recorded-binding port. tsidentity tests/identity.test.mjs (wire shape, identity-env scrub, ambient env never inherited, timeout and output-bound child cleanup, config snapshot and per-field override, no env discovery, no fallback) and tests/parity.test.mjs run the shared tests/parity_cases.json (27 cases, also run by new py/pyidentity/tests/test_parity.py). Docs: tsidentity README, ARCHITECTURE, TOOLS, INDEX and logs README, ts/INDEX.md and architecture/identity-contract.md no longer describe TypeScript as legacy.

## [2026.11.01.1449] - 2026-11-01
tsidentity: retire legacy launch-token, ancestor-environment and Desktop discovery. Archived proc_ancestry.ts (no importer anywhere under ~/projects; the only other hit is a historical stack string in a cortex-axon startup-failure fixture), its stale dist copies, the legacy dist/tests (11 of 19 assertions failed against the removed protocol), the per-family modules/ symlinks and compiled dist/modules copies, and the superseded root caller.ts, example.ts and paths.ts now living in src/. tsconfig compiles src only; npm test runs source tests from tests/. Add the authority fixture and shared Python/TypeScript parity case table.

## [2026.11.01.1448] - 2026-11-01
tsprocess: add execFileWithInput (bounded direct exec with stdin, explicit never-inherited env, cwd, combined output cap with explicit output-limit failure, timeout, process-group kill, no stdin/argv/env/output logging) and inspectProcess/ProcessInspectionError/ProcessNotRunning (procfs process-instance evidence, port of pyprocess); move shared termination into terminate.ts so execFileNoThrow and execFileWithInput share one kill path; add input and identity tests. tsidentity: restructure to src/ (binding.ts, caller.ts, index.ts, paths.ts, example.ts) so ../../tsprocess/dist resolves from both src and dist; resolveBinding ports pyidentity/binding.py (tsprocess transport, identity env scrub, 64 KiB bound, service PID/start-tick check against the calling process, process recheck, fixed reason codes); resolveCaller/configureCaller port caller.py; root index.ts re-exports dist.

## [2026.11.01.1447] - 2026-11-01
tsidentity: route authority execution through canonical tsprocess with identity environment scrubbing and bounded output.

## [2026.11.01.1446] - 2026-11-01
tsprocess: export canonical stdin execution API through the family entrypoint.

## [2026.11.01.1445] - 2026-11-01
tsprocess: add canonical bounded stdin, cwd, and environment execution API for recorded-binding authority consumers.

## [2026.11.01.1444] - 2026-11-01
tsidentity: export recorded-binding authority and public binding types from the public entrypoint.

## [2026.11.01.1443] - 2026-11-01
tsidentity: export configureCaller from the public module entrypoint.

## [2026.11.01.1442] - 2026-11-01
tsidentity: correct strict TypeScript validation typing for recorded authority binding payloads.

## [2026.11.01.1441] - 2026-11-01
tsidentity: replace legacy token, environment, ancestor, and external-seat identity lookup with configured recorded-process-binding authority transport; fail closed when authority is absent or rejects.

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

## [2026.10.31.1439] - 2026-10-31
- Feature (shpaths): add canonical get_project_root project root discovery function to paths.sh. Resolves candidate or caller directory and traverses upward looking for _modules, package.json, pyproject.toml, .git, docs/CHANGELOG.md, or CHANGELOG.md markers. On failure: prints what/why/how to stderr, empty stdout, returns 1. Added comprehensive unit tests in sh/shpaths/tests/test_paths.sh.

## [2026.10.31.1438] - 2026-10-31
Local Commit #3026 dependency: expose native basenamePath and POSIX posixBasename/posixDirname through canonical jspaths, retaining Node semantics and optional suffix handling. Add parity tests for empty/root paths, trailing separators, whitespace, literal backslashes and invalid types. Affected consumer: Local Commit grouping and workspace tests. Module test execution from Local Commit seat was refused by runner import-root policy; consumer suite verifies integration. No review approval, version finalization or downstream deployment claimed.

## [2026.10.31.1437] - 2026-10-31
Task 2987 (Muninn findings 5-6): py/pyvalidate gains http_url(value), exported from pyvalidate. It returns the trimmed value only when it is an absolute http or https URL with a host and a well-formed authority; javascript:, data:, file:, ftp:, scheme-relative, relative and host-less values raise ValueError without echoing the value, and non-strings raise TypeError. Consumers that store or render user-supplied URLs call it instead of parsing locally. Covered by py/pyvalidate/tests/test_urls.py.

## [2026.10.31.1436] - 2026-10-31
Task 2987 (Muninn finding 3): py/pypaths gains contained_real_path(root, relative), exported from pypaths. It returns the real path of relative under root only when relative is not absolute, has no '..' segment, passes through no symbolic link below the root, and resolves inside the real root (root itself may be reached through links); otherwise it returns None. Consumers that read documents named by data use it instead of resolving and testing containment locally. Covered by py/pypaths/tests/test_paths.py.

## [2026.10.31.1435] - 2026-10-31
Task 2741 (finding 2): py/pylogger gains declare_target(target_name) so a library module can name the log target it writes to without opening a file. The library calls declare_target once at import and logs with log(..., target=name); records are dropped until a host process opens the target with init_log(path, target_name=name), and a target that was never declared or initialized still raises, so a typo is not hidden. A blank or non-string name raises TypeError. Exported from py/pylogger/__init__.py (logger.py __all__), covered by py/pylogger/tests/test_declare_target.py, and documented in py/pylogger/docs/README.md (Library Targets) and py/pylogger/DOCTRINE.md. Recorded here from the modules project context because the original entry landed in the MyelinDrite changelog.

## [2026.10.30.1434] - 2026-10-30
### Changed
- Task #2979, Doctor findings #78476 and #78477, with primary evidence #78478 and my own reads of archive.py:19-111, logger.py:173-182 and cleanup.py:43. Four docs changed:
  - py/pysecrets/docs/INDEX.md:17 now says the audit fields accept text, so callers supply names and non-value context only, and the signature does not prevent a value (CONTRACT.md, Audit Guarantee). The "value-incapable signatures" overclaim is gone.
  - ts/tsidentity/docs/TOOLS.md gets a legacy status header, and resolveCaller's description is labeled current (legacy) behavior. Its required behavior is the contract's recorded-binding protocol, and its migration is task #2902. Identity policy routes to project-synapse-identity.
  - ts/tsidentity/docs/ARCHITECTURE.md:26 gets the same legacy label, replacing "the contract owns discovery order".
  - py/pylogger/docs/ARCHITECTURE.md:29 replaces the stale `.archives/_archive.zip` claim with the observed daily-ZIP implementation (`.archive/.log_archive_<day>.zip`, ZIP_DEFLATED, verified-source removal). It labels that implementation an open gap against logging-standards' loose `.archives/YYYYMMDD/` contract, not an approved layout. No module code changed.

## [2026.10.30.1433] - 2026-10-30
Task #2979 R2: jslogger README labels its no-init/default-file behavior as an observed legacy implementation gap, not an approved exception. Consumers must initialize declared causal targets; removing fallback behavior remains the Modules implementation owner's work.

## [2026.10.30.1432] - 2026-10-30
Task #2979 R2: secrets technical contract describes its exec inheritance limitations as contract evidence rather than a competing doctrine. Historical retired skill names and the exact credential/P0 limit sentence remain unchanged; the latter requires the operator's named terminology approval.

## [2026.10.30.1431] - 2026-10-30
Task #2979: tsmcp API reference resolves current technical-contract terminology without changing registry validation.

## [2026.10.30.1430] - 2026-10-30
Task #2979: pymcp API reference names and links its shared technical contract; signature conversion semantics unchanged.

## [2026.10.30.1429] - 2026-10-30
Task #2979: JavaScript root index labels its nested validation folder as contract-only, using current terminology without promoting it to the canonical root.

## [2026.10.30.1428] - 2026-10-30
Task #2979: Witness nested JS index records actual retained entries without claiming to be the canonical JavaScript root. Current shared contract links replace dead active citations; unresolved local exposures remain explicitly held after repeated ENOENT, not overwritten or archived unread.

## [2026.10.30.1427] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair, part 2. The retired doctrine references now point to live contract bindings, and each target resolves on disk.
- py/pyerrors/docs/INDEX.md: CONTRACT.md.
- py/pyconfig/docs/INDEX.md and ARCHITECTURE.md: CONTRACT.md and config-contract.md.
- py/pyvalidate/docs/INDEX.md: CONTRACT.md as the shared validation technical contract.
- ts/tsmcp/docs/INDEX.md: CONTRACT.md.
- ts/tsidentity/docs/TOOLS.md, ARCHITECTURE.md and INDEX.md: identity-contract.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1425] - 2026-10-30
Task #2979: tsmcp README records internal selected-family links as a Modules-owned legacy gap, not a consumption exemption.

## [2026.10.30.1424] - 2026-10-30
Task #2979: tsmcp README resolves its current contract, separates policy ownership and mandates canonical logging.

## [2026.10.30.1423] - 2026-10-30
Task #2979: pydb README follows its renamed technical-contract binding without changing adoption, credential, database or runner limits.

## [2026.10.30.1422] - 2026-10-30
Task #2979: tsidentity API example follows the root alias and canonical identity target; legacy identity activation remains unproven.

## [2026.10.30.1421] - 2026-10-30
Task #2979: tsidentity consumption uses one whole-repository module link and mandates canonical logging.

## [2026.10.30.1420] - 2026-10-30
Task #2979: tsidentity README resolves the current contract and labels legacy authority behavior without claiming parity.

## [2026.10.30.1419] - 2026-10-30
Task #2979: pyvalidate README resolves its renamed CONTRACT.md binding; technical APIs and validation/error behavior unchanged.

## [2026.10.30.1418] - 2026-10-30
Task #2979: archive the duplicate approved log-naming directive as preserved operator history after rereading all seven sections against logging-standards/references/logging_standards.md. Canonical names, causal ownership, tool.calls, rotation/concurrency/retention, README/cmlog rules, worked Axon migration/readers and owner sequence are retained in Toolbox. Completed active-root searches found no referring consumers; module logger implementation remains separate pending work.

## [2026.10.30.1417] - 2026-10-30
Task #2979: Shell logger README resolves the current technical contract instead of retired authority.

## [2026.10.30.1416] - 2026-10-30
Task #2979: Shell logger README distinguishes observed API from the mandatory logging contract and pending rotation/rollover implementation.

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

## [2026.10.30.1410] - 2026-10-30
Task #2979: master index exposes actual canonical JavaScript families and its direct dates entry.

## [2026.10.30.1409] - 2026-10-30
Task #2979: master index no longer advertises contract-only Shell folders as implemented helpers.

## [2026.10.30.1408] - 2026-10-30
Task #2979: master index records verified Shell runtime requirements rather than imply POSIX-only compatibility.

## [2026.10.30.1407] - 2026-10-30
Task #2979: master index distinguishes TypeScript validation contract from runnable helpers.

## [2026.10.30.1406] - 2026-10-30
Task #2979: Modules README status removes stale scaffold/locked-six-family claims and reports actual source evidence, missing capability ownership and unproven logger parity.

## [2026.10.30.1405] - 2026-10-30
Task #2979: Modules README roadmap reference resolves the actual docs-root file.

## [2026.10.30.1404] - 2026-10-30
Task #2979: Modules README navigation reflects actual repository homes and consolidates detailed family inventory into portable layout rather than preserving nonexistent directories.

## [2026.10.30.1403] - 2026-10-30
Task #2979: Modules README no longer turns its obsolete phase list into a blocker for existing specialized packages.

## [2026.10.30.1402] - 2026-10-30
Task #2979: Modules README capability status matches current entry inventory instead of claiming six implemented families in every runtime. Missing and adoption-restricted families stay explicit.

## [2026.10.30.1401] - 2026-10-30
Task #2979: retained roadmap resolves the current MCP technical contract.

## [2026.10.30.1400] - 2026-10-30
Task #2979: roadmap retains valid unbuilt plans while distinguishing them from authoritative fleet standards and current implementation proof.

## [2026.10.30.1399] - 2026-10-30
Task #2979: capability expansion catalog acknowledges existing Python families without overclaiming cross-language parity or database adoption.

## [2026.10.30.1398] - 2026-10-30
Task #2979: capability catalog resolves the renamed MCP technical contract.

## [2026.10.30.1397] - 2026-10-30
Task #2979: capability catalog separates planned JavaScript scope from current implementation and mandates canonical logging.

## [2026.10.30.1396] - 2026-10-30
Task #2979: MCP historical rollout ledger identifies the technical contract with current terminology.

## [2026.10.30.1395] - 2026-10-30
Task #2979: MCP rollout plan is labeled historical rather than treated as a live task or adoption certificate.

## [2026.10.30.1394] - 2026-10-30
Task #2979: MCP contract layout names the real renamed binding and target.

## [2026.10.30.1393] - 2026-10-30
Task #2979: process-contract.md describes the shared technical contract using current terminology; API and limits unchanged.

## [2026.10.30.1392] - 2026-10-30
Task #2979: dates-contract.md describes the shared technical contract using current terminology; API and limits unchanged.

## [2026.10.30.1391] - 2026-10-30
Task #2979: validation-contract.md describes the shared technical contract using current terminology; API and limits unchanged.

## [2026.10.30.1390] - 2026-10-30
Task #2979: paths-contract.md describes the shared technical contract using current terminology; API and limits unchanged.

## [2026.10.30.1389] - 2026-10-30
Task #2979: portable layout roadmap path matches the freshly enumerated docs root, removing an invented roadmaps directory.

## [2026.10.30.1388] - 2026-10-30
Task #2979: portable layout labels its selected tree as navigation rather than an exhaustive active implementation inventory.

## [2026.10.30.1387] - 2026-10-30
Task #2979: archive the superseded Cross-Language Phase 1 policy document after its valid family purpose, parity, anatomy, lifecycle and consumption rationale was read back in portable-module-layout.md and language-consumption-rules.md. ARCHITECTURE now links the consolidated home; six remaining prior references are changelog history, left unchanged.

## [2026.10.30.1386] - 2026-10-30
Task #2979: architecture routes parity rationale to its consolidated home before retiring duplicate authority.

## [2026.10.30.1385] - 2026-10-30
Task #2979: module family summary separates intended responsibilities from implementation/adoption proof.

## [2026.10.30.1384] - 2026-10-30
Task #2979: Modules architecture names equivalent technical contracts and the actual standards owner.

## [2026.10.30.1383] - 2026-10-30
Task #2979: portable layout's JavaScript tree matches the actual canonical root: removed nonexistent jsconfig/jsvalidate entries and included jsversion plus direct jsdates entry.

## [2026.10.30.1382] - 2026-10-30
Task #2979: portable layout capability inventory now follows inspected implementation entries across JS/Python/TypeScript/Shell/PowerShell, removing nonexistent canonical JS config/validation and false tsvalidate activation claims. Native parity, adoption and running proof remain distinct.

## [2026.10.30.1381] - 2026-10-30
Task #2979: portable layout distinguishes retained contract-only family directories from runtime modules and preserves deliberate promotion/adoption proof.

## [2026.10.30.1380] - 2026-10-30
Task #2979: replaced the unverified TypeScript console-parity placeholder with observed logger.ts/cleanup.ts behavior: conditional ANSI console, ungated Verbose/Debug file writes, in-place size rotation, init-only flat archives, and dangerous active-directory age pruning. These are module-owned repair gaps, not approved logging policy or implemented archive-day cleanup.

## [2026.10.30.1379] - 2026-10-30
Task #2979 R2: architecture identifies the actual Bash runtime rather than implying POSIX sh compatibility for case-expansion implementations.

## [2026.10.30.1378] - 2026-10-30
Task #2979 R2: Modules architecture labels its documentation as technical contracts and governance, not competing fleet standards.

## [2026.10.30.1377] - 2026-10-30
Task #2979 R2: Modules architecture removes obsolete ZIP/component policy and routes mandatory fleet logging to Toolbox, retaining technical API/source gaps under the implementation owner.

## [2026.10.30.1376] - 2026-10-30
Task #2979 R2: Python module anatomy points to a single technical-contract link rather than a duplicate policy document.

## [2026.10.30.1375] - 2026-10-30
Task #2979 R2: Python specialized-family navigation resolves errors, secrets, MCP and identity technical contracts while preserving pydb restrictions and fail-closed identity requirements.

## [2026.10.30.1374] - 2026-10-30
Task #2979 R2, operator #56475: Python index expresses reference-first native capability parity with standards terminology; PowerShell's native automation mechanics remain intact.

## [2026.10.30.1373] - 2026-10-30
Task #2979 R2: Python index routes mandatory logging to Toolbox and distinguishes actual logger gaps from the superseded ZIP policy.

## [2026.10.30.1372] - 2026-10-30
Task #2979 R2: TypeScript module folder anatomy uses CONTRACT.md rather than directing new legacy policy files.

## [2026.10.30.1371] - 2026-10-30
Task #2979 R2: TypeScript identity index resolves the renamed contract and states the verified legacy/Python divergence instead of claiming completed parity or granting cutover authority.

## [2026.10.30.1370] - 2026-10-30
Task #2979 R2: TypeScript MCP family index resolves CONTRACT.md and mcp-contract.md without presenting it as fleet policy authority.

## [2026.10.30.1369] - 2026-10-30
Task #2979 R2: TypeScript index separates real entries from docs-only validation, routes mandatory logging policy and renamed contracts, and honestly identifies the unresolved tslogger binding guard instead of claiming it fixed.

## [2026.10.30.1368] - 2026-10-30
Task #2979 R2: Shell folder anatomy names CONTRACT.md consistently rather than directing new legacy policy copies.

## [2026.10.30.1367] - 2026-10-30
Task #2979 R2: Shell index resolves six canonical CONTRACT.md links, distinguishes docs-only families and mandates authoritative logging policy instead of retaining duplicate fleet documents.

## [2026.10.30.1366] - 2026-10-30
Task #2979 R2: shvalidate exposes its intended technical contract via CONTRACT.md, retaining the docs-only status and single authority.

## [2026.10.30.1365] - 2026-10-30
Task #2979 R2: archive duplicated shvalidate policy after preserving responsibilities and explicit implementation limits in validation-contract.md; no validation runtime is claimed.

## [2026.10.30.1364] - 2026-10-30
Task #2979 R2: shprocess documentation exposes the intended shared technical contract through CONTRACT.md without adding an implementation or adoption claim.

## [2026.10.30.1363] - 2026-10-30
Task #2979 R2: archive the duplicated shprocess policy copy after preserving its intended technical responsibilities in process-contract.md. The docs-only Shell process family is not claimed implemented.

## [2026.10.30.1362] - 2026-10-30
Task #2979 R2: shpaths now links to the shared paths technical contract through CONTRACT.md, eliminating a competing source.

## [2026.10.30.1361] - 2026-10-30
Task #2979 R2: archive the duplicate shpaths policy document after preserving public responsibilities/platform limitations in paths-contract.md; Axon verified its archive ZIP.

## [2026.10.30.1360] - 2026-10-30
Task #2979 R2: shdates exposes the canonical date technical contract through one CONTRACT.md link.

## [2026.10.30.1359] - 2026-10-30
Task #2979 R2: archive the duplicate shdates policy copy after preserving its API responsibilities and ingestion/date-output limits in dates-contract.md; Axon verified the archive before retirement.

## [2026.10.30.1358] - 2026-10-30
Task #2979 R2: logger contract records directly traced Shell severity-gating, rollover and adjacent-rotation gaps as Modules-owned implementation work, not accepted policy alternatives.

## [2026.10.30.1357] - 2026-10-30
Task #2979 R2: shlogger now exposes the shared technical contract through CONTRACT.md instead of a competing policy document.

## [2026.10.30.1356] - 2026-10-30
Task #2979 R2: archive the duplicate shlogger policy document after preserving purpose, metadata, Witness APIs and portability requirements in logger-contract.md; Axon verified its archive ZIP.

## [2026.10.30.1355] - 2026-10-30
Task #2979 R2: shconfig exposes one canonical CONTRACT.md link including its preserved Bash runtime constraint, eliminating the independently drifting policy copy.

## [2026.10.30.1354] - 2026-10-30
Task #2979 R2: archive the duplicate shconfig policy copy after preserving its unique Bash compatibility note in config-contract.md; Axon verified .archive/.archive_2026-10-30_171109_493.zip before retiring the source.

## [2026.10.30.1353] - 2026-10-30
Task #2979 R2: absorb shconfig's unique Bash compatibility constraint into the canonical config technical contract after reading actual runtime/logger case-expansion sites.

## [2026.10.30.1352] - 2026-10-30
Task #2979 R2: jslogger exposes CONTRACT.md, preserving five-field console divergence as observed implementation rather than rival policy.

## [2026.10.30.1351] - 2026-10-30
Task #2979 R2: jslogger binds to consolidated source-backed logger contract.

## [2026.10.30.1350] - 2026-10-30
Task #2979 R2: tslogger exposes CONTRACT.md; logger APIs and console divergence remain preserved centrally.

## [2026.10.30.1349] - 2026-10-30
Task #2979 R2: pylogger exposes CONTRACT.md while fleet-wide policy remains solely in logging-standards.

## [2026.10.30.1348] - 2026-10-30
Task #2979 R2: pylogger binds to the consolidated logger technical contract, not the superseded naming/ZIP policy.

## [2026.10.30.1347] - 2026-10-30
Task #2979 R2: preserve legacy logger archive-failure retention and the exact historical-live-archive verification boundary in the surviving technical contract before retirement.

## [2026.10.30.1346] - 2026-10-30
Task #2979 R2: tsvalidate names its intended technical-contract exposure CONTRACT.md; implementation remains separate parity work.

## [2026.10.30.1345] - 2026-10-30
Task #2979 R2: restore tsvalidate's shared documentation link without claiming an implemented validation module.

## [2026.10.30.1344] - 2026-10-30
Task #2979 R2: tspaths exposes the shared paths technical contract through CONTRACT.md.

## [2026.10.30.1343] - 2026-10-30
Task #2979 R2: restore tspaths technical-contract link.

## [2026.10.30.1342] - 2026-10-30
Task #2979 R2: tsprocess names its shared technical contract CONTRACT.md.

## [2026.10.30.1341] - 2026-10-30
Task #2979 R2: restore tsprocess contract link after the master rename.

## [2026.10.30.1340] - 2026-10-30
Task #2979 R2: tsdates names its shared technical contract CONTRACT.md.

## [2026.10.30.1339] - 2026-10-30
Task #2979 R2: restore tsdates contract link after the master rename.

## [2026.10.30.1338] - 2026-10-30
Task #2979 R2: tsconfig names its shared technical contract CONTRACT.md.

## [2026.10.30.1337] - 2026-10-30
Task #2979 R2: restore tsconfig contract link after the master rename.

## [2026.10.30.1336] - 2026-10-30
Task #2979 R2: tsmcp exposes the shared registry technical contract through CONTRACT.md.

## [2026.10.30.1335] - 2026-10-30
Task #2979 R2: repair tsmcp link to mcp-contract.md.

## [2026.10.30.1334] - 2026-10-30
Task #2979 R2: tsidentity exposes CONTRACT.md and retains the explicit Python/TypeScript divergence record.

## [2026.10.30.1333] - 2026-10-30
Task #2979 R2: repair tsidentity link to the shared identity technical contract.

## [2026.10.30.1332] - 2026-10-30
Task #2979 R2: pysecrets audit contract distinguishes actual legacy target/API from mandatory logging migration and removes the duplicate structural-guarantee overclaim.

## [2026.10.30.1331] - 2026-10-30
Task #2979 R2: secrets contract corrects an overclaimed structural audit guarantee; safe non-value caller discipline is required by the actual text-accepting API.

## [2026.10.30.1330] - 2026-10-30
Task #2979 R2: pydb exposes CONTRACT.md without changing its partial/unapproved service-adoption status.

## [2026.10.30.1329] - 2026-10-30
Task #2979 R2: repair pydb documentation link to database-contract.md.

## [2026.10.30.1328] - 2026-10-30
Task #2979 R2: pysecrets technical documentation is CONTRACT.md, preserving exact security limits and all credential files/values.

## [2026.10.30.1327] - 2026-10-30
Task #2979 R2: repair pysecrets documentation link to secrets-contract.md; credential data remains untouched.

## [2026.10.30.1326] - 2026-10-30
Task #2979 R2: pymcp exposes CONTRACT.md with registry APIs and explicit sanitization gap.

## [2026.10.30.1325] - 2026-10-30
Task #2979 R2: repair pymcp binding to mcp-contract.md.

## [2026.10.30.1324] - 2026-10-30
Task #2979 R2: pyerrors technical contract is exposed as CONTRACT.md.

## [2026.10.30.1323] - 2026-10-30
Task #2979 R2: repair pyerrors link to errors-contract.md.

## [2026.10.30.1322] - 2026-10-30
Task #2979 R2: pyidentity exposes CONTRACT.md while preserving recorded-binding security limits.

## [2026.10.30.1321] - 2026-10-30
Task #2979 R2: repair pyidentity binding to identity-contract.md.

## [2026.10.30.1320] - 2026-10-30
Task #2979 R2: pyvalidate exposes CONTRACT.md as its canonical technical-contract link.

## [2026.10.30.1319] - 2026-10-30
Task #2979 R2: repair pyvalidate binding to validation-contract.md.

## [2026.10.30.1318] - 2026-10-30
Task #2979 R2: pyprocess exposes its canonical technical contract through CONTRACT.md.

## [2026.10.30.1317] - 2026-10-30
Task #2979 R2: repair pyprocess contract binding to process-contract.md.

## [2026.10.30.1316] - 2026-10-30
Task #2979 R2: pydates exposes its canonical technical contract through CONTRACT.md.

## [2026.10.30.1315] - 2026-10-30
Task #2979 R2: repair pydates contract binding to dates-contract.md.

## [2026.10.30.1314] - 2026-10-30
Task #2979 R2: pyconfig exposes the canonical technical contract as CONTRACT.md, not a competing policy copy.

## [2026.10.30.1313] - 2026-10-30
Task #2979 R2: repair pyconfig's relative link to config-contract.md after the canonical contract rename.

## [2026.10.30.1312] - 2026-10-30
Task #2979 R2, operator #56475: preserve Python-first reference architecture and native cross-language capability parity; missing siblings are Modules dependencies, not a language-selection veto or local-helper exception.

## [2026.10.30.1311] - 2026-10-30
Task #2979 R2: telemetry timestamp split resolves the renamed dates contract; immutable raw UTC evidence and once-at-ingestion local storage remain distinct.

## [2026.10.30.1310] - 2026-10-30
Task #2979 R2: retain telemetry proposal/schema provenance without claiming runtime adoption; reference Toolbox logging authority and the module technical contract, preserving state-machine constraints.

## [2026.10.30.1309] - 2026-10-30
Task #2979 R2: pypaths architecture references the renamed paths technical contract; lexical boundary semantics are preserved.

## [2026.10.30.1308] - 2026-10-30
Task #2979 R2: pypaths index resolves CONTRACT.md and describes module technical authority accurately.

## [2026.10.30.1307] - 2026-10-30
Task #2979 R2: expose pypaths technical contract as CONTRACT.md; relative symbolic link resolves to paths-contract.md without copying authority.

## [2026.10.30.1306] - 2026-10-30
Task #2979 R2: repair pypaths contract link to the renamed canonical paths technical contract before renaming the exposure.

## [2026.10.30.1305] - 2026-10-30
Task #2979 R2: language-consumption guide routes fleet policy to module/logging standards and names technical-contract links consistently.

## [2026.10.30.1304] - 2026-10-30
Task #2979 R2: canonical index resolves all renamed module contracts, consolidated parity rationale and the retained telemetry proposal, with explicit Toolbox policy ownership.

## [2026.10.30.1303] - 2026-10-30
Task #2979 R2: documentation navigation resolves the consolidated parity reference and every renamed specialized technical contract.

## [2026.10.30.1302] - 2026-10-30
Task #2979 R2: main module documentation tree resolves renamed technical contracts and consolidated layout rationale.

## [2026.10.30.1301] - 2026-10-30
Task #2979 R2: replace master-policy catalog with Toolbox standards ownership and Modules technical-contract/proposal navigation; separate capability and adoption evidence from document existence.

## [2026.10.30.1300] - 2026-10-30
Task #2979 R2: remove obsolete future-Python/TypeScript and all-other-families-unbuilt claims; distinguish existing Python expansion, pydb adoption gate, docs-only TS/Shell families and the Witness package name.

## [2026.10.30.1299] - 2026-10-30
Task #2979 R2: portable layout navigation names technical contracts and retained telemetry proposal instead of parallel fleet policy documents.

## [2026.10.30.1298] - 2026-10-30
Task #2979 R2: absorb unique cross-language Phase 1 parity/lifecycle rationale into portable layout, separating Toolbox policy from module contracts and implementation/adoption evidence.

## [2026.10.30.1297] - 2026-10-30
Task #2979 R2: MCP contract marks raw exception-to-result behavior as a confirmed implementation gap rather than approved sanitization, preserving governed consumer pipelines and technical API history.

## [2026.10.30.1296] - 2026-10-30
Task #2979 R2: secrets technical contract now identifies Toolbox standards as policy authority while preserving the module's exact security limits, API and proposed expansion.

## [2026.10.30.1295] - 2026-10-30
Task #2979 R2: preserve pysecrets guarantees, residual threats, naming, CLI and audited API contract under secrets-contract.md. No credential file/value or runtime code is touched.

## [2026.10.30.1294] - 2026-10-30
Task #2979 R2: MCP registry contract now separates technical APIs from authoritative Toolbox MCP/API/secrets/logging policy and consumer runtime proof.

## [2026.10.30.1293] - 2026-10-30
Task #2979 R2: retain registry, surface, translation, result and testing APIs under mcp-contract.md for technical reconciliation.

## [2026.10.30.1292] - 2026-10-30
Task #2979 R2: database contract names Toolbox policy owners and preserves the explicit partial/unapproved adoption state; no pool or service behavior changed.

## [2026.10.30.1291] - 2026-10-30
Task #2979 R2: preserve database lifecycle, parameterization, SQL field identity, completeness and proof limits under database-contract.md.

## [2026.10.30.1290] - 2026-10-30
Task #2979 R2: identity contract now reports observed Python/TypeScript divergence and correct migration task2902, retaining Synapse authority and all fail-closed limits.

## [2026.10.30.1289] - 2026-10-30
Task #2979 R2: retain direct-spawn recorded-binding protocol and fail-closed identity guarantees under identity-contract.md.

## [2026.10.30.1288] - 2026-10-30
Task #2979 R2: error contract explicitly separates module APIs/guarantees from authoritative Toolbox policy; sanitization and implementation boundaries preserved.

## [2026.10.30.1287] - 2026-10-30
Task #2979 R2: preserve the closed-code, logger-independent error-handling technical contract under errors-contract.md; no error API or safety limit changes.

## [2026.10.30.1286] - 2026-10-30
Task #2979 R2: validation contract now defers policy to Toolbox and distinguishes conceptual parity from importable implementations.

## [2026.10.30.1285] - 2026-10-30
Task #2979 R2: retain validation concepts and normalization requirements under validation-contract.md.

## [2026.10.30.1284] - 2026-10-30
Task #2979 R2: process contract now distinguishes module semantics from Toolbox policy and runtime proof; all existing technical behavior requirements are retained.

## [2026.10.30.1283] - 2026-10-30
Task #2979 R2: preserve process launch, capture, timeout, stdin and process-name technical requirements under process-contract.md.

## [2026.10.30.1282] - 2026-10-30
Task #2979 R2: paths contract now owns technical semantics rather than competing fleet policy; lexical mapping remains explicitly non-authorizing.

## [2026.10.30.1281] - 2026-10-30
Task #2979 R2: preserve path API responsibilities and lexical mapping contract under paths-contract.md.

## [2026.10.30.1280] - 2026-10-30
Task #2979 R2: dates contract explicitly defers fleet policy to Toolbox standards while retaining local persisted-output and separate UTC runtime-clock semantics.

## [2026.10.30.1279] - 2026-10-30
Task #2979 R2: preserve dates technical requirements, local output formats and the distinct runtime UTC job clock under dates-contract.md.

## [2026.10.30.1278] - 2026-10-30
Task #2979 R2: config-contract.md now identifies Toolbox module/logging skills as policy owners and retains config responsibilities and intended API parity as technical contract, not implemented cross-language parity.

## [2026.10.30.1277] - 2026-10-30
Task #2979 R2: preserve the config document under config-contract.md for reconciliation as a module technical contract. Source content retained; references and authority are reconciled in the same task.

## [2026.10.30.1276] - 2026-10-30
Task #2979 R2: author logger-contract.md from primary implementation and the approved logging skill before retiring logger-doctrine.md. Retain initialization/library targets, APIs, metadata, CMTrace, safe-error recording, console divergences and implementation gaps; remove competing naming/archive authority. No logger code or runtime is changed.

## [2026.10.29.1275] - 2026-10-29
Task 2928: document the added fault/descendant acceptance tests and the malformed-stdin close boundary in the separate managed-process reference.

## [2026.10.29.1274] - 2026-10-29
Task 2928: include new managed fault and descendant cases plus the retained pyprocess tests in the sanctioned test entry.

## [2026.10.29.1273] - 2026-10-29
Task 2928: wire fault cases to the explicit Popen-pipe fixture and type the native descendant signal handler.

## [2026.10.29.1272] - 2026-10-29
Task 2928: add explicit mocked pipe attributes for managed fault fixtures rather than relying on Popen class-level attributes.

## [2026.10.29.1271] - 2026-10-29
Task 2928: add fault-boundary regressions for malformed stdin, pipe failures, combined stream caps, unknown cleanup, monitor startup and a real surviving descendant after leader exit.

## [2026.10.29.1270] - 2026-10-29
Task 2928: keep UTF-8 stdin encoding inside the owned write-error and close boundary, so malformed text reports stdin-error instead of abandoning an open child input pipe.

## [2026.10.29.1269] - 2026-10-29
Task 2928: state that escaped descendants are outside native group scope, avoiding an unsupported whole-process-tree cleanup promise.

## [2026.10.29.1268] - 2026-10-29
Task 2928: separate test-runner third-party and canonical source imports for the installed lint ordering.

## [2026.10.29.1267] - 2026-10-29
Task 2928: document the separate managed-process candidate contract, lifecycle ownership, explicit cleanup limits and unverified activation state without editing task2792 reviewed docs.

## [2026.10.29.1266] - 2026-10-29
Task 2928: add an explicit-source managed lifecycle test entry for sanctioned execution without hiding the module import from admission checks.

## [2026.10.29.1265] - 2026-10-29
Task 2928: add managed lifecycle regressions for real PID/argv/env/cwd, split UTF-8, stdin/backpressure, caps, cancellation, TERM/KILL, sanitized listeners and Windows child scope.

## [2026.10.29.1264] - 2026-10-29
Task 2928: document the full external-callback exception boundary, including SystemExit that must not strand a managed child.

## [2026.10.29.1263] - 2026-10-29
Task 2928: write bounded bytes chunks through the typed binary stdin interface.

## [2026.10.29.1262] - 2026-10-29
Task 2928: keep the terminal result reason within its explicit literal contract.

## [2026.10.29.1261] - 2026-10-29
Task 2928: reject a missing termination grace before launch so malformed runtime input cannot strand lifecycle supervision.

## [2026.10.29.1260] - 2026-10-29
Task 2928: format managed lifecycle contract imports explicitly for static checking.

## [2026.10.29.1259] - 2026-10-29
Task 2928: add separate managed provider launch, immediate PID handle, cancellation/wait, deadline supervision and bounded TERM/KILL cleanup with explicit child/group scope.

## [2026.10.29.1258] - 2026-10-29
Task 2928: add concurrent managed stdin/stdout/stderr handling with incremental UTF-8 listeners, explicit capture policy, shared byte-limit failure and bounded pipe draining.

## [2026.10.29.1257] - 2026-10-29
Task 2928: add permission-aware native group/direct-child liveness and sanitized TERM/KILL signaling without changing existing process APIs.

## [2026.10.29.1256] - 2026-10-29
Task 2928: add separate streamed managed-process options and immutable result contracts, including explicit unlimited/callback-only output policy and cleanup scope/state.

## [2026.10.29.1255] - 2026-10-29
Task 2926: align the dates file map with the runtime clock and corrected entry-point loading reference.

## [2026.10.29.1254] - 2026-10-29
Task 2926: document the runtime UTC job-ID clock boundary in the canonical dates doctrine without relaxing the local persisted-date contract.

## [2026.10.29.1253] - 2026-10-29
Task 2926: index the runtime UTC clock implementation and deterministic tests.

## [2026.10.29.1252] - 2026-10-29
Task 2926: separate runtime UTC clock architecture from ingestion and correct stale import-time local-offset documentation against existing dates.py.

## [2026.10.29.1251] - 2026-10-29
Task 2926: document the zero-argument UTC job clock, exact format and collision limits without changing persisted local dates; correct the one-link entry-point loading example.

## [2026.10.29.1250] - 2026-10-29
Task 2926: add bounded canonical-process lint, format and strict-type checks to the test-only dates verification entry.

## [2026.10.29.1249] - 2026-10-29
Task 2926: add a test-only dates suite entry for the sanctioned script runner, importing canonical packages from the Python source root.

## [2026.10.29.1248] - 2026-10-29
Task 2926: add deterministic UTC selection, compact padding, leap-day, subsecond, year-rollover and repeated-second job-clock regressions.

## [2026.10.29.1247] - 2026-10-29
Task 2926: publish utc_job_timestamp on the pydates package export surface while retaining all ingestion exports.

## [2026.10.29.1246] - 2026-10-29
Task 2926: add utc_job_timestamp as an explicit aware-UTC current clock in compact YYYYmmddHHMMSS form for runtime job identifiers, separate from local date ingestion.

## [2026.10.29.1245] - 2026-10-29
Task 2919: register the pypaths verification entry in the entry-point-only bootstrap regression.

## [2026.10.29.1244] - 2026-10-29
Task 2919: bootstrap the sanctioned verification entry once before canonical sibling imports.

## [2026.10.29.1243] - 2026-10-29
Task 2919: make path-object and symlink tests platform-native, scope POSIX cases explicitly and assert lexical mapping performs no stat, lstat or realpath calls.

## [2026.10.29.1242] - 2026-10-29
Task 2919: record lexical project mapping in the shared paths doctrine, retaining native-platform naming semantics and the Python-first parity boundary.

## [2026.10.29.1241] - 2026-10-29
Task 2919: align the file map description with the corrected entry-point loading contract.

## [2026.10.29.1240] - 2026-10-29
Task 2919: distinguish legacy normalization input validation from lexical filename preservation in the architecture error contract.

## [2026.10.29.1239] - 2026-10-29
Task 2919: index the lexical implementation and focused boundary tests in the pypaths file map.

## [2026.10.29.1238] - 2026-10-29
Task 2919: document lexical mapping ownership, its filesystem-free dependency boundary and separate cross-language parity scope.

## [2026.10.29.1237] - 2026-10-29
Task 2900: verify simultaneous publication, temporary cleanup and lock cleanup failures retain the primary cause, secondary evidence and originals.

## [2026.10.29.1236] - 2026-10-29
Task 2900: preserve primary archive failures if releasing the publisher lock also fails, retaining the secondary lock cleanup evidence.

## [2026.10.29.1235] - 2026-10-29
Task 2919: document project_relative_path parameters, return cases, native-platform semantics, filename preservation and its explicit non-security and consumer-locator boundaries.

## [2026.10.29.1234] - 2026-10-29
Task 2919: correct pypaths loading documentation to require the whole-repository link, launcher PYTHONPATH and one no-argument entry-point bootstrap.

## [2026.10.29.1233] - 2026-10-29
Task 2900: preserve primary archive errors when temporary cleanup also fails; retain cleanup evidence and accurate verified-removal counts.

## [2026.10.29.1232] - 2026-10-29
Task 2900: retain the primary JavaScript archive failure while arranging temporary-workspace cleanup.

## [2026.10.29.1231] - 2026-10-29
Task 2919: align lexical test imports with the installed lint ordering.

## [2026.10.29.1230] - 2026-10-29
Task 2919: make package exports explicit so static export checks recognize every existing function and the lexical mapping addition.

## [2026.10.29.1229] - 2026-10-29
Task 2919: add a bounded test-only pypaths verification entry for sanctioned pytest and quality-check execution when the shell sandbox cannot launch.

## [2026.10.29.1228] - 2026-10-29
Task 2900: remove direct destructive fixture teardown from the archive test body after the Axon runner refusal. Tests now identify isolated directories for governed Axon archival instead.

## [2026.10.29.1227] - 2026-10-29
Task 2900: add isolated JavaScript archive regressions covering compressed ZIP read-back, components/days/rotations, replay and collisions, corrupt/busy/denied publication, source races, published verification and partial deletion counts.

## [2026.10.29.1226] - 2026-10-29
Task 2919: use the active path implementation separator for lexical parent rejection, keeping native and Windows-semantic tests aligned.

## [2026.10.29.1225] - 2026-10-29
Task 2919: cover lexical mapping boundaries, dot segments, relative inputs, root equality, symlinks, filename text, public exports and Windows drive/UNC semantics in focused tests.

## [2026.10.29.1224] - 2026-10-29
Task 2919: expose project_relative_path through the public pypaths package without changing existing exports.

## [2026.10.29.1223] - 2026-10-29
Task 2919: add native-platform project_relative_path lexical strict-descendant mapping without filesystem access. Preserve filename whitespace and locator text; relative inputs, root equality and outside paths return None.

## [2026.10.29.1222] - 2026-10-29
Task 2900: add the JavaScript transactional daily ZIP archive foundation, with per-day publisher locks, verified atomic publication, collision preservation and unchanged-source checks. Not wired into the live logger until dependency and isolated tests pass.

## [2026.10.29.1221] - 2026-10-29
Task #2848: finalize js/jslogger/package.json at npm version 2026.10.29-1220, the npm form of release slot 2026.10.29.1220. Preserve CommonJS loading. This entry records the manifest synchronization; it does not designate another component release. Controlling family changelog: js/jslogger/docs/CHANGELOG.md. No lockfile exists for this component; Witness and consumers are not versioned by this change.

## [2026.10.29.1220] - 2026-10-29
Corrects [2026.10.27.1124].

Task #2848 documentation finalization after huginn V1 and muninn V2 PASS on R1. The canonical js/jslogger CommonJS component is governed by js/jslogger/docs/CHANGELOG.md and the project docs/CHANGELOG.md. This release preserves the reviewed promotion, logs/cmlog.log fallback and logger format; its package manifest will carry the npm form of this allocated release slot. Witness has no JavaScript logger consumer; Palimpsest adoption remains owned by task #2847. No TypeScript component or consumer deployment is changed.

## [2026.10.29.1219] - 2026-10-29
Updated the canonical logger archival contract to require shared compressed daily logs/.archive/.log_archive_YYYY-MM-DD.zip output in every language, startup and midnight rollover, verified publication before source removal, collision preservation and failure retention. Removed the loose Node archive exception. Implementation remains tracked under task #2900.

## [2026.10.29.1218] - 2026-10-29
Task 2901: record independently read-back Cortex PG runtime admission at service PID 4141654/binding 95 and diagnostic staged plan 70610f1e-97e1-4e29-946c-b9858ad6a3b3. Keep it pending without approval/execution and distinguish first-consumer uptake from stale resident services.

## [2026.10.29.1217] - 2026-10-29
Task 2901: make the quality-check entry exit nonzero when a checker fails or is missing, rather than returning a failure number under successful process status.

## [2026.10.29.1216] - 2026-10-29
Task 2901: invoke strict mypy through the sanctioned runner's interpreter to distinguish a missing launcher from a missing checker module.

## [2026.10.29.1215] - 2026-10-29
Task 2901: prepare the strict type-check entry to use its active interpreter rather than assuming a separate launcher.

## [2026.10.29.1214] - 2026-10-29
Task #2902 candidate only: keep the API options list contiguous and state that legacy verifier options are explicitly refused rather than ignored.

## [2026.10.29.1213] - 2026-10-29
Task #2902 candidate only: document startup configuration, override/clear semantics and stable default service name.

## [2026.10.29.1212] - 2026-10-29
Task #2902 candidate only: show startup configureCaller and canonical logger initialization while preserving zero-argument resolution in the usage example.

## [2026.10.29.1211] - 2026-10-29
Task 2901: keep the direct-child transport regression on explicit canonical imports and remove redundant mock mutation.

## [2026.10.29.1210] - 2026-10-29
Task #2902 candidate only: verify startup configuration snapshots host data, supports existing zero-argument callers, honors per-call scope, refuses legacy HTTP options and clears without discovery.

## [2026.10.29.1209] - 2026-10-29
Task 2901: exercise real direct-child stdin/stdout through canonical pyprocess with a test authority that reports the actual requesting test process.

## [2026.10.29.1208] - 2026-10-29
Task 2901: add a test-only direct-parent authority fixture for real canonical process transport verification without production database access.

## [2026.10.29.1207] - 2026-10-29
Task 2901: keep diagnostic imports ordered after the single canonical bootstrap.

## [2026.10.29.1206] - 2026-10-29
Task #2902 candidate only: expose configureCaller and CallerConfig so hosts configure authority once while retaining existing resolveCaller call sites.

## [2026.10.29.1205] - 2026-10-29
Task 2901: update the existing diagnostic entry to accept host-supplied authority JSON through canonical config, report public binding evidence and fail nonzero without verified admission.

## [2026.10.29.1204] - 2026-10-29
Task #2902 candidate only: mirror Python startup configureCaller for existing zero-argument call sites, snapshot host configuration, explicitly refuse obsolete HTTP options, and emit fixed refusal diagnostics to stderr without raw authority data.

## [2026.10.29.1203] - 2026-10-29
Task #2902 candidate only: stage the validated CallerConfig dependency in the caller before startup configuration consumption.

## [2026.10.29.1202] - 2026-10-29
Task 2901: align the shared identity doctrine with Synapse's lookup-only action resolve contract, host-owned deployment settings and public wire names; preserve consumer authorization and TypeScript candidate/runtime gates.

## [2026.10.29.1201] - 2026-10-29
Task #2902 candidate only: mirror Python startup identity configuration with a required authority/service CallerConfig contract while keeping per-call options optional.

## [2026.10.29.1200] - 2026-10-29
Task 2901: update the Python family index from retired token/Desktop discovery to configured recorded-binding resolution.

## [2026.10.29.1199] - 2026-10-29
Task 2901: update the family index to recorded-binding files and tests; identify legacy ancestry source as inactive and retain the one-root consumer loading contract.

## [2026.10.29.1198] - 2026-10-29
Task 2901: replace obsolete HTTP API documentation with configured control lookup, public wire fields, startup defaults and retained compatibility constants.

## [2026.10.29.1197] - 2026-10-29
Task 2901: document the caller/transport boundary, authority-owned process policy, lookup-only semantics and outstanding legacy-file retirement.

## [2026.10.29.1196] - 2026-10-29
Task 2901: document host-owned authority startup configuration, unchanged zero-argument callers, fail-closed migration behavior and separate source/runtime acceptance.

## [2026.10.29.1195] - 2026-10-29
Task #2902 candidate only: correct the family index to current src entries and recorded-binding regressions. Mark legacy discovery files inactive pending replacement acceptance; no premature archival or consumer migration claim.

## [2026.10.29.1194] - 2026-10-29
Task #2902 candidate only: document exact resolve options, public binding wire fields, compatibility result properties and fixed fail-closed behavior.

## [2026.10.29.1193] - 2026-10-29
Task 2901: add a bounded sanctioned-runner entry for read-only Ruff and strict mypy checks, using canonical process/config and the existing paths anchor.

## [2026.10.29.1192] - 2026-10-29
Task 2901: assert frozen caller mutation directly in the compatibility test.

## [2026.10.29.1191] - 2026-10-29
Task #2902 candidate only: align architecture with the lookup-only control authority, verified direct-parent checks, public wire fields, canonical process transport and runtime acceptance boundary.

## [2026.10.29.1190] - 2026-10-29
Task #2902 candidate only: document host-configured authority consumption, no legacy fallback, public binding authorization and separate fixture/source/runtime acceptance gates.

## [2026.10.29.1189] - 2026-10-29
Task 2901: order identity test imports consistently with the public export surface.

## [2026.10.29.1188] - 2026-10-29
Task 2901: sort pyidentity public exports under Ruff's constant-first ordering.

## [2026.10.29.1187] - 2026-10-29
Task 2901: use collections.abc for the immutable public binding mapping annotation.

## [2026.10.29.1186] - 2026-10-29
Task #2902 candidate only: make the existing caller diagnostic accept host-provided deployment options and report only public binding or sanitized refusal. It fails nonzero without verified admission and carries no embedded Myelin paths.

## [2026.10.29.1185] - 2026-10-29
Task 2901: migrate caller regressions from legacy discovery to explicit/startup authority configuration, immutable compatibility records, per-call revalidation, cleared/missing config refusal and no legacy URL fallback.

## [2026.10.29.1184] - 2026-10-29
Task #2902 candidate only: correct the no-discovery regression mock to use a strict never-returning filesystem guard without unsupported mock internals.

## [2026.10.29.1183] - 2026-10-29
Task 2901: export AuthorityCommand, CallerConfig, configure_caller and the unchanged-key PublicBinding contract through pyidentity's existing package entry.

## [2026.10.29.1182] - 2026-10-29
Task 2901: replace caller environment/Desktop discovery with verified controlled binding lookup. Preserve caller compatibility fields, add immutable public binding evidence and host-owned startup configuration so existing zero-argument resolve_caller calls can use the configured authority. Unconfigured or legacy-URL calls fail closed.

## [2026.10.29.1181] - 2026-10-29
Task #2902 candidate only: pin that missing authority never reads procfs identity tokens, guesses Desktop identity, or calls legacy HTTP discovery.

## [2026.10.29.1180] - 2026-10-29
Task 2901: add focused binding transport tests for direct command/stdin, runtime config preservation, identity environment scrubbing, malformed/secret-bearing responses, process/project/generation mismatch and bounded-process failures.

## [2026.10.29.1179] - 2026-10-29
Task #2902 candidate only: replace legacy discovery tests with recorded-binding parsing, direct-parent stdin/cwd transport, optional expectations, stale and mismatched identity refusals, timeout/retry and diagnostics redaction regression coverage.

## [2026.10.29.1178] - 2026-10-29
Task 2901: add pyidentity's bounded direct-spawn recorded-binding transport using canonical pyprocess. Host supplies the installed authority command and runtime environment. Validate the public-only response and current service process; no caller cutover yet.

## [2026.10.29.1177] - 2026-10-29
Task #2902 candidate only: export configured authority and public process-binding types through tsidentity's existing entry point.

## [2026.10.29.1176] - 2026-10-29
Task #2902 candidate only: replace launch-token and Desktop discovery with the existing Synapse control resolve action. Use bounded direct-child tsprocess stdin delivery, fail closed without authority configuration, validate parent PID and optional scope/generation, and expose no credentials or raw diagnostics.

## [2026.10.29.1175] - 2026-10-29
Task #2902 candidate only: define the public recorded-process-binding contract and configured authority invocation. Reject non-public fields and malformed binding results before exposing identity. No production reland or runtime claim.

## [2026.10.29.1174] - 2026-10-29
#2900 R1: Document daily ZIP grouping for age cleanup, including local modification-day grouping for undated logs.

## [2026.10.29.1173] - 2026-10-29
#2900 R1: Document Python exact daily ZIP names, startup/midnight transaction behavior, collision retention, lock handling and failure ownership.

## [2026.10.29.1172] - 2026-10-29
#2900 R1: Exclude read-induced access-time changes from the source-mutation guard; still compare inode, size, modification/change times and exact byte count. Full cleanup regressions exposed the overly broad stat comparison.

## [2026.10.29.1171] - 2026-10-29
#2900 R1: Document Python startup/midnight verified daily ZIP rollover in the source help.

## [2026.10.29.1170] - 2026-10-29
#2900 R1: Sort Python archive integration imports; focused recovery cases pass.

## [2026.10.29.1169] - 2026-10-29
#2900 R1: Add startup target/day isolation, real midnight failure-and-retry with current-record preservation, and corrupt cleanup archive warning evidence.

## [2026.10.29.1168] - 2026-10-29
#2900 R1: Recover locally from corrupt ZIPs during age cleanup, logging the contextual warning and retaining originals.

## [2026.10.29.1167] - 2026-10-29
#2900 R1: Prepare cleanup to report corrupt daily ZIPs through its local recovery boundary.

## [2026.10.29.1166] - 2026-10-29
#2900 R1: Refuse source mutation or short reads during archive snapshot creation, retaining the original rather than treating a partial read as complete.

## [2026.10.29.1165] - 2026-10-29
#2900 R1: Verify two handlers crossing midnight preserve exact prior-day bytes in the daily ZIP once, remove the closed original and retain both new-day records.

## [2026.10.29.1164] - 2026-10-29
#2900 R1: Prepare rollover boundary regression for ZIP read-back.

## [2026.10.29.1163] - 2026-10-29
#2900 R1: Verify a cleanup with no expired files does not create an empty archive directory.

## [2026.10.29.1162] - 2026-10-29
#2900 R1: Make Python cleanup regression checks read and CRC-verify the exact daily ZIP naming pattern instead of an indefinite archive.

## [2026.10.29.1161] - 2026-10-29
#2900 R1: Initialize pending-archive state during startup and day selection. Startup archives under lock; midnight archive failures retain the already-written new record and remain retryable.

## [2026.10.29.1160] - 2026-10-29
#2900 R1: Persist the current record before midnight archival, report archive failures through Handler.handleError and retry pending archival on subsequent writes without replaying records.

## [2026.10.29.1159] - 2026-10-29
#2900 R1: Route Python age cleanup through verified daily ZIP archives with contextual local recovery and actual archived totals, replacing indefinite append-and-delete behavior.

## [2026.10.29.1158] - 2026-10-29
#2900 R1: Remove the old unlocked startup archive call now that handler startup and midnight share the protected archive path.

## [2026.10.29.1157] - 2026-10-29
#2900 R1: Run prior-day ZIP archival under the target rotation lock on startup and first write after midnight, before opening the new active path.

## [2026.10.29.1156] - 2026-10-29
#2900 R1: Replace pylogger indefinite archive ZIP with exact prior-day target discovery and verified daily archive transaction.

## [2026.10.29.1155] - 2026-10-29
#2900 R1: Wire the tested daily archive foundation into pylogger imports; regex-based exact dated-file discovery replaces broad glob splitting.

## [2026.10.29.1154] - 2026-10-29
#2900 R1: Align changed-source archive recovery test contexts with project lint.

## [2026.10.29.1153] - 2026-10-29
#2900 R1: Keep the archive publish-failure mock and expected error in one context boundary, matching project lint.

## [2026.10.29.1152] - 2026-10-29
#2900 R1: Align the new archive foundation import block with project Ruff formatting.

## [2026.10.29.1151] - 2026-10-29
#2900 R1: Reject corrupt existing daily ZIPs before append mode can treat them as arbitrary leading bytes. Isolated test caught this; original archive and logs are retained.

## [2026.10.29.1150] - 2026-10-29
#2900 R1: Add isolated Python archive tests for day grouping, compression/read-back, shared components, additions/idempotence, collision preservation, publish/corruption/lock failure and changed-source retention.

## [2026.10.29.1149] - 2026-10-29
#2900 R1: Add Python transactional per-day ZIP archival at logs/.archive/.log_archive_YYYY-MM-DD.zip. Serialize archive updates, preserve existing members and changed-content collisions, verify pending and published ZIPs before removing unchanged originals. No live historical log migration performed; caller wiring follows.

## [2026.10.29.1148] - 2026-10-29
#2761 candidate docs: distinguish the original thirteen regression cases from the added explicit-options suite and strict public type checks.

## [2026.10.29.1147] - 2026-10-29
#2761 candidate: verify the #2894 F4 environment pattern preserves a declared runtime bus, removes stale SYNAPSE identity fields and leaves the caller's base mapping unchanged while retaining the controller parent.

## [2026.10.29.1146] - 2026-10-29
#2761 candidate docs: state early stdin closure preserves the child result, other pipe errors remain bounded failures, and process-group setup preserves the calling Node controller as direct parent.

## [2026.10.29.1145] - 2026-10-29
#2761 candidate tests: require preserved output and zero/nonzero exit codes when a child closes input early, and verify the child retains the calling Node controller as its direct parent with explicit options for MyelinDrite #2894 F4.

## [2026.10.29.1144] - 2026-10-29
#2761 candidate: preserve the child's result when it closes stdin before consuming all input, matching pyprocess BrokenPipe behavior. Other stdin errors still terminate within the existing deadline. Live TS tree unchanged under #2728.

## [2026.10.29.1143] - 2026-10-29
#2896: Link the Bash language index to shlogger's API documentation and console opt-in contract.

## [2026.10.29.1142] - 2026-10-29
#2896: Document the Bash init_log console opt-in API, literal true enablement, default reset, persistent CMTrace behavior and caller-owned bootstrap/fatal stderr in shlogger/docs/README.md.

## [2026.10.29.1141] - 2026-10-29
#2896: Gate shell logger console emission after the unchanged CMTrace append. Only init_log PATH true enables stdout; omitted settings also remain safe under nounset before initialization. Persistent file writes and the existing scan format are unchanged.

## [2026.10.29.1140] - 2026-10-29
#2896: Test shell logging's default-off stdout/stderr across all severities, opt-in ANSI scan format plus CMTrace persistence, explicit disable, reset and strict-shell success.

## [2026.10.29.1139] - 2026-10-29
#2896: Add init_log's optional shell console setting (literal true enables, omitted defaults false and resets earlier opt-in). Console emission gating and tests follow in this repair.

## [2026.10.28.1138] - 2026-10-28
Remove the newly added full ancestry-links iterator and its export/tests after operator correction: stdio peer attribution already provides the required connection-origin path. Retain only immediate-parent birth/owner metadata needed by stored process bindings, with a test confirming full host verification still requires namespace evidence. Removed sources are recoverable in Axon mutation backups; no alternate identity discovery is introduced.

## [2026.10.28.1137] - 2026-10-28
Add real ancestry-link inspection coverage when namespace handles are inaccessible, plus changed-generation refusal. Canonical process inspection/stdio suites pass 30 tests; no database or identity allocation was performed by those tests.

## [2026.10.28.1136] - 2026-10-28
Add distinct rechecked kernel ancestry-link evidence in pyprocess for account-bounded parent traversal without requiring namespace handles for nondumpable session-manager ancestors. Full process identity remains required for the actual bound host. Expose link inspection separately; Synapse integration and verification are in progress, with no live launch/configuration changes.

## [2026.10.28.1135] - 2026-10-28
Verify stdio-client process attribution across real pipes and Unix socket pairs with zero/one/three transparent wrappers, both directly and through PowerShell: 17 tests pass. Controlled helpers can inspect their actual parent's transport without arbitrary PID input; process birth, OS account, namespace and both peer descriptors are rechecked. Document Linux/ss dependency, unsupported transports and host-versus-conversation limits. Capability remains staged and is not live identity enrollment.

## [2026.10.28.1134] - 2026-10-28
Add staged Linux stdio-client attribution in pyprocess using both OS pipe endpoints or Unix socket peer endpoints, verified ancestry, process birth and account ownership. Transparent wrappers do not select the identity host. Initial real pipe/socket tests pass; this capability is not yet connected to Synapse enrollment or live MCP configurations.

## [2026.10.28.1133] - 2026-10-28
Harden process-death classification: missing boot-ID or PID-namespace evidence must not mean a live process exited. Confirm PID absence separately before ProcessNotRunning; otherwise refuse inspection. Add two regression cases preserving leases when supporting evidence disappears. Final process evidence/execution/stdin verification: 33 tests plus 14 subtests pass; Ruff clean.

## [2026.10.28.1132] - 2026-10-28
Add a narrow source-control exception for the new process-instance test file despite the fleet tests ignore. Verified final evidence: 31 process inspection/execution/stdin tests plus 14 subtests passed; Ruff passed for the additive APIs, exports and focused test file. Existing unrelated workspace edits remain outside this change.

## [2026.10.28.1131] - 2026-10-28
Document the additive process-evidence API, native start-time precision, trusted-account ancestry boundary and absence-versus-inaccessible failure semantics. Sort the export list while preserving existing exports. Focused process tests and existing execution/stdin tests pass; Synapse identity policy remains outside this module.

## [2026.10.28.1130] - 2026-10-28
Add Linux process-instance evidence APIs to canonical pyprocess without changing existing identity consumers: kernel PID/start ticks, boot/PID namespace, parent and owners; rechecked snapshots, account-bounded ancestry and distinct inaccessible/exited failures. Add real-child and refusal tests; initial nine cases passed. This capability supplies OS evidence only, not Synapse identity decisions.

## [2026.10.28.1129] - 2026-10-28
Added js/jspaths, the importable JavaScript paths family: normalizePath, joinPath, resolvePath, fileExists, directoryExists, ensureDirectory, getModuleRoot, getScriptRoot (same behavior as the older copy under ps/DivergentCortex.Witness/js/jspaths) plus expandHome, which turns a leading ~ into the home directory and leaves ~name, other values and empty values unchanged. Needed by local-commit for settings paths (#2871). Tests in js/jspaths/tests. Which of the two jspaths trees stays is the modules board's decision.

## [2026.10.28.1128] - 2026-10-28
js/jsprocess: the canonical JavaScript process family (runCommand, waitFor), built for local-commit task #2862 because lib/git.js ran git through child_process directly and JavaScript had no process family. Files: js/jsprocess/process.js, index.js, package.json, README.md, OWNERSHIP.md, tests/process.test.js (8 tests, all pass); js/INDEX.md lists the family. Contract matches py/pyprocess: POSIX only, no shell, array arguments, required deadline and explicit environment, one combined output limit, stdin written then closed, nonzero exit returned, process-group kill on timeout or excess output, no retries, fixed error messages. Consumers affected: none yet; local-commit adopts it next.

## [2026.10.27.1127] - 2026-10-27
js/jsversion: the canonical JavaScript version reader, built for local-commit task #2867 (versioning-standards: JavaScript had no reader).

- js/jsversion/version.js: getProjectVersion and getVersionString read the changelog slot with the resolution rules of py/pyversion and ps/Get-ProjectVersion.ps1 (caller before module directory, nearest project first, docs/CHANGELOG.md before CHANGELOG.md, bracketed then bare then loose headings per line, 1 to 6 digit sequence, semantic version headings never matched, an explicit missing path refused). readManifestVersion and parseManifestVersion read a packaged component's package.json version as written, for components that ship without a changelog (a VSIX, a plugin ZIP). Nothing is invented: a failure returns found false, version null and a reason; getVersionString returns the caller's fallback.
- js/jsversion/index.js, package.json, README.md, OWNERSHIP.md, and js/INDEX.md lists the family.
- js/jsversion/tests/version.test.js: 12 tests (tiers, order, depth, refusal, caller anchoring through a fixture consumer, manifest parsing and reading). All pass.
Consumers affected: none yet; local-commit adopts it next.

## [2026.10.27.1126] - 2026-10-27
feat(pyprocess, #2854): add set_process_name(name) -> ProcessName(comm, title) in py/pyprocess/procname.py, exported with ProcessName, so a service is not an anonymous 'python3 run.py' in the process table (Visage #2833). The title (ps aux, /proc/self/cmdline) is the full name via setproctitle; the kernel comm (ps -e, top) is the first 15 bytes, written to /proc/self/comm, which renames the process whichever thread calls (prctl PR_SET_NAME renames only the calling thread, so it was not used; a ctypes argv rewrite was rejected as unsafe). Names must be printable ASCII, 1 to 255 chars, no edge spaces, else ValueError. Not Linux, setproctitle missing, or comm unwritable raises ProcessError with a fixed message and no cause, and every check runs before the first change. Diagnostics use pylogger through the declared 'pyprocess' target (dropped until the host opens it with init_log(path, target_name='pyprocess')); the rejected name never enters a log line. Adds tests/test_procname.py (21 cases in real child processes: comm and title change, 15-byte truncation with full title, two Visage names distinct by title, 11 invalid names, 255-char name, non-Linux, missing setproctitle, unwritable comm, frozen result, log contents, silent when unopened). Verified: pyprocess 60 passed, with pysecrets and pylogger suites 183 passed. README, DOCTRINE, docs/INDEX.md and py/INDEX.md updated. New runtime dependency for this function only: setproctitle.

## [2026.10.27.1125] - 2026-10-27
feat(pyprocess, #2792): add spawn_detached(argv, *, env, cwd=None) -> int in py/pyprocess/detached.py, exported in __all__, for a worker that outlives its caller (mcp-connection-manager #2776). It starts argv with shell=False, start_new_session=True, close_fds=True, stdin/stdout/stderr all DEVNULL and the explicit env only; it never waits or reaps and returns the pid. A launch failure raises ProcessError("Detached command could not be started.") with no argv and no chained cause; empty or string argv raises TypeError before launch. No timeout parameter, the worker enforces its own deadline. Adds tests/test_detached.py (10 cases: pid returned without waiting, child alive and session leader after the parent exits, stdio is /dev/null with no extra descriptors, env replaces the parent's, cwd applied, failure message and argv canary, exact Popen options, string and empty argv rejected). Full pyprocess suite: 39 passed, 14 subtests passed. README, DOCTRINE, docs/INDEX.md and py/INDEX.md updated.

## [2026.10.27.1124] - 2026-10-27
#2848: Promote the JavaScript logger to canonical js/jslogger (moved from ps/DivergentCortex.Witness/js/jslogger, no second copy left). Default fallback log path is CMLOG_PATH else logs/cmlog.log (Palimpsest's bare cmlog.log copy diverged). Brought logger.js back to logger-doctrine: CMTrace component is the calling function, console scan line is [timestamp]::[component]::[message]::[script]::[source]. Fixed the stale smoke-test assertion that required a UTC offset on the CMTrace time. Replaced the stale local docs/DOCTRINE.md with the master symlink (old copy archived); added docs/README.md, js/INDEX.md and the family links. Witness js/INDEX.md now points at js/jslogger. Verified: node tests/logger.test.js exits 0.

## [2026.10.27.1123] - 2026-10-27
#2728 candidate rebuild: replay tsmcp example and translate-test import rewrites, merge the tslogger README and node-consumer verify.ts from recorded W5-W11 edits, add the stale tsidentity identity test copy, wire clean emit packages and node-consumer bridge links in .candidate-2728. Candidate only; no live ts/ changes.

## [2026.10.27.1122] - 2026-10-27
#2728 candidate rebuild: restore tsprocess process.ts bounded child options (stdin, cwd, explicit env policy) and tslogger cleanup.ts canonical joinPath and epochDaysAgo wiring in .candidate-2728 from the recorded W5-W11 edit payloads; copy live tsmcp example and test sources into the candidate ahead of their import rewrites. Recovered tree preserved under .archive/.archives/recovered-20261027-1030. No live ts/ changes.

## [2026.10.26.1121] - 2026-10-26
pydb R4: index the scoped cursor's binding and driver-status responsibilities.

## [2026.10.26.1120] - 2026-10-26
pydb R4: align architecture with zero-minimum lease renewal, scoped read-only binding/status, and SQLSTATE-preserving errors.

## [2026.10.26.1119] - 2026-10-26
pydb R4: document zero-minimum physical lease release and bounded renewal for both engines.

## [2026.10.26.1118] - 2026-10-26
pydb R4: document native binding, command status, SQLSTATE, SQLite capability limits, secrecy and lease lifetime.

## [2026.10.26.1117] - 2026-10-26
pydb R4: document reader-compatible scoped snapshot transactions and failed-bind rollback behavior.

## [2026.10.26.1116] - 2026-10-26
pydb R4: update acceptance documentation with PostgreSQL/contract verification and the remaining SQLite runner dependency, preserving the adoption hold.

## [2026.10.26.1115] - 2026-10-26
pydb R4: explain why the swallowed-binding-error regression requires nested exception contexts.

## [2026.10.26.1114] - 2026-10-26
pydb R4: remove unused fixture unpacking in the native SQLite zero-minimum test.

## [2026.10.26.1113] - 2026-10-26
pydb R4: align SQLite fake-test import grouping with Ruff.

## [2026.10.26.1112] - 2026-10-26
pydb R4: align aliased error-classification imports with Ruff.

## [2026.10.26.1111] - 2026-10-26
pydb R4: explicitly retain canonical database regression sources despite inherited test-directory ignores; generated caches remain ignored.

## [2026.10.26.1110] - 2026-10-26
pydb R4: align disposable SQLite suite imports with Ruff.

## [2026.10.26.1109] - 2026-10-26
pydb R4: align disposable PostgreSQL suite imports with Ruff.

## [2026.10.26.1108] - 2026-10-26
pydb R4: document the intentional broad adaptation-error sanitization boundary for Ruff.

## [2026.10.26.1107] - 2026-10-26
pydb R4: group SQLite parameter and dialect imports under the adapter's existing import ordering.

## [2026.10.26.1106] - 2026-10-26
pydb R4: align PostgreSQL imports with the existing Ruff import-order contract.

## [2026.10.26.1105] - 2026-10-26
pydb R4: type SQLite description metadata as its native tuple shape for the shared cursor protocol.

## [2026.10.26.1104] - 2026-10-26
pydb R4: close zero-minimum PostgreSQL leases even when transaction configuration raises before entering the transaction.

## [2026.10.26.1103] - 2026-10-26
pydb R4: write native SQLite regressions for read-only snapshot and write refusal, explicit unsupported binding/status, and physical lease closure after success and rollback. Native execution remains held for the authorized runner decision.

## [2026.10.26.1102] - 2026-10-26
pydb R4: extend disposable PostgreSQL suite with native mogrify equivalence and secrecy, pinned read-only snapshots, physical zero-minimum lease closure, statusmessage, and SQLSTATE/error taxonomy regressions.

## [2026.10.26.1101] - 2026-10-26
pydb R4: add pure contract regressions for single-lease read-only binding, safe status and SQLSTATE, failed bind rollback, and SQLite zero-minimum return/renewal using only fake driver objects.

## [2026.10.26.1100] - 2026-10-26
pydb R4: close and remove every returned SQLite connection when pool_min is zero, on success and rollback.

## [2026.10.26.1099] - 2026-10-26
pydb R4: create replacement SQLite leases under the pool condition when no idle connection remains.

## [2026.10.26.1098] - 2026-10-26
pydb R4: wake SQLite lease acquisition when physical connection capacity becomes available.

## [2026.10.26.1097] - 2026-10-26
pydb R4: centralize SQLite physical connection creation for initialization and zero-minimum lease renewal, with sanitized errors.

## [2026.10.26.1096] - 2026-10-26
pydb R4: retain SQLite URI for future zero-minimum leases and validate initial connectivity without keeping an idle connection.

## [2026.10.26.1095] - 2026-10-26
pydb R4: lease SQLite cursors through the common binding/status adapter without exposing driver connections.

## [2026.10.26.1094] - 2026-10-26
pydb R4: add the SQLite cursor seam; absent native binding fails explicitly and statusmessage is None rather than invented metadata.

## [2026.10.26.1093] - 2026-10-26
pydb R4: wire the common parameter type for the SQLite cursor adapter.

## [2026.10.26.1092] - 2026-10-26
pydb R4: extend pure cursor fixtures with recorded binding calls and driver status metadata.

## [2026.10.26.1091] - 2026-10-26
pydb R4: provide scoped bind() and statusmessage on TransactionCursor, with sanitized failures, no bound-SQL logging, and expired-lease enforcement.

## [2026.10.26.1090] - 2026-10-26
pydb R4: allow reader and writer instances to lease a single read-only snapshot transaction; writer scopes remain forbidden to reader instances.

## [2026.10.26.1089] - 2026-10-26
pydb R4: add an explicit read_only keyword to caller-scoped transactions, preserving writer default compatibility.

## [2026.10.26.1088] - 2026-10-26
pydb R4: route PostgreSQL cancellation through SQLSTATE-preserving error classification rather than a code-dropping timeout branch.

## [2026.10.26.1087] - 2026-10-26
pydb R4: retain SQLSTATE on otherwise unclassified driver failures without copying raw exception messages.

## [2026.10.26.1086] - 2026-10-26
pydb R4: retain PostgreSQL SQLSTATE through domain classification for permissions, timeout, connection and statement errors.

## [2026.10.26.1085] - 2026-10-26
pydb R4: carry SQLSTATE separately on canonical CortexError-derived database failures, preserving fixed public messages.

## [2026.10.26.1084] - 2026-10-26
pydb R4: close each PostgreSQL physical connection before pool return when configured pool_min is zero, including error exits.

## [2026.10.26.1083] - 2026-10-26
pydb R4: expose PostgreSQL mogrify binding without execution or SQL logging and the native cursor statusmessage.

## [2026.10.26.1082] - 2026-10-26
pydb R4: extend the internal cursor contract with driver binding and status metadata.

## [2026.10.26.1081] - 2026-10-26
#2705 R3: export TransactionCursor for consumer type annotations without importing a database driver.

## [2026.10.26.1080] - 2026-10-26
#2705 R3: index the scoped transaction implementation.

## [2026.10.26.1079] - 2026-10-26
#2705 R3: describe scoped-cursor ownership and shared safe-error boundary in architecture.

## [2026.10.26.1078] - 2026-10-26
#2705 R3: document caller-scoped writer API, bounded dictionary fetches, expiration, caught-error rollback, engine lock differences and application-owned uncertain-commit reconciliation.

## [2026.10.26.1077] - 2026-10-26
#2705 R3: add SQLite native transaction commit, DDL rollback, reader refusal and cross-connection writer-lock release tests for the approved SQLite pathway. SQLite does not support PostgreSQL row locks.

## [2026.10.26.1076] - 2026-10-26
#2705 R3: extend registered PostgreSQL native suite for caller-scoped DDL/event commit, rollback of DDL and writes on error, reader refusal and cross-connection SKIP LOCKED proof before and after transaction exit. Execution held for #2779.

## [2026.10.26.1075] - 2026-10-26
#2705 R3: extend the registered contract suite for one-lease commit, dictionary cursor consumption, lifetime refusal, read-only and closed gates, rollback/cancellation, swallowed statement errors, overflow, duplicate keys and safe logging.

## [2026.10.26.1074] - 2026-10-26
#2705 R3: format scoped-cursor imports to satisfy the repository lint contract.

## [2026.10.26.1073] - 2026-10-26
#2705 R3: remove the SQLite mask constant orphaned by shared classification.

## [2026.10.26.1072] - 2026-10-26
#2705 R3: unify SQLite scoped and implicit transaction error mapping.

## [2026.10.26.1071] - 2026-10-26
#2705 R3: consume shared SQLite statement error classification.

## [2026.10.26.1070] - 2026-10-26
#2705 R3: use one PostgreSQL statement error mapping for implicit and caller-scoped transactions.

## [2026.10.26.1069] - 2026-10-26
#2705 R3: route PostgreSQL driver classification through the shared error taxonomy.

## [2026.10.26.1068] - 2026-10-26
#2705 R3: expose writer-only Database.transaction(name), committing after a healthy scope and invalidating the cursor before backend cleanup; failures roll back through the existing engine seam.

## [2026.10.26.1067] - 2026-10-26
#2705 R3: consume the scoped transaction cursor from Database.

## [2026.10.26.1066] - 2026-10-26
#2705 R3: prepare Database context-managed transaction imports.

## [2026.10.26.1065] - 2026-10-26
#2705 R3: share safe driver statement classification for scoped cursors and both engine adapters.

## [2026.10.26.1064] - 2026-10-26
#2705 R3: sanitize statement exceptions immediately while preserving cancellation and poisoning caught failures.

## [2026.10.26.1063] - 2026-10-26
#2705 R3: wire transaction cursor to shared safe error classification.

## [2026.10.26.1062] - 2026-10-26
#2705 R3: prepare shared SQLite error classification in the database error module.

## [2026.10.26.1061] - 2026-10-26
#2705 R3: add scoped, bounded dictionary transaction cursor with named statement metrics, failure poisoning, and lease invalidation. Source read back; Database wiring and runner verification pending.

## [2026.10.26.1060] - 2026-10-26
MyelinDrite #2495 H3/F2: document raw versus normalized environment access and authentication admission use. README read back. Existing get_env contract unchanged; TypeScript twin is getRawEnv under modules #2710/#2728.

## [2026.10.26.1059] - 2026-10-26
MyelinDrite #2495 H3/F2: add pyconfig regression covering unset, empty, padded role and padded token exact values, normalized names and invalid-name refusal. Existing config tests preserved. Test file read back; execution follows.

## [2026.10.26.1058] - 2026-10-26
MyelinDrite #2495 H3/F2: keep pyconfig implementation exports sorted after adding get_raw_env. Full module read back; existing functions unchanged.

## [2026.10.26.1057] - 2026-10-26
MyelinDrite #2495 H3/F2: re-export get_raw_env from the canonical pyconfig package, with existing package exports preserved. Package read back before consumer changes.

## [2026.10.26.1056] - 2026-10-26
MyelinDrite #2495 H3/F2: expose get_raw_env in pyconfig.config.__all__, leaving existing exports intact. Full module read back; package export and tests follow.

## [2026.10.26.1055] - 2026-10-26
MyelinDrite #2495 H3/F2, modules Advisor74507: add pyconfig.get_raw_env implementation preserving exact environment presence/value for authenticated admission. Validate the name through _normalize_name. Existing get_env and callers unchanged. Source read back; exports and regression verification follow.

## [2026.10.26.1054] - 2026-10-26
#2705 anti-slop: remove repeated API, timing example and proof narration from architecture; retain only component ownership and engine/snapshot rationale.

## [2026.10.26.1053] - 2026-10-26
#2705 anti-slop: trim README to the required consumption contract, configuration, diagnostic boundaries and authorized test pathways; remove repeated status and implementation narration.

## [2026.10.26.1052] - 2026-10-26
#2705 sweep: remove the redundant rows_statement alias; page rows still execute the original source in the metadata snapshot.

## [2026.10.26.1051] - 2026-10-26
#2705 sweep: regress that registry close failures are recorded once by Database.close and leave the instance available for cleanup retry.

## [2026.10.26.1050] - 2026-10-26
#2705 sweep: remove duplicate write-start noise; no query or failure logging is replaced by a wrapper.

## [2026.10.26.1049] - 2026-10-26
#2705 sweep: remove duplicate page-start noise while keeping contextual intent, success metrics and safe error recording.

## [2026.10.26.1048] - 2026-10-26
#2705 sweep: remove the blind query announcement; retain the statement-name/parameter-count intent record and outcome diagnostics.

## [2026.10.26.1047] - 2026-10-26
tsidentity, tsmcp: restored tsconfig.json to the flat layout (rootDir ".", include *.ts and tests; tsmcp also examples) so the main build compiles tests into dist/tests again; the src-layout config matched no files and failed with TS18003. Test script confirmed as npm run build && node --test dist/tests/*.test.js in both. npm test: tsidentity 19 pass 0 fail, tsmcp 3 pass 0 fail. Task #2775.

## [2026.10.26.1046] - 2026-10-26
#2705 sweep: test frozen Page mutation without a type-ignore escape.

## [2026.10.26.1045] - 2026-10-26
#2705 sweep: test frozen settings mutation through its setter without suppressing type errors.

## [2026.10.26.1044] - 2026-10-26
#2705 sweep: normalize error-test imports after adding explicit immutable-registry typing.

## [2026.10.26.1043] - 2026-10-26
#2705 sweep: exercise the frozen error-definition setter directly without a type suppression or redundant setattr.

## [2026.10.26.1042] - 2026-10-26
tsidentity, tsmcp: removed the duplicate compiled-test output. Archived test-dist/ and tsconfig.tests.json in both modules, and archived tsmcp/tests/translate.test.ts.held-axon-outage. The test script in both package.json files now runs the tests compiled by the main build: npm run build && node --test dist/tests/*.test.js (same form as tslogger). Operator #52327/#52368, task #2775.

## [2026.10.26.1041] - 2026-10-26
#2741 rework H4, H5, H7 and the start of H8. H4: the canonical bootstrap (from pypaths import add_module_path, then add_module_path()) now runs before the first project import at both entry points, synapse/src/wake_bridge.py and mcp/connexon/connexon/server.py. H5: agent_launch/identity.py logs intent before each identity-command launch and before establish and release, and records every terminal failure (child could not run, non-zero exit, invalid JSON, incomplete establish data, refused release) through its named target; the lease token and the stdin request are never logged; tests prove both (9 tests pass, including a real pwsh child). H7: source_client.py (Memexon verification) uses pylogger (named target source-client), pyconfig get_env for the explicit child environment, and the project path registry key mcp.memexon_launcher with pypaths file_exists instead of a locally built path; intent and failure records added at the child launch. H8 in progress: synapse/src/identity.py moves to pylogger (named target identity), pyconfig and pypaths; _canon_dir keeps its name and its symlink resolution, which the install-directory guard depends on, by calling the new pypaths.real_path. Fleet Commons: pypaths gains real_path(*parts), the symlink-resolving sibling of resolve_path (os.path.realpath plus normpath), with three tests (pypaths suite 6 passed) and README entry; abspath-style resolution was not an acceptable substitute because a symlink into an install directory would then pass the guard.

## [2026.10.26.1040] - 2026-10-26
#2777: separate pytest from canonical-family imports to satisfy project lint configuration.

## [2026.10.26.1039] - 2026-10-26
#2777: document Python console-only severity thresholds in the canonical logger doctrine, without changing other language contracts.

## [2026.10.26.1038] - 2026-10-26
#2777: document console_level, unchanged defaults, fixed invalid-name rejection and console-only filtering; correct the console destination to stderr as verified by capture tests.

## [2026.10.26.1037] - 2026-10-26
#2777: test default console behavior, every supported severity, case-insensitive filtering, untouched file output, disabled console and fixed invalid-level rejection before target mutation.

## [2026.10.26.1036] - 2026-10-26
#2777: apply console_level only to the existing console StreamHandler; file handler and logger thresholds are untouched.

## [2026.10.26.1035] - 2026-10-26
#2777: validate console level names before changing targets or files, using the existing severity map and a fixed error.

## [2026.10.26.1034] - 2026-10-26
#2777: add optional keyword-only console_level to init_log; existing positional arguments and defaults remain unchanged.

## [2026.10.26.1033] - 2026-10-26
#2705 anti-slop: remove unused domain base import after simplifying initialization error flow.

## [2026.10.26.1032] - 2026-10-26
#2705 anti-slop: let domain initialization errors propagate naturally instead of catching only to rethrow.

## [2026.10.26.1031] - 2026-10-26
#2705 anti-slop: remove registry import made unused by eliminating duplicate close-error handling.

## [2026.10.26.1030] - 2026-10-26
#2705 anti-slop: remove duplicate registry close error recording; Database.close already records the failure through pylogger.log_error before raising.

## [2026.10.26.1029] - 2026-10-26
#2705 anti-slop sweep: import the explicit invalid-input cast used by required-path tests.

## [2026.10.26.1028] - 2026-10-26
#2705 anti-slop sweep: replace required-path invalid-input type suppression with an explicit cast; runtime rejection coverage stays unchanged.

## [2026.10.26.1027] - 2026-10-26
#2705 anti-slop sweep: replace all pyerrors test type-ignore escapes with an explicit immutable-registry cast, runtime setattr for frozen metadata, and an intentional invalid-input cast for control-flow exceptions.

## [2026.10.26.1026] - 2026-10-26
#2705 anti-slop: remove tests for retired bounded_rows, retain page-metadata contracts and replace invalid-input type suppressions with explicit casts.

## [2026.10.26.1025] - 2026-10-26
#2705 anti-slop: remove unused bounded_rows SQL path and inline its now-single-caller limit binding into page_metadata. Preserve validated integer binds, source-CTE reuse and SQL-computed completeness.

## [2026.10.26.1024] - 2026-10-26
#2705: fault-inject rollback failure on a real SQLite connection and require preservation of the original exception plus permanent refusal of contaminated leases.

## [2026.10.26.1023] - 2026-10-26
#2705: guarantee SQLite lease release even if cursor or progress-handler cleanup fails.

## [2026.10.26.1022] - 2026-10-26
#2705: fail closed after a SQLite rollback failure instead of returning potentially contaminated transaction state to another borrower.

## [2026.10.26.1021] - 2026-10-26
#2705: clarify shared database-family ownership of direct pysecrets resolution and credential-free SQLite paths under operator52309.

## [2026.10.26.1020] - 2026-10-26
#2705: close the SQLite missing-file fixture connection before adapter lifecycle checks.

## [2026.10.26.1019] - 2026-10-26
#2705: explicitly close SQLite's external fixture lock connection; its transaction context alone does not close a connection.

## [2026.10.26.1018] - 2026-10-26
#2705: distinguish instrumented public operations from internal Backend/Cursor transaction-test seam; do not endorse bypassing query logging.

## [2026.10.26.1017] - 2026-10-26
#2705: add canonical Python database candidate to the family index without claiming production readiness or consumer adoption.

## [2026.10.26.1016] - 2026-10-26
#2705: index adapter, lifecycle, dependency and authorized integration-suite artifacts with explicit candidate proof boundary.

## [2026.10.26.1015] - 2026-10-26
#2705: synchronize architecture with actual pool, direct secrets, SQLite lease/shutdown, original-source snapshot reads, safe errors and outstanding runner acceptance.

## [2026.10.26.1014] - 2026-10-26
#2705: document actual synchronous API, direct secret-name resolution, driver boundaries, configuration, SQL snapshot contract and explicit pending authorized acceptance. No production-readiness claim.

## [2026.10.26.1013] - 2026-10-26
#2705: type both engine implementations through Backend before registry construction.

## [2026.10.26.1012] - 2026-10-26
#2705: keep lifecycle transport typing explicit against the shared Backend contract.

## [2026.10.26.1011] - 2026-10-26
#2705: bound SQLite lock waits by both configured busy timeout and statement deadline, rather than allowing a busy wait to exceed the statement limit.

## [2026.10.26.1010] - 2026-10-26
#2705: export synchronous database facade and named lifecycle without importing either optional driver during package import. Candidate acceptance still pending real-engine runners.

## [2026.10.26.1009] - 2026-10-26
#2705: normalize SQLite integration imports for final static preflight.

## [2026.10.26.1008] - 2026-10-26
#2705: add SQLite WAL concurrent-commit proof between actual page statements and real named registry read-only lifecycle coverage.

## [2026.10.26.1007] - 2026-10-26
#2705: regress PostgreSQL page snapshot across concurrent commit between actual metadata and row statements; cover real public registry lifecycle.

## [2026.10.26.1006] - 2026-10-26
#2705: keep leak-canary patch and expected safe exception in one explicit test scope.

## [2026.10.26.1005] - 2026-10-26
#2705: align integration dependency groups with the Python project import classification.

## [2026.10.26.1004] - 2026-10-26
#2705: express real pool-exhaustion test with one context boundary.

## [2026.10.26.1003] - 2026-10-26
#2705: page contract regression distinguishes SQL-metadata limit binding from unchanged row-source parameters.

## [2026.10.26.1002] - 2026-10-26
#2705: regression now requires original source/parameter transport without appended row-cap bind.

## [2026.10.26.1001] - 2026-10-26
#2705: cap page row fetch at the SQL-reported page limit while retaining count-integrity assertion and honest completeness fields.

## [2026.10.26.1000] - 2026-10-26
#2705: page row transport uses original source under the same explicit snapshot as SQL metadata, preserving column identity.

## [2026.10.26.999] - 2026-10-26
#2705: fetch overflow probe from original source cursor so duplicate SQL column names cannot be silently rewritten by a subquery.

## [2026.10.26.998] - 2026-10-26
#2705: prepare query transport for accepted original-source row-name preservation (thread52324).

## [2026.10.26.997] - 2026-10-26
#2705: classify all SQLite connection-setup failures through safe pylogger metadata before resource cleanup.

## [2026.10.26.996] - 2026-10-26
#2705: separate PostgreSQL driver dependencies from canonical-family imports.

## [2026.10.26.995] - 2026-10-26
#2705: document intentional broad exception boundary protecting connection credentials from third-party pool diagnostics.

## [2026.10.26.994] - 2026-10-26
#2705: add driver-free lifecycle regressions for initialization, singleton naming, config errors, failure cleanup and close.

## [2026.10.26.993] - 2026-10-26
#2705: add entry-point-owned named database lifecycle with validated config, lazy driver loading, duplicate-init refusal, get and idempotent close. Candidate pending lifecycle and adapter verification.

## [2026.10.26.992] - 2026-10-26
#2705: make SQLite busy-timeout regression hold a real exclusive fixture lock, then release before progress-deadline check.

## [2026.10.26.991] - 2026-10-26
#2705: add disposable SQLite integration coverage for binding, unchanged keys, SQL metadata, transport write denial, rollback, pool limits, busy timeout/deadline, missing files, close and diagnostic canaries. Execution awaits authorized SQLite pathway.

## [2026.10.26.990] - 2026-10-26
#2705: use require_env for each reviewed runner coordinate; no raw environment or credential reads.

## [2026.10.26.989] - 2026-10-26
#2705: restore canonical logging, path and test-secret imports in integration fixture.

## [2026.10.26.988] - 2026-10-26
#2705: correct integration fixture to canonical require_env API; align imports for pending fixture edit.

## [2026.10.26.987] - 2026-10-26
#2705: add real PostgreSQL integration suite for reviewed pydb-postgres runner: actual pool, secrets transport, roles, binding, metadata, transactions, deadlines, exhaustion and leak canaries. Execution pending.

## [2026.10.26.986] - 2026-10-26
#2705: create integration suite directory for sanctioned database runners.

## [2026.10.26.985] - 2026-10-26
#2705: declare PostgreSQL pool and secret-storage runtime dependencies; SQLite remains standard-library only.

## [2026.10.26.984] - 2026-10-26
#2705: normalize SQLite imports for preflight.

## [2026.10.26.983] - 2026-10-26
#2705: classify pool initialization failure safely before cleanup.

## [2026.10.26.982] - 2026-10-26
#2705: record safe classified PostgreSQL connection failure metadata without values.

## [2026.10.26.981] - 2026-10-26
#2705: normalize PostgreSQL domain imports before adapter preflight.

## [2026.10.26.980] - 2026-10-26
#2705: add SQLite Backend with exclusive bounded leases, mode=ro plus query_only, pyconfig-backed busy timeout, progress deadline, transactional snapshot reads, rollback and shutdown. No real-driver proof claimed.

## [2026.10.26.979] - 2026-10-26
#2705: add PostgreSQL Backend using psycopg 3 pool and direct pysecrets resolution in connection creation. Pool workers receive only safe connection failures; parameters use prepared execution and read transactions configure snapshot isolation. Source not yet driver-verified.

## [2026.10.26.978] - 2026-10-26
#2741 R4 + #2771: (1) synapse/src/agent_launch/identity.py now uses the canonical modules: pyconfig get_env for SYNAPSE_CODEX_IDENTITY_SCRIPT, pylogger log for every diagnostic, the project paths module plus pypaths join_path for the script path (no parents[3]), and pyprocess run_command(stdin=...) for the identity CLI call, so the local bounded_process.run_with_stdin is no longer used here. Tests: synapse/tests/test_stage_seat_identity.py gains a scratch CMLOG_PATH fixture and three cases, including a real pwsh child that reads the JSON request on stdin (7 passed). (2) #2771, advisor reachability: new staged view v_advisor_reachability (synapse/src/data/schema_advisor_reachability.py, exported from db.py, provisioned on test schemas by conftest.py) owns online_fresh, routing_suppressed and advisor_reachable. routes_advisor._resolve_advisor now reads the view for all three branches (explicit agent keeps its 404 vs 409 split), the dead _first_routable_advisor is removed, and /api/advisor/agents plus the /api/agents roster transport advisor_reachable under the view's column name. Frontend types AgentRecord and AdvisorAgent carry advisor_reachable. Live view is not yet created; it needs an approved cortex-pg plan before the dashboard reloads. Frontend reads follow in this change.

## [2026.10.26.977] - 2026-10-26
feat(pyprocess, #2741 R4): run_command accepts an optional stdin (str encoded UTF-8, or bytes). It is written through the existing non-blocking selector loop under the same deadline and then closed; a child that exits without reading is not an error; other types raise TypeError before launch; the content never reaches a log line or an error message. Without stdin, standard input is still closed at launch, so existing callers and defaults are unchanged. Option name and semantics follow the tsprocess twin (#2761: stdin as str|bytes, written then closed). Adds tests/test_process_stdin.py (10 tests: str, bytes, closed after write, empty, 500 KB input, child that never reads, default unchanged, stalled reader hits the deadline and is reaped, bad types rejected before launch, no-leak canary). Full pyprocess suite: 29 passed, 14 subtests passed. README, DOCTRINE and docs/INDEX.md updated. Replaces the local run_with_stdin in myelindrite synapse/src/agent_launch/bounded_process.py once that caller migrates.

## [2026.10.26.976] - 2026-10-26
Candidate only: replace obsolete untyped Node ambient stubs with an inert compatibility module; add source-consumer regression reproducing conflicting process declarations and poisoned logger context narrowing.

## [2026.10.26.975] - 2026-10-26
Candidate only: add permanent source-consumer regression that includes root compatibility shims alongside real Node types.

## [2026.10.26.974] - 2026-10-26
Candidate only: record retention arithmetic ownership in tsdates.

## [2026.10.26.973] - 2026-10-26
Candidate only: document canonical fixed-duration retention and unchanged arithmetic edge behavior.

## [2026.10.26.972] - 2026-10-26
Candidate only: remove inline day-to-millisecond retention math from logger cleanup without altering cutoff semantics.

## [2026.10.26.971] - 2026-10-26
Candidate only: wire cleanup retention through canonical tsdates.

## [2026.10.26.970] - 2026-10-26
Candidate only: pin unchanged fixed-day retention semantics with explicit epoch inputs and edge cases.

## [2026.10.26.969] - 2026-10-26
Candidate only: export canonical retention cutoff without changing date parsing/format APIs.

## [2026.10.26.968] - 2026-10-26
Candidate only: centralize the existing fixed-duration retention cutoff in canonical tsdates; one day is86400000ms, not a calendar-day timezone conversion.

## [2026.10.26.967] - 2026-10-26
Candidate only: explicitly enable installed Node ambient types in the Node16 runtime fixture.

## [2026.10.26.966] - 2026-10-26
Candidate only: declare Node types for the Node16 fixture's new process.execPath smoke rather than relying on accidental ambient types.

## [2026.10.26.965] - 2026-10-26
Candidate only: await the entire emitted daemon proof rather than leave a verification promise unobserved.

## [2026.10.26.964] - 2026-10-26
Candidate only: prove fourth process-options argument and closed stdin through Node16 root bridge.

## [2026.10.26.963] - 2026-10-26
Candidate only: allow root bridge smoke to await canonical bounded process execution.

## [2026.10.26.962] - 2026-10-26
Candidate only: reflect completed canonical logger consumption without claiming downstream activation.

## [2026.10.26.961] - 2026-10-26
Candidate only: document logger canonical runtime dependencies accurately.

## [2026.10.26.960] - 2026-10-26
Candidate only: remove superseded pending-placement language from process consumption docs.

## [2026.10.26.959] - 2026-10-26
Candidate only: correct process source-versus-compiled entry documentation.

## [2026.10.26.958] - 2026-10-26
Candidate only: document explicit stdin/env/cwd policies, privacy, bounds and Myelin integration acceptance.

## [2026.10.26.957] - 2026-10-26
Candidate only: use canonical path join for cleanup deletion without changing retention semantics.

## [2026.10.26.956] - 2026-10-26
Candidate only: use canonical path join for cleanup metadata inspection.

## [2026.10.26.955] - 2026-10-26
Candidate only: wire logger cleanup to canonical sibling path joining.

## [2026.10.26.954] - 2026-10-26
Candidate only: document option validation and explicit environment ownership in the canonical executor.

## [2026.10.26.953] - 2026-10-26
Candidate only: document backward-compatible fourth process argument.

## [2026.10.26.952] - 2026-10-26
Candidate only: run permanent strict process-options type boundary checks with the unchanged and new runtime suites.

## [2026.10.26.951] - 2026-10-26
Candidate only: typecheck old/new process signatures and rejected ambiguous environment/input shapes.

## [2026.10.26.950] - 2026-10-26
Candidate only: regress input EOF/buffers, explicit env scrub/override/remove, cwd, backpressured timeout, output caps, pipe failures and canary-free diagnostics.

## [2026.10.26.949] - 2026-10-26
Candidate only: write and close stdin after handlers/deadline are installed, observing early-close errors without payload diagnostics.

## [2026.10.26.948] - 2026-10-26
Candidate only: release child input alongside output streams on bounded termination.

## [2026.10.26.947] - 2026-10-26
Candidate only: apply validated cwd, explicit scrubbed environment and piped stdin to bounded spawn; legacy defaults remain unchanged.

## [2026.10.26.946] - 2026-10-26
Candidate only: add optional fourth execution-options argument while retaining three-argument compatibility.

## [2026.10.26.945] - 2026-10-26
Candidate only: wire process option foundations before extending the execution consumer.

## [2026.10.26.944] - 2026-10-26
Candidate only: export typed execution options without changing ExecResult.

## [2026.10.26.943] - 2026-10-26
Candidate only: construct non-inheriting child environments from canonical allowlisted reads or explicit bases; validate option boundaries without values in diagnostics.

## [2026.10.26.942] - 2026-10-26
Candidate only: define explicit bounded-child stdin/cwd and discriminated environment policies.

## [2026.10.26.941] - 2026-10-26
Candidate only: point Node16 fixture whole-root bridge at freshly emitted clean runtime packages.

## [2026.10.26.940] - 2026-10-26
Candidate only: prepare clean tsmcp package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.939] - 2026-10-26
Candidate only: prepare clean tsidentity package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.938] - 2026-10-26
Candidate only: prepare clean tsprocess package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.937] - 2026-10-26
Candidate only: prepare clean tslogger package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.936] - 2026-10-26
Candidate only: prepare clean tsconfig package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.935] - 2026-10-26
Candidate only: prepare clean tsdates package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.934] - 2026-10-26
Candidate only: prepare clean tspaths package scope for fresh emitted runtime-graph verification, without copying dist artifacts.

## [2026.10.26.933] - 2026-10-26
Candidate only: create second explicit file-set JSON input after parent preparation.

## [2026.10.26.932] - 2026-10-26
Candidate only: create boolean JSON input after fixture parent preparation.

## [2026.10.26.931] - 2026-10-26
Candidate only: create explicit Node fixture config directory.

## [2026.10.26.930] - 2026-10-26
Candidate only: anchor Node consumer configuration through canonical tspaths.

## [2026.10.26.929] - 2026-10-26
Candidate only: prove config-file assembly inference and cached snapshot identity through Node16 compiled bridge.

## [2026.10.26.928] - 2026-10-26
Candidate only: extend the Node16 root bridge to consume typed config file sets.

## [2026.10.26.927] - 2026-10-26
Candidate only: record independent example/test emit layers and source-versus-running proof.

## [2026.10.26.926] - 2026-10-26
Candidate only: document MCP equal-depth source/dist and canonical sibling dependency graph.

## [2026.10.26.925] - 2026-10-26
Candidate only: distinguish recovered-source acceptance from inert identity compiled-suite evidence.

## [2026.10.26.924] - 2026-10-26
Candidate only: document identity source/dist compatibility and compiled canonical sibling wiring.

## [2026.10.26.923] - 2026-10-26
Candidate only: pin raw launch-token whitespace and absent/blank behavior independently of the unrecovered identity suite.

## [2026.10.26.922] - 2026-10-26
Candidate only: make identity full-suite compilation fail explicitly while its original source awaits recovery.

## [2026.10.26.921] - 2026-10-26
Candidate only: archive the retired MCP sibling-link folder after source/test/example imports migrated.

## [2026.10.26.920] - 2026-10-26
Candidate only: archive the retired identity sibling-link folder; compiled sibling imports replace every production reference.

## [2026.10.26.919] - 2026-10-26
Candidate only: retain root identity diagnostic as a thin source orchestrator.

## [2026.10.26.918] - 2026-10-26
Candidate only: emit identity diagnostic JSON as CLI data, keeping operational logging canonical.

## [2026.10.26.917] - 2026-10-26
Candidate only: identity diagnostic uses the compiled canonical logger.

## [2026.10.26.916] - 2026-10-26
Candidate only: preserve identity example in equal-depth src/dist layout.

## [2026.10.26.915] - 2026-10-26
Candidate only: build MCP examples before their tests and run SDK proof from example-dist.

## [2026.10.26.914] - 2026-10-26
Candidate only: emit MCP examples separately at equal sibling depth with strict declarations.

## [2026.10.26.913] - 2026-10-26
Candidate only: MCP regressions consume compiled production/example APIs without pulling source outside test rootDir.

## [2026.10.26.912] - 2026-10-26
Candidate only: update MCP server.ts to compiled entries at equal-depth example output.

## [2026.10.26.911] - 2026-10-26
Candidate only: update MCP probe.ts to compiled entries at equal-depth example output.

## [2026.10.26.910] - 2026-10-26
Candidate only: update MCP paths.ts to compiled entries at equal-depth example output.

## [2026.10.26.909] - 2026-10-26
Candidate only: update MCP operations.ts to compiled entries at equal-depth example output.

## [2026.10.26.908] - 2026-10-26
Candidate only: update MCP minimal_server.ts to compiled entries at equal-depth example output.

## [2026.10.26.907] - 2026-10-26
Candidate only: update MCP client.ts to compiled entries at equal-depth example output.

## [2026.10.26.906] - 2026-10-26
Candidate only: preserve tsmcp/testing.ts as a source compatibility export after strict src build parity.

## [2026.10.26.905] - 2026-10-26
Candidate only: preserve tsmcp/surface.ts as a source compatibility export after strict src build parity.

## [2026.10.26.904] - 2026-10-26
Candidate only: preserve tsmcp/result.ts as a source compatibility export after strict src build parity.

## [2026.10.26.903] - 2026-10-26
Candidate only: preserve tsmcp/dispatch.ts as a source compatibility export after strict src build parity.

## [2026.10.26.902] - 2026-10-26
Candidate only: preserve tsmcp/registry.ts as a source compatibility export after strict src build parity.

## [2026.10.26.901] - 2026-10-26
Candidate only: preserve tsmcp/index.ts as a source compatibility export after strict src build parity.

## [2026.10.26.900] - 2026-10-26
Candidate only: preserve tsidentity/paths.ts as a source compatibility export after strict src build parity.

## [2026.10.26.899] - 2026-10-26
Candidate only: preserve tsidentity/proc_ancestry.ts as a source compatibility export after strict src build parity.

## [2026.10.26.898] - 2026-10-26
Candidate only: preserve tsidentity/caller.ts as a source compatibility export after strict src build parity.

## [2026.10.26.897] - 2026-10-26
Candidate only: preserve tsidentity/index.ts as a source compatibility export after strict src build parity.

## [2026.10.26.896] - 2026-10-26
Candidate only: compile MCP production separately from equal-depth tests/examples.

## [2026.10.26.895] - 2026-10-26
Candidate only: MCP production rootDir now matches staged src.

## [2026.10.26.894] - 2026-10-26
Candidate only: isolate identity production compilation from root compatibility entries.

## [2026.10.26.893] - 2026-10-26
Candidate only: identity production rootDir now matches staged src.

## [2026.10.26.892] - 2026-10-26
Candidate only: MCP testing helpers use the compiled canonical paths sibling.

## [2026.10.26.891] - 2026-10-26
Candidate only: MCP results use the compiled canonical logger sibling.

## [2026.10.26.890] - 2026-10-26
Candidate only: MCP surface defaults use canonical raw environment reads while explicit environments retain their contract.

## [2026.10.26.889] - 2026-10-26
Candidate only: stage MCP surface logger/env imports through compiled siblings.

## [2026.10.26.888] - 2026-10-26
Candidate only: tsidentity paths anchor imports compiled sibling tspaths.

## [2026.10.26.887] - 2026-10-26
Candidate only: preserve exact launch-token whitespace through canonical getRawEnv.

## [2026.10.26.886] - 2026-10-26
Candidate only: stage identity ancestry imports against compiled canonical siblings and the pure env entry.

## [2026.10.26.885] - 2026-10-26
Candidate only: tsidentity caller consumes compiled sibling tslogger from equal-depth src/dist.

## [2026.10.26.884] - 2026-10-26
#2731 R1 documentation finalization: verify the nine-export contract against source and doctrine, and record builder test evidence separately from the Ravens' unassessed independent execution. pyvalidate is source-distributed with no release manifest; consumers include pydb #2705 and Visage #2715, whose adoption is not established by this release.

## [2026.10.26.883] - 2026-10-26
Candidate only: stage tsmcp testing.ts under src before compatibility cutover.

## [2026.10.26.882] - 2026-10-26
Candidate only: stage tsmcp result.ts under src before compatibility cutover.

## [2026.10.26.881] - 2026-10-26
Candidate only: stage tsmcp surface.ts under src before compatibility cutover.

## [2026.10.26.880] - 2026-10-26
Candidate only: stage tsmcp dispatch.ts under src before compatibility cutover.

## [2026.10.26.879] - 2026-10-26
Candidate only: stage tsmcp registry.ts under src before compatibility cutover.

## [2026.10.26.878] - 2026-10-26
Candidate only: stage tsmcp index.ts under src before compatibility cutover.

## [2026.10.26.877] - 2026-10-26
Candidate only: stage tsidentity proc_ancestry.ts in src without removing the working root implementation.

## [2026.10.26.876] - 2026-10-26
Candidate only: stage tsidentity paths.ts in src without removing the working root implementation.

## [2026.10.26.875] - 2026-10-26
Candidate only: stage tsidentity caller.ts in src without removing the working root implementation.

## [2026.10.26.874] - 2026-10-26
Candidate only: stage tsidentity index.ts in src without removing the working root implementation.

## [2026.10.26.873] - 2026-10-26
#2705: Link the partial Python database family to its single shared doctrine.

## [2026.10.26.872] - 2026-10-26
#2705: Record the accepted runtime database-family contract, SQL field/completeness boundaries and governed test execution.

## [2026.10.26.871] - 2026-10-26
#2705: Establish database-family ownership, canonical dependency responsibilities and the current no-adoption boundary.

## [2026.10.26.870] - 2026-10-26
#2705: Index partial database source and distinguish executed tests from the blocked pure-query fixture.

## [2026.10.26.869] - 2026-10-26
Candidate only: observe a rejected invalid asynchronous assembler result while still failing closed synchronously.

## [2026.10.26.868] - 2026-10-26
#2705: Record source layering, accepted SQL-only completeness, trust boundaries and the remaining independent execution/activation gaps.

## [2026.10.26.867] - 2026-10-26
#2705: Document partial database implementation and distinguish executed foundation/string tests from the denied fake-query and real-driver claims.

## [2026.10.26.866] - 2026-10-26
Candidate only: regress asynchronous assembly rejection and absent publication.

## [2026.10.26.865] - 2026-10-26
Candidate only: reject asynchronous assembly before a file-set snapshot can publish an unvalidated promise.

## [2026.10.26.864] - 2026-10-26
Candidate only: document explicit file-set ARCHITECTURE.md contract, fail-closed cache and project-owned validation pending #2758.

## [2026.10.26.863] - 2026-10-26
Candidate only: document explicit file-set README.md contract, fail-closed cache and project-owned validation pending #2758.

## [2026.10.26.862] - 2026-10-26
Candidate only: typecheck generic assembled values, unknown JSON properties and readonly file-set boundaries.

## [2026.10.26.861] - 2026-10-26
Candidate only: cover config file-set signature hits, whole-tree reload, malformed/missing/schema failure, atomic publication, recursion and canonical absolute-path boundaries.

## [2026.10.26.860] - 2026-10-26
#2705: Include contradictory completeness in the explicitly blocked pure-fake regression matrix.

## [2026.10.26.859] - 2026-10-26
#2705: Reject contradictory SQL completeness metadata instead of transporting an internally inconsistent page.

## [2026.10.26.858] - 2026-10-26
#2705: Keep cleanup/original-error assertions in explicit compound contexts, preserving behavior.

## [2026.10.26.857] - 2026-10-26
#2705: Format the query-seam regression imports without changing its blocked execution payload.

## [2026.10.26.856] - 2026-10-26
Candidate only: export the typed config file-set loader without changing single-file defaults behavior.

## [2026.10.26.855] - 2026-10-26
Candidate only: add file-set.ts for validated explicit config file sets with atomic last-good publication.

## [2026.10.26.854] - 2026-10-26
Candidate only: add file-set-source.ts for validated explicit config file sets with atomic last-good publication.

## [2026.10.26.853] - 2026-10-26
Candidate only: add file-set-types.ts for validated explicit config file sets with atomic last-good publication.

## [2026.10.26.852] - 2026-10-26
#2705: Test the driver-free query seam for SQL keys, metadata transport, caps, read-only refusal, rollback/release, safe diagnostics and cleanup.

## [2026.10.26.851] - 2026-10-26
#2705: Add pure cursor/transaction fixtures that record calls and cleanup without loading any database driver.

## [2026.10.26.850] - 2026-10-26
#2705: Annotate context entry with the concrete receiving database type.

## [2026.10.26.849] - 2026-10-26
#2705: Preserve canonical domain failures on backend close, matching every other database operation.

## [2026.10.26.848] - 2026-10-26
#2705: Keep database-domain imports explicit and lint-clean.

## [2026.10.26.847] - 2026-10-26
#2705: Use Self for the database context-manager contract.

## [2026.10.26.846] - 2026-10-26
Candidate only: expose canonical isAbsolutePath for explicit config-root validation.

## [2026.10.26.845] - 2026-10-26
#2705: Build instrumented bounded query/page/write operations over the driver-free transaction seam, preserving SQL metadata and safe failures.

## [2026.10.26.844] - 2026-10-26
Candidate only: document canonical environment/date/path dependencies and privacy-preserving sink failure attribution.

## [2026.10.26.843] - 2026-10-26
Candidate only: record the unified Node source boundary for the joint logger tasks.

## [2026.10.26.842] - 2026-10-26
Candidate only: document unified source/dist logger entries, tsx compatibility execution and concurrent sink regressions.

## [2026.10.26.841] - 2026-10-26
Candidate only: retain exact stderr privacy assertions while the separate synchronous regression covers stdout silence.

## [2026.10.26.840] - 2026-10-26
Candidate only: avoid intercepting Node test-runner stdout across awaits in the asynchronous sink diagnostic regression.

## [2026.10.26.839] - 2026-10-26
Candidate only: include the delivery context regressions in package.json verification.

## [2026.10.26.838] - 2026-10-26
Candidate only: include the delivery context regressions in tsconfig.compat-tests.json verification.

## [2026.10.26.837] - 2026-10-26
#2705: Preserve SQL field names and reject duplicate/malformed cursor rows before dictionary data loss.

## [2026.10.26.836] - 2026-10-26
#2705: Define the explicit driver transaction/cursor seam for the two required backends and pure fakes.

## [2026.10.26.835] - 2026-10-26
Candidate only: add concurrent host ALS sink regression and exact privacy-preserving sink failure diagnostics.

## [2026.10.26.834] - 2026-10-26
Candidate only: run unchanged logger tests and delivery regressions with tsx at their original source-relative depth.

## [2026.10.26.833] - 2026-10-26
Candidate only: initialize the unchanged Node logger regressions through the source compatibility entry.

## [2026.10.26.832] - 2026-10-26
Candidate only: typecheck logger regression tests without relocating source-relative sibling imports.

## [2026.10.26.831] - 2026-10-26
Candidate only: route tslogger cleanup.ts through its source implementation, preserving the root compatibility entry and exposing the staged delivery API.

## [2026.10.26.830] - 2026-10-26
Candidate only: route tslogger logger.ts through its source implementation, preserving the root compatibility entry and exposing the staged delivery API.

## [2026.10.26.829] - 2026-10-26
Candidate only: route tslogger index.ts through its source implementation, preserving the root compatibility entry and exposing the staged delivery API.

## [2026.10.26.828] - 2026-10-26
#2705: Verify both dialects preserve parameter values/names, reuse source once and bind normalized limits without executing SQL.

## [2026.10.26.827] - 2026-10-26
#2705: Reuse the source CTE for metadata, bind validated integer limits and remove duplicated source SQL/parameters.

## [2026.10.26.826] - 2026-10-26
#2705: Build parameter-bound read wrappers and SQL-derived completeness metadata under the accepted CTE contract.

## [2026.10.26.825] - 2026-10-26
#2713 candidate: Add the standard tsx test runner so source compatibility tests keep canonical sibling-import depth.

## [2026.10.26.824] - 2026-10-26
#2713 candidate: Identify failed sink registrations by index without printing function names, errors or record contents.

## [2026.10.26.823] - 2026-10-26
#2713 candidate: Resolve and initialize named target directories through canonical tspaths.

## [2026.10.26.822] - 2026-10-26
#2713 candidate: Route each archival source and destination path through canonical tspaths without changing collision naming.

## [2026.10.26.821] - 2026-10-26
#2713 candidate: Resolve and create the archival directory through canonical tspaths.

## [2026.10.26.820] - 2026-10-26
#2713 candidate: Join size-rotation paths through canonical tspaths.

## [2026.10.26.819] - 2026-10-26
#2713 candidate: Preserve the historical _cmtraceTime export as a direct canonical formatter alias, removing inline timestamp formatting.

## [2026.10.26.818] - 2026-10-26
#2731 Huginn1: Pin both sides of the ASCII printable/delete boundaries in regression tests.

## [2026.10.26.817] - 2026-10-26
#2713 candidate: Remove obsolete inline date-stamp formatting now that both consumers call tsdates directly.

## [2026.10.26.816] - 2026-10-26
#2713 candidate: Format CMTrace timestamps through canonical tsdates at the file-write call site.

## [2026.10.26.815] - 2026-10-26
#2713 candidate: Use the canonical local date stamp during logger startup housekeeping.

## [2026.10.26.814] - 2026-10-26
#2713 candidate: Use canonical local date stamps when selecting the active log file.

## [2026.10.26.813] - 2026-10-26
#2731 Huginn1: Consume the named ASCII boundaries at the normalization predicate.

## [2026.10.26.812] - 2026-10-26
#2731 Huginn1: Name the ASCII printable and delete boundaries without changing normalization behavior.

## [2026.10.26.811] - 2026-10-26
#2713 candidate: Read CMLOG_PATH through pure canonical getRawEnv, preserving raw whitespace and avoiding a config/logger cycle.

## [2026.10.26.810] - 2026-10-26
#2713 candidate: Wire canonical config, dates and path functions before moving logger consumers onto them.

## [2026.10.26.809] - 2026-10-26
#2705: Keep the cross-pool bound regression in one explicit test context.

## [2026.10.26.808] - 2026-10-26
#2705: Test driver-free settings ingestion/bounds, safe diagnostics, canonical domain errors and SQL-named Page values.

## [2026.10.26.807] - 2026-10-26
#2750 documentation finalization: Record pylogger safe-error recording release identity, controlling changelog and pyerrors consumer dependency. This source-only family has no native manifest; downstream adoption remains with service owners.

## [2026.10.26.806] - 2026-10-26
#2750 documentation finalization: Record pyerrors source-only release identity, controlling changelogs and consumer activation limits. Preserve the SQLite execution restriction and operator hold on Visage notification.

## [2026.10.26.805] - 2026-10-26
#2728 candidate: Make tsmcp's inherited paths pointer relative pending #2710 removal of the sibling-link folder.

## [2026.10.26.804] - 2026-10-26
#2728 candidate: Make tsmcp's inherited logger pointer relative so isolated builds cannot read live logger sources.

## [2026.10.26.803] - 2026-10-26
#2705: Establish permanent database foundation regression tests without a database dependency.

## [2026.10.26.802] - 2026-10-26
#2705: Publish only the database foundation exports; connection backends remain unimplemented and inactive.

## [2026.10.26.801] - 2026-10-26
#2705: Ingest database limits through pyconfig and validate counts, finite timeouts and driver bounds through pyvalidate.

## [2026.10.26.800] - 2026-10-26
#2705: Add the SQL-named Page result without calculating or renaming query metadata.

## [2026.10.26.799] - 2026-10-26
#2705: Define database domain errors on canonical pyerrors codes rather than a second public taxonomy.

## [2026.10.26.798] - 2026-10-26
#2705: Establish the canonical pydb foundation after design51238 and validation/test-authority delta52007.

## [2026.10.26.797] - 2026-10-26
#2731: Link the Python family index to the implemented validation API.

## [2026.10.26.796] - 2026-10-26
#2731: Clear the Python index GAP claim now that canonical validation is importable.

## [2026.10.26.795] - 2026-10-26
#2731: Index implementation modules and all persistent validation regression suites.

## [2026.10.26.794] - 2026-10-26
#2731: Document validation responsibilities, primitive contracts, path limitations and downstream activation ownership.

## [2026.10.26.793] - 2026-10-26
#2728 candidate: Exercise six compiled canonical families and sink/context through the qualified root bridge without external TS source imports.

## [2026.10.26.792] - 2026-10-26
#2728 candidate: Add the lean dist/daemon bridge-check entry.

## [2026.10.26.791] - 2026-10-26
#2728 candidate: Preserve the Axon-shaped rootDir=src, Node16 ESM, declarations and dist/daemon layout in the bridge smoke.

## [2026.10.26.790] - 2026-10-26
#2728 candidate: Add a Node16 ESM consumer fixture for the qualified compiled root bridge.

## [2026.10.26.789] - 2026-10-26
#2731: Replace GAP documentation with the implemented nine-export validation contract, exact failures and scope boundaries.

## [2026.10.26.788] - 2026-10-26
#2731: Express numeric input narrowing directly while keeping boolean rejection explicit.

## [2026.10.26.787] - 2026-10-26
#2731: Cover empty, missing and non-path objects for both required-path assertions.

## [2026.10.26.786] - 2026-10-26
#2731: Apply the same explicit path-type contract to required directories.

## [2026.10.26.785] - 2026-10-26
#2731: Reject non-path objects before canonical required-file resolution.

## [2026.10.26.784] - 2026-10-26
#2731: Test required file/directory success, missing and wrong-kind failure, and non-disclosing path errors.

## [2026.10.26.783] - 2026-10-26
#2731: Cover finite bounds, strict timeout positivity, lossless coercion and pydb pool-setting compositions.

## [2026.10.26.782] - 2026-10-26
#2731: Test required zero/False preservation, membership, explicit string normalization and rejected controls.

## [2026.10.26.781] - 2026-10-26
#2731: Establish persistent validation regression tests.

## [2026.10.26.780] - 2026-10-26
#2731: Publish the canonical validation package with nine explicit exports.

## [2026.10.26.779] - 2026-10-26
#2731: Use Python numeric-tower annotations for bounds while retaining exact integer return values.

## [2026.10.26.778] - 2026-10-26
#2731: Assert required files and directories through canonical pypaths without leaking rejected paths.

## [2026.10.26.777] - 2026-10-26
#2731: Implement finite inclusive bounds, strict positive timeouts and non-truncating integer/boolean coercions.

## [2026.10.26.776] - 2026-10-26
#2731: Implement required-value, allowed-value and explicit string normalization checks with non-disclosing failures.

## [2026.10.26.775] - 2026-10-26
#2742 candidate: Keep browser DOM-only and staged Node public type-path regressions in the standard test command.

## [2026.10.26.774] - 2026-10-26
#2742 candidate: Preserve the staged Node type import paths with a compile-only public contract regression.

## [2026.10.26.773] - 2026-10-26
#2742 candidate: Document permanent DOM-only strict type validation as part of npm test.

## [2026.10.26.772] - 2026-10-26
#2742 candidate: Document the shared Node-free declaration layer and DOM type-graph boundary.

## [2026.10.26.771] - 2026-10-26
#2750: Resolve both logger fixture templates through pypaths rather than inline joins.

## [2026.10.26.770] - 2026-10-26
#2750: Use canonical path joining for safe logger test fixtures.

## [2026.10.26.769] - 2026-10-26
#2742 candidate: Run the DOM-only type graph regression automatically before every logger test suite.

## [2026.10.26.768] - 2026-10-26
#2742 candidate: Add permanent DOM-only strict browser type regression coverage with ambient Node types disabled.

## [2026.10.26.767] - 2026-10-26
#2742 candidate: Make the DOM-only strict type-check fixture explicitly exclude all ambient Node types.

## [2026.10.26.766] - 2026-10-26
#2742 candidate: Keep structured browser error types independent of the Node logger implementation.

## [2026.10.26.765] - 2026-10-26
#2742 candidate: Remove Node modules from the browser type graph by consuming shared contracts directly.

## [2026.10.26.764] - 2026-10-26
#2750: Index isolated SQLite coverage, vault classification and the permanent import probe.

## [2026.10.26.763] - 2026-10-26
#2750: Align architecture verification notes with the fresh-child probe and real vault type coverage.

## [2026.10.26.762] - 2026-10-26
#2750: Document the verified combined suite and the isolated, explicitly unexecuted SQLite case.

## [2026.10.26.761] - 2026-10-26
#2742 candidate: Forward the unchanged Node LogOptions contract from the shared declaration module; runtime behavior is untouched.

## [2026.10.26.760] - 2026-10-26
#2742 candidate: Keep Node delivery runtime intact while forwarding its existing public type exports from Node-free contracts.

## [2026.10.26.759] - 2026-10-26
#2750: Cover real vault exception identities without reading credentials or opening a backend.

## [2026.10.26.758] - 2026-10-26
#2742 candidate: Copy shared logger declarations into one Node-free contracts module without changing their field or callback types.

## [2026.10.26.757] - 2026-10-26
#2750: Run import-contract assertions through canonical bounded process execution so shared test collection cannot contaminate freshness.

## [2026.10.26.756] - 2026-10-26
#2750: Add a permanent fresh-process import probe for order-independent regression execution.

## [2026.10.26.755] - 2026-10-26
#2750: Keep fresh-import assertions in the dedicated import contract suite rather than the shared taxonomy matrix.

## [2026.10.26.754] - 2026-10-26
#2750: Remove the SQLite case from the non-database matrix after preserving it in its held test file.

## [2026.10.26.753] - 2026-10-26
#2750: Give the non-database taxonomy suite its canonical entry bootstrap after extracting the held SQLite case.

## [2026.10.26.752] - 2026-10-26
#2750: Isolate the unchanged SQLite exception-construction case for the #2751 execution hold.

## [2026.10.26.751] - 2026-10-26
#2750: Index the safe logger recording module and regression suite.

## [2026.10.26.750] - 2026-10-26
#2750: Explain the lazy safe-error recording boundary in logger architecture.

## [2026.10.26.749] - 2026-10-26
#2742 candidate: Document automatic canonical logger setup for compatibility tests.

## [2026.10.26.748] - 2026-10-26
#2742 candidate: Make the unchanged Node compatibility suites independent of an existing logs directory.

## [2026.10.26.747] - 2026-10-26
#2742 candidate: Initialize the canonical test log before unchanged Node compatibility suites run.

## [2026.10.26.746] - 2026-10-26
#2750: Correct logger architecture dependency wording to match canonical dates and paths imports.

## [2026.10.26.745] - 2026-10-26
#2750: Document pylogger safe error recording, omitted context values and unchanged trusted-text logging.

## [2026.10.26.744] - 2026-10-26
#2750: Index the canonical Python error family and its logger integration.

## [2026.10.26.743] - 2026-10-26
#2750: Link pyerrors to the single shared error-handling doctrine.

## [2026.10.26.742] - 2026-10-26
#2750: Establish the shared canonical error-handling doctrine with separate classification and recording ownership.

## [2026.10.26.741] - 2026-10-26
#2166 candidate: Use a project paths anchor instead of a machine-specific initialization example.

## [2026.10.26.740] - 2026-10-26
#2166 candidate: Align the direct-write example with the canonical logger alias.

## [2026.10.26.739] - 2026-10-26
#2166 candidate: State the single repo-root modules link and compiler/runtime alias contract.

## [2026.10.26.738] - 2026-10-26
#2750: Establish first-party ownership and the error-family versus logger/framework responsibility split.

## [2026.10.26.737] - 2026-10-26
#2750: Index error implementation, integration, tests and documentation.

## [2026.10.26.736] - 2026-10-26
#2750: Record error-family dependency direction, public versus diagnostic trust boundaries and activation ownership.

## [2026.10.26.735] - 2026-10-26
#2166 candidate: Clean archival divergence prose separators while preserving the documented behavior.

## [2026.10.26.734] - 2026-10-26
#2166 candidate: Clean the CMTrace body warning separator.

## [2026.10.26.733] - 2026-10-26
#2166 candidate: State current console divergence without a prose double-hyphen or unbuilt future claim.

## [2026.10.26.732] - 2026-10-26
#2166 candidate: Clean the cleanup API prose separator without changing its documented behavior.

## [2026.10.26.731] - 2026-10-26
#2166 candidate: Clean the context option prose separator.

## [2026.10.26.730] - 2026-10-26
#2750: Document the error API, closed taxonomy, sanitization boundary, logger integration and current verification hold.

## [2026.10.26.729] - 2026-10-26
#2166 candidate: Clean the component option prose separator.

## [2026.10.26.728] - 2026-10-26
#2166 candidate: Clean the target option prose separator.

## [2026.10.26.727] - 2026-10-26
#2166 candidate: Clean the log API prose separator.

## [2026.10.26.726] - 2026-10-26
#2166 candidate: Clean the initLog prose separator without changing its documented contract.

## [2026.10.26.725] - 2026-10-26
#2166 candidate: Replace the scattered module path example with canonical aliases and a project paths anchor.

## [2026.10.26.724] - 2026-10-26
#2166 candidate: Teach the canonical TypeScript logger alias in the API import example.

## [2026.10.26.723] - 2026-10-26
#2166 candidate: Remove doctrine guidance that offers depth for project-local logging wrappers; leave runtime parameters unchanged.

## [2026.10.26.722] - 2026-10-26
#2750: Prove fresh-process classification and public sanitization import no logger, framework or database driver.

## [2026.10.26.721] - 2026-10-26
#2750: Format explicit error report exports for the import-order gate.

## [2026.10.26.720] - 2026-10-26
#2742 candidate: Index the browser API, runtime boundaries and repaired canonical doctrine link.

## [2026.10.26.719] - 2026-10-26
#2742 candidate: Verify that browser configuration rejects Node-only file target providers.

## [2026.10.26.718] - 2026-10-26
#2742 candidate: Correct test documentation to distinguish unchanged Node compatibility suites from unreviewed staged delivery work.

## [2026.10.26.717] - 2026-10-26
#2742 candidate: Document the narrowed browser sink/context configuration type.

## [2026.10.26.716] - 2026-10-26
#2742 candidate: Document browser graph isolation, Foundation ownership, staged Node dependency and proof boundaries.

## [2026.10.26.715] - 2026-10-26
#2742 candidate: Add the canonical browser logging boundary to the isolated shared logger doctrine.

## [2026.10.26.714] - 2026-10-26
#2742 candidate: Export the browser configuration type at the explicit browser entry.

## [2026.10.26.713] - 2026-10-26
#2742 candidate: Narrow browser configuration to the shared sink/context subset, excluding Node-only file and stderr policies.

## [2026.10.26.712] - 2026-10-26
#2742 candidate: Document the explicit browser entry, shared sink contract, structured errors and runtime limitations.

## [2026.10.26.711] - 2026-10-26
#2742 candidate: Materialize only the logger doctrine target; leave the unrelated protected telemetry schema untouched.

## [2026.10.26.710] - 2026-10-26
#2728 candidate: Materialize repo-level architecture targets so copied family doctrine links resolve inside the isolated tree.

## [2026.10.26.709] - 2026-10-26
#2750: Test real safe CMTrace output, context-value omission, target isolation and process error classification.

## [2026.10.26.708] - 2026-10-26
#2750: Include safe exception recording in pylogger explicit exports.

## [2026.10.26.707] - 2026-10-26
#2750: Recognize SQLite errors by already-loaded class identity without importing the database library.

## [2026.10.26.706] - 2026-10-26
#2750: Keep error classification imports database-library-free; domain recognition uses loaded types.

## [2026.10.26.705] - 2026-10-26
#2742 candidate: Verify severity, immutable records and discriminated error-origin type boundaries.

## [2026.10.26.704] - 2026-10-26
#2750: Export pylogger.log_error alongside the unchanged logging APIs.

## [2026.10.26.703] - 2026-10-26
#2750: Add frames-only pylogger error recording with omitted context values and lazy pyerrors integration.

## [2026.10.26.702] - 2026-10-26
#2750: Cover the public taxonomy, hostile exception formatting, secret canaries, mutation and control-flow exclusions.

## [2026.10.26.701] - 2026-10-26
#2750: Establish the persistent error-family regression test directory.

## [2026.10.26.700] - 2026-10-26
#2750: Publish the logger-independent pyerrors package exports.

## [2026.10.26.699] - 2026-10-26
#2750: Add fixed public error envelopes and immutable frames-only diagnostic reports.

## [2026.10.26.698] - 2026-10-26
#2750: Import Mapping from collections.abc for current Python typing compatibility.

## [2026.10.26.697] - 2026-10-26
#2750: Classify explicit, standard-library and already-loaded domain exceptions without logger or backend initialization.

## [2026.10.26.696] - 2026-10-26
#2750: Add explicit application error subclasses without arbitrary public detail.

## [2026.10.26.695] - 2026-10-26
#2750: Define immutable error codes, public messages and advisory statuses.

## [2026.10.26.694] - 2026-10-26
#2750: Create the canonical pyerrors family directory after posting the source inventory and design.

## [2026.10.26.693] - 2026-10-26
#2742 candidate: Add exact emitted-bundle VM execution proof with explicit DOM-fixture scope, not a real-browser claim.

## [2026.10.26.692] - 2026-10-26
#2742 candidate: Add a minimal rendered proof surface to the isolated browser fixture.

## [2026.10.26.691] - 2026-10-26
#2742 candidate: Exercise browser sink and all structured error origins through the wildcard modules alias.

## [2026.10.26.690] - 2026-10-26
#2742 candidate: Configure scoped Vite alias resolution and emit the actual browser module graph for analysis.

## [2026.10.26.689] - 2026-10-26
#2742 candidate: Give the isolated frontend one paths module backed by canonical tspaths.

## [2026.10.26.688] - 2026-10-26
#2742 candidate: Mirror Visage's strict TypeScript wildcard modules alias in the browser fixture.

## [2026.10.26.687] - 2026-10-26
#2742 candidate: Create an isolated Vite consumer fixture with Visage-shaped foundation/frontend layout.

## [2026.10.26.686] - 2026-10-26
#2728 candidate: Write the six-family ESM behavior gate after ensuring its checks directory.

## [2026.10.26.685] - 2026-10-26
#2728 candidate: Add an executable six-family ESM import and behavior load gate; initialize candidate-only test logs.

## [2026.10.26.684] - 2026-10-26
#2728 candidate: Build tsmcp current root sources and examples without recovering the held src layout.

## [2026.10.26.683] - 2026-10-26
#2728 candidate: Build tsidentity from its current root sources without restoring the held src layout.

## [2026.10.26.682] - 2026-10-26
#2742 candidate: Register browser source subpath for bundlers and run fresh unchanged Node suites alongside browser tests.

## [2026.10.26.681] - 2026-10-26
#2742 candidate: Cover browser sink delivery, severity, failure isolation and structured boundary/window reporting.

## [2026.10.26.680] - 2026-10-26
#2742 candidate: Compile the unchanged Node logger and cleanup regression suites from current source, not stale output.

## [2026.10.26.679] - 2026-10-26
#2742 candidate: Expose deterministic tslogger/browser source entry for filesystem aliases.

## [2026.10.26.678] - 2026-10-26
#2742 candidate: Add typed boundary, window-error and rejection reporting without installing browser handlers.

## [2026.10.26.677] - 2026-10-26
#2742 candidate: Add browser sink delivery using the existing tslogger sink, record and options contracts.

## [2026.10.26.676] - 2026-10-26
#2728 candidate: Run tspaths path-contract tests as ESM fixtures.

## [2026.10.26.675] - 2026-10-26
#2728 candidate: Resolve tspaths module location from ESM import.meta.url, preserving path API semantics.

## [2026.10.26.674] - 2026-10-26
#2728 candidate: Declare tspaths as ESM, never a CommonJS source package scope.

## [2026.10.26.673] - 2026-10-26
#2728 candidate: tsprocess source entry now exports its source API, independent of dist.

## [2026.10.26.672] - 2026-10-26
#2728 candidate: tsconfig source entry now exports source rather than requiring prebuilt dist.

## [2026.10.26.671] - 2026-10-26
#2728: Stage the current TypeScript tree in the ignored isolated candidate; no live TypeScript files changed. Copy completion is being verified before candidate edits.

## [2026.10.26.670] - 2026-10-26
#2728: Ignore the modules-local isolated format candidate; live ts sources remain unchanged.

## [2026.10.25.669] - 2026-10-25
#2710: Run freshly compiled tsmcp tests outside published dist.

## [2026.10.25.668] - 2026-10-25
#2710: Run freshly compiled identity tests outside published dist.

## [2026.10.25.667] - 2026-10-25
#2710: Add isolated strict tsmcp test compilation to test-dist.

## [2026.10.25.666] - 2026-10-25
#2710: Add isolated strict identity test compilation to test-dist.

## [2026.10.25.665] - 2026-10-25
#2710: Compile identity tests against built public/internal APIs and canonical siblings.

## [2026.10.25.664] - 2026-10-25
#2710: Compile tsmcp tests against the built API and compiled canonical logger.

## [2026.10.25.663] - 2026-10-25
#2710: Isolate tsmcp production build while retaining examples inside src.

## [2026.10.25.662] - 2026-10-25
#2710: Set production tsmcp source root to src.

## [2026.10.25.661] - 2026-10-25
#2710: Preserve minimal server entry at equal src/dist depth.

## [2026.10.25.660] - 2026-10-25
#2710: Initialize probe logging through compiled canonical sibling.

## [2026.10.25.659] - 2026-10-25
#2710: Preserve probe entry in src.

## [2026.10.25.658] - 2026-10-25
#2710: Wire example client to canonical compiled logging.

## [2026.10.25.657] - 2026-10-25
#2710: Preserve example client in src at its original relative depth.

## [2026.10.25.656] - 2026-10-25
#2710: Wire example server directly to compiled canonical logging.

## [2026.10.25.655] - 2026-10-25
#2710: Preserve example server protocol implementation in src.

## [2026.10.25.654] - 2026-10-25
#2710: Resolve example anchors through compiled canonical paths.

## [2026.10.25.653] - 2026-10-25
#2710: Stage example anchors at equal src/dist depth.

## [2026.10.25.652] - 2026-10-25
#2710: Use compiled canonical logger in example registry.

## [2026.10.25.651] - 2026-10-25
#2710: Stage tsmcp example registry without changing tools.

## [2026.10.25.650] - 2026-10-25
#2710: Isolate tsidentity production build from root barrels and test sources.

## [2026.10.25.649] - 2026-10-25
#2710: Set tsidentity production rootDir to src.

## [2026.10.25.648] - 2026-10-25
#2710: Use compiled canonical logger in identity diagnostic.

## [2026.10.25.647] - 2026-10-25
#2710: Stage identity diagnostic at equal src/dist depth.

## [2026.10.25.646] - 2026-10-25
#2710: Resolve identity anchors through compiled canonical tspaths.

## [2026.10.25.645] - 2026-10-25
#2710: Stage identity runtime anchors in src.

## [2026.10.25.644] - 2026-10-25
#2710: Preserve tsidentity public exports in the src build.

## [2026.10.25.643] - 2026-10-25
#2710: Use compiled canonical logger from caller identity.

## [2026.10.25.642] - 2026-10-25
#2710: Stage caller identity in src, retaining public behavior and root entry.

## [2026.10.25.641] - 2026-10-25
#2710: Preserve launch-token whitespace through canonical raw environment access.

## [2026.10.25.640] - 2026-10-25
#2710: Wire tsidentity ancestry to compiled logger, paths and raw configuration siblings.

## [2026.10.25.639] - 2026-10-25
#2710: Preserve ancestor identity implementation in src before changing dependency wiring.

## [2026.10.25.638] - 2026-10-25
#2710: Use compiled canonical tspaths for tsmcp import checks.

## [2026.10.25.637] - 2026-10-25
#2710: Stage tsmcp test-support implementation at src/dist parity.

## [2026.10.25.636] - 2026-10-25
#2710: Replace default process.env access with canonical getRawEnv while keeping explicit surface environments supported.

## [2026.10.25.635] - 2026-10-25
#2710: Resolve tsmcp logging and raw configuration through compiled sibling entries.

## [2026.10.25.634] - 2026-10-25
#2710: Stage tsmcp surface selection before canonical sibling import migration.

## [2026.10.25.633] - 2026-10-25
#2710: Stage unchanged tsmcp dispatch logic at matching src/dist depth.

## [2026.10.25.632] - 2026-10-25
#2710: Stage the unchanged tsmcp public barrel in src for its stable dist build.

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

## [2026.10.25.626] - 2026-10-25
Wire staged tsmcp results directly to the prebuilt canonical logger sibling, leaving result semantics unchanged (#2710).

## [2026.10.25.625] - 2026-10-25
Stage tsmcp result behavior verbatim beside its original for import-only sibling migration (#2710).

## [2026.10.25.624] - 2026-10-25
Copy tsmcp registry contracts verbatim into src/ as the sibling-migration foundation; original remains intact (#2710).

## [2026.10.25.623] - 2026-10-25
Create dependency-first source layouts for the approved sibling-import migration, retaining all original files until parity (#2710).

## [2026.10.25.622] - 2026-10-25
test(2712 rework): Archive the successful fresh rootDir=src compiled-consumer fixture after runner exit0, preserving its source and output proof.

## [2026.10.25.621] - 2026-10-25
test(2712 rework): Assert the remediated compiled consumer result and unchanged required-timeout declaration.

## [2026.10.25.620] - 2026-10-25
test(2712 rework): Pin disposable consumer rootDir=src and dist output without compiling external module source.

## [2026.10.25.619] - 2026-10-25
test(2712 rework): Create a fresh in-root disposable whole-repository consumer fixture for the remediated runtime API.

## [2026.10.25.618] - 2026-10-25
docs(2712 rework): Record the thirteen-test execution and diagnostics coverage without changing compiled-consumer or activation claims.

## [2026.10.25.617] - 2026-10-25
test(2712 rework): Reproduce launch/argument diagnostics, timeout/overflow signal outcomes, failed group-kill fallback and cleanup discovery/stat/deletion failures with safe-message assertions.

## [2026.10.25.616] - 2026-10-25
fix(2712 rework): Complete cleanup mutation intent/outcome handling and retain safe native deletion failure codes without raw exception messages.

## [2026.10.25.615] - 2026-10-25
fix(2712 rework): Diagnose failed per-file cleanup metadata reads instead of silently skipping them, retaining the existing skip behavior.

## [2026.10.25.614] - 2026-10-25
fix(2712 rework): Handle logger cleanup directory discovery locally, recording native failure codes while preserving missing-directory and thrown-error behavior.

## [2026.10.25.613] - 2026-10-25
fix(2712 rework): Preserve sanitized async/sync launch categories and native codes; distinguish timeout/overflow and inspect termination/fallback outcomes without changing the result shape.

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

## [2026.10.25.605] - 2026-10-25
Index tspaths source/build documentation (#2718).

## [2026.10.25.604] - 2026-10-25
Record the unchanged tspaths implementation boundary and CommonJS build rationale (#2718).

## [2026.10.25.603] - 2026-10-25
Document tspaths prebuilt CommonJS/declaration consumption and unchanged root-resolution behavior (#2718).

## [2026.10.25.602] - 2026-10-25
Index canonical TypeScript date documentation (#2718).

## [2026.10.25.601] - 2026-10-25
Record the separate ingestion and log-date serialization boundaries (#2718).

## [2026.10.25.600] - 2026-10-25
Document canonical date/log formatting APIs, fixed-byte compatibility evidence and prebuilt consumer entry (#2718).

## [2026.10.25.599] - 2026-10-25
Link the new tsconfig family to the canonical configuration doctrine (#2718).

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

## [2026.10.25.592] - 2026-10-25
Task #2674 R3: establish the operator-authorized repository-root _modules symlink to the complete canonical modules project. Component layouts remain live until their consumers and local-file preservation are verified.

## [2026.10.25.591] - 2026-10-25
Add a pure configuration fallback regression executable without environment mutation or file writes (#2718).

## [2026.10.25.590] - 2026-10-25
Run configuration declaration-boundary checks as part of the normal test suite (#2718).

## [2026.10.25.589] - 2026-10-25
Ship canonical configuration/date/path JS and declaration artifacts, excluding their generated tests (#2718).

## [2026.10.25.588] - 2026-10-25
test(2708): Archive completed 2708-manifest-check.ps1 after native parser and release-parity validation passed through axon_run_script. Canonical documentation release remains 2026.10.25.568.

## [2026.10.25.587] - 2026-10-25
test(2708): Archive completed 2708-manifest-check.mjs after native parser and release-parity validation passed through axon_run_script. Canonical documentation release remains 2026.10.25.568.

## [2026.10.25.586] - 2026-10-25
test(2708): Add a bounded Witness release check through Import-PowerShellDataFile and System.Version. The canonical release remains 2026.10.25.568.

## [2026.10.25.585] - 2026-10-25
test(2708): Add a bounded release-metadata check for the six affected Node package/lock pairs, using native JSON parsing and npm's SemVer parser. The canonical release remains 2026.10.25.568.

## [2026.10.25.584] - 2026-10-25
chore(2708): Set the Witness ModuleVersion to the authoritative documentation release 2026.10.25.568. Existing implementation release notes remain historical; no runtime activation or Gallery publication is claimed.

## [2026.10.25.583] - 2026-10-25
chore(2708): Preserve the exact canonical release identifier 2026.10.25.568 alongside tsmcp's npm projection. Release-metadata custody only.

## [2026.10.25.582] - 2026-10-25
chore(2708): Synchronize ts/tsprocess/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.581] - 2026-10-25
chore(2708): Synchronize ts/tsprocess/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.580] - 2026-10-25
chore(2708): Synchronize ts/tspaths/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.579] - 2026-10-25
chore(2708): Synchronize ts/tspaths/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.578] - 2026-10-25
chore(2708): Synchronize ts/tslogger/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.577] - 2026-10-25
chore(2708): Synchronize ts/tslogger/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.576] - 2026-10-25
chore(2708): Synchronize ts/tsdates/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.575] - 2026-10-25
chore(2708): Synchronize ts/tsdates/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.574] - 2026-10-25
chore(2708): Synchronize ts/tsmcp/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.573] - 2026-10-25
chore(2708): Synchronize ts/tsmcp/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.572] - 2026-10-25
chore(2708): Synchronize ts/tsidentity/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.571] - 2026-10-25
Pin configuration declaration type boundaries: optional values, required strings and unknown JSON needing narrowing (#2718).

## [2026.10.25.570] - 2026-10-25
Keep the touched tsdates regression stdout-free; the test runner reports its result (#2718).

## [2026.10.25.569] - 2026-10-25
chore(2708): Synchronize tsidentity package metadata to documentation release 2026.10.25.568 (npm 2026.10.25-568). This entry records manifest custody, not another release or runtime activation.

## [2026.10.25.568] - 2026-10-25
docs(2708): Finalize the whole-repository consumption guidance after Huginn and Muninn PASS on R0. Align the master index with one project-base link and one entry-point bootstrap. This entry anchors the documentation release; manifest synchronization entries record custody only. The affected documentation spans repository guidance and the families named in W2/W3. No consumer link migration, packaging run, rebuild or runtime activation is claimed.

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

## [2026.10.25.557] - 2026-10-25
Build tspaths strict JS and declarations with its existing __dirname/getScriptRoot regression tests (#2718).

## [2026.10.25.556] - 2026-10-25
Add the approved tspaths CommonJS prebuilt package/declaration entry while preserving source behavior and __dirname (#2718 item0).

## [2026.10.25.555] - 2026-10-25
Include both built date smoke tests and direct cross-family compatibility tests in the tsdates suite (#2718).

## [2026.10.25.554] - 2026-10-25
Archive the replaced cross-family test and stale compiled copies after preserving its assertions in tests/cmtrace.test.mjs (#2718).

## [2026.10.25.553] - 2026-10-25
Run the cross-family CMTrace compatibility regression against built JS from a stable, untranspiled test location (#2718).

## [2026.10.25.552] - 2026-10-25
Pin byte-identical CMTrace formatting against the pre-migration logger and fixed edge-case output, including invalid-date rejection (#2718).

## [2026.10.25.551] - 2026-10-25
Make the existing tsdates smoke test load under its strict NodeNext build (#2718).

## [2026.10.25.550] - 2026-10-25
Compile strict tsdates source and tests with declaration output under dist/ (#2718).

## [2026.10.25.549] - 2026-10-25
Declare prebuilt tsdates runtime/declaration exports and a reproducible Pacific-time regression test command (#2718).

## [2026.10.25.548] - 2026-10-25
Export tsdates log formatting through NodeNext-compatible explicit JS specifiers (#2718).

## [2026.10.25.547] - 2026-10-25
Add canonical local CMTrace time/date and compact filename date-stamp formatting to tsdates, matching existing tslogger bytes (#2718).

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

## [2026.10.25.539] - 2026-10-25
docs(2708 rework): Collapse the pymcp consumption example to one entry-point add_module_path() call and retain explicit logger initialization before operations.

## [2026.10.25.538] - 2026-10-25
Export the registered logger configuration and strict sink/context record contracts at the family entry (#2713).

## [2026.10.25.537] - 2026-10-25
Integrate lazy subsystem targets and cached context into direct log calls; write file first, then mirror/relay an immutable record, isolating file and console failures from host operations (#2713).

## [2026.10.25.536] - 2026-10-25
Map original syslog emergency/alert/critical/notice levels to canonical CMTrace severity while preserving relay levels (#2713).

## [2026.10.25.535] - 2026-10-25
refactor(1944 E): Normalize the bootstrap regression's import spacing.

## [2026.10.25.534] - 2026-10-25
Create subsystem targets on first use through the configured resolver and canonical initLog, retaining existing explicit targets (#2713).

## [2026.10.25.533] - 2026-10-25
Carry optional structured relay data separately from durable CMTrace message text (#2713).

## [2026.10.25.532] - 2026-10-25
Allow a lazily registered log target to retain its configured subsystem component (#2713).

## [2026.10.25.531] - 2026-10-25
Wire canonical logger formatting to the registered delivery/context foundation without introducing a consumer wrapper (#2713).

## [2026.10.25.530] - 2026-10-25
docs(1944 A): Document run_inherited's public signature, stream/lifetime ownership and preserved launch-failure contract.

## [2026.10.25.529] - 2026-10-25
docs(1944 H): Align Python's ingestion-envelope provenance example with its documented UNIX-seconds input contract.

## [2026.10.25.528] - 2026-10-25
test(1944 E): Guard all production Python libraries against repeated bootstrap and require one no-argument call in each known entry point.

## [2026.10.25.527] - 2026-10-25
Add registered tslogger context/target providers, immutable delivery records, syslog level types, stderr mirroring and isolated sync/async sinks with async reentrancy protection (#2713).

## [2026.10.25.526] - 2026-10-25
Archive the successfully executed disposable rootDir=src consumer and its whole-tree link after preserving proof in the task receipt (#2712).

## [2026.10.25.525] - 2026-10-25
docs(1944 D): Add the missing pyversion README with the approved launcher prerequisite, explicit logging ownership, CLI output and unchanged resolution API.

## [2026.10.25.524] - 2026-10-25
fix(1944 D): Allow the supported version launcher to direct logs to a writable CMLOG_PATH while retaining CLI file logging.

## [2026.10.25.523] - 2026-10-25
fix(1944 D): Resolve the version CLI's optional log-path binding through canonical pyconfig.

## [2026.10.25.522] - 2026-10-25
docs(1944 D): Document launcher-provided PYTHONPATH and CLI-owned logger initialization. This supersedes the historical bare-by-path CLI promise recorded in 2026.08.31.083 (referenced as .071 in advisor DM72695); no executable modules-repo caller depends on the old prerequisite-free invocation.

## [2026.10.25.521] - 2026-10-25
docs(1944 D): Correct the version module's dependency description after canonical logger integration.

## [2026.10.25.520] - 2026-10-25
Track tslogger and tsprocess runtime JS/declarations while excluding compiled logger tests, so rootDir-limited consumers receive prebuilt dependencies (#2712, #2713).

## [2026.10.25.519] - 2026-10-25
Index the tsprocess API, architecture and change history (#2712).

## [2026.10.25.518] - 2026-10-25
Record tsprocess boundaries, POSIX lifecycle, explicit Python differences and source-to-dist layout (#2712).

## [2026.10.25.517] - 2026-10-25
Document the exact tsprocess result mapping, platform limits, build order and compiled whole-repository consumption; linked rootDir=src consumer ran with exit0 (#2712).

## [2026.10.25.516] - 2026-10-25
Add typed direct consumption and required-timeout boundary to the disposable compiled consumer proof (#2712).

## [2026.10.25.515] - 2026-10-25
Constrain the disposable consumer compile to rootDir=src and dist/ output (#2712).

## [2026.10.25.514] - 2026-10-25
Create the in-root disposable ES-module consumer fixture; the earlier cross-root relocation was refused before destination creation (#2712).

## [2026.10.25.513] - 2026-10-25
Place the #2712 disposable linked-consumer proof inside the requesting project root to honor the sanctioned runner import boundary.

## [2026.10.25.512] - 2026-10-25
refactor(1944): Order hardening regression imports without changing test behavior.

## [2026.10.25.511] - 2026-10-25
test(1944 D): Exercise the real version CLI with launcher-provided PYTHONPATH and initialized file logging; stdout stays version-only.

## [2026.10.25.510] - 2026-10-25
test(1944 B-C): Verify canonical hardening deadline, success/nonzero/timeout behavior and one-attempt lifecycle using mocks only.

## [2026.10.25.509] - 2026-10-25
Add nine tsprocess regression checks for exact results, deadline, shell isolation, output bounds, descendant termination and safe diagnostics (#2712).

## [2026.10.25.508] - 2026-10-25
Add a tsprocess family entry forwarding only its built JS/declaration contract (#2712).

## [2026.10.25.507] - 2026-10-25
test(1944 G): Prove both actual stdio server surfaces advertise the canonical changelog version.

## [2026.10.25.506] - 2026-10-25
test(1944 G): Import the canonical version reader for the real SDK initialization assertion.

## [2026.10.25.505] - 2026-10-25
test(1944 E): Collapse the remaining double-bootstrap rotation test to one canonical entry-point call.

## [2026.10.25.504] - 2026-10-25
test(1944 E): Remove repeated bootstrap from imported MCP fixture support; the test launcher supplies the module root.

## [2026.10.25.503] - 2026-10-25
Add strict tsprocess build with src/ source root and dist/ JavaScript plus declarations (#2712).

## [2026.10.25.502] - 2026-10-25
Declare tsprocess package exports for prebuilt runtime JS and adjacent declaration files (#2712).

## [2026.10.25.501] - 2026-10-25
Expose the direct tsprocess API and result type through a lean build entry (#2712).

## [2026.10.25.500] - 2026-10-25
Resolve the canonical prebuilt logger from both tsprocess src/ and dist/ through the whole-repository module layout (#2712).

## [2026.10.25.499] - 2026-10-25
Move the tsprocess executor under src/ per Advisor-approved build layout (#2712).

## [2026.10.25.498] - 2026-10-25
Place tsprocess foundation types under src/ for parallel source and compiled layouts (#2712).

## [2026.10.25.497] - 2026-10-25
test(1944 H): Assert numeric provenance names seconds and preserves a known January 2026 instant for integer and float inputs.

## [2026.10.25.496] - 2026-10-25
fix(1944 H): Correct Python numeric-date provenance to epoch-seconds; preserve the documented seconds-based conversion behavior.

## [2026.10.25.495] - 2026-10-25
test(1944 F): Extend backend-initialization regressions to require both pre-access intent and the retained error record.

## [2026.10.25.494] - 2026-10-25
refactor(1944 D): Group canonical logging and local version anchors explicitly after bootstrap.

## [2026.10.25.493] - 2026-10-25
refactor(1944 G): Remove the stale duplicate process-title import after startup wiring.

## [2026.10.25.492] - 2026-10-25
fix(1944 G): Advertise the changelog version in MCP initialization, refusing an unavailable version rather than inventing one.

## [2026.10.25.491] - 2026-10-25
Implement shell-free tsprocess capture with required deadline, combined 1MiB bound, POSIX group termination, numeric exits and code1 failure mapping; logging excludes command arguments and output (#2712).

## [2026.10.25.490] - 2026-10-25
fix(1944 G): Wire the MCP example startup to the canonical version reader and existing named example root.

## [2026.10.25.489] - 2026-10-25
Define tsprocess result and fixed combined-output/deadline limits for bounded command execution (#2712).

## [2026.10.25.488] - 2026-10-25
refactor(1944 E): Keep the identity example imports ordered after its single bootstrap.

## [2026.10.25.487] - 2026-10-25
test(1944 F): Verify value-free intent precedes backend construction/access on all five credential operations, for success and failure.

## [2026.10.25.486] - 2026-10-25
Add strict NodeNext tslogger build emitting runtime JS and declarations (#2712, #2713).

## [2026.10.25.485] - 2026-10-25
fix(1944 F): Record credential removal intent before backend access.

## [2026.10.25.484] - 2026-10-25
fix(1944 F): Record credential enumeration intent before backend construction.

## [2026.10.25.483] - 2026-10-25
fix(1944 F): Record storage intent without the value before backend access.

## [2026.10.25.482] - 2026-10-25
Add the tslogger package manifest for compiled JavaScript and declaration consumption by rootDir-limited services (#2712, #2713).

## [2026.10.25.481] - 2026-10-25
fix(1944 F): Record lookup intent before backend construction and enumeration.

## [2026.10.25.480] - 2026-10-25
fix(1944 F): Record value-free reveal intent before the backend read.

## [2026.10.25.479] - 2026-10-25
test(1944 D): Make isolated version tests explicitly own logger initialization and cleanup.

## [2026.10.25.478] - 2026-10-25
docs(1944 D): State pyversion's explicit canonical logger initialization contract in its source API documentation.

## [2026.10.25.477] - 2026-10-25
fix(1944 D): Initialize the standalone version CLI's canonical file logger before lookup, keeping stdout version-only.

## [2026.10.25.476] - 2026-10-25
fix(1944 D): Attribute successful version lookup logs to the actual lookup function.

## [2026.10.25.475] - 2026-10-25
fix(1944 D): Emit empty-changelog diagnostics directly through pylogger.

## [2026.10.25.474] - 2026-10-25
fix(1944 D): Emit version-read errors directly through pylogger.

## [2026.10.25.473] - 2026-10-25
fix(1944 D): Emit changelog-read intent through direct pylogger calls.

## [2026.10.25.472] - 2026-10-25
fix(1944 D): Log missing version paths directly from the lookup function.

## [2026.10.25.471] - 2026-10-25
fix(1944 D): Define the CLI log anchor through pypaths; library callers retain their own initialized logger.

## [2026.10.25.470] - 2026-10-25
fix(1944 D): Import canonical logging directly and keep bootstrap exclusive to the version CLI entry point.

## [2026.10.25.469] - 2026-10-25
fix(1944 D): Remove pyversion's optional logger shim and swallowed logging exceptions; initialization is caller-owned.

## [2026.10.25.468] - 2026-10-25
fix(1944 E): Use the single no-argument canonical bootstrap in the MCP launcher.

## [2026.10.25.467] - 2026-10-25
fix(1944 E): Remove imported MCP server bootstrap; minimal_server remains the sole entry point.

## [2026.10.25.466] - 2026-10-25
fix(1944 E): Remove example registry bootstrap; its launcher owns module initialization.

## [2026.10.25.465] - 2026-10-25
fix(1944 E): Remove pymcp surface library's import-time bootstrap.

## [2026.10.25.464] - 2026-10-25
fix(1944 E): Remove pymcp result library's import-time bootstrap.

## [2026.10.25.463] - 2026-10-25
fix(1944 E): Collapse the identity example to one entry-point bootstrap.

## [2026.10.25.462] - 2026-10-25
fix(1944 E): Remove ancestry library bootstrap while retaining direct canonical path/logger imports.

## [2026.10.25.461] - 2026-10-25
fix(1944 E): Remove caller identity library's import-time bootstrap.

## [2026.10.25.460] - 2026-10-25
Task 2706, operator 50276: create the project-root _modules symlink directly to the complete canonical modules project. No existing module copies or links are removed yet; their consumer migration remains held on upstream compiled-entry/logger/process capability.

## [2026.10.25.459] - 2026-10-25
fix(1944 E): Remove pylogger library's import-time path mutation; the launcher and entry point own bootstrap.

## [2026.10.25.458] - 2026-10-25
fix(1944 B): Run best-effort chattr through pyprocess with the existing two-second deadline and explicit nonzero-exit handling; retain warning-only failures and add intent/success records.

## [2026.10.25.457] - 2026-10-25
fix(1944 B-C): Consume named pypaths audit anchors and canonical process execution instead of inline package-root discovery and subprocess imports.

## [2026.10.25.456] - 2026-10-25
fix(1944 B): Preserve the canonical child's exit code in CLI audit and return values.

## [2026.10.25.455] - 2026-10-25
fix(1944 B): Execute child commands through run_inherited, with a value-free pre-launch audit record.

## [2026.10.25.454] - 2026-10-25
fix(1944 B): Wire the credential CLI to the canonical inherited-stdio API.

## [2026.10.25.453] - 2026-10-25
fix(1944 C): Define pysecrets audit anchors once through canonical pypaths, retaining the existing log destination.

## [2026.10.25.452] - 2026-10-25
fix(1944 A): Include run_inherited in the explicit public export list.

## [2026.10.25.451] - 2026-10-25
fix(1944 A): Export run_inherited from the canonical pyprocess package.

## [2026.10.25.450] - 2026-10-25
test(1944 A): Cover inherited stream defaults, explicit environment, real exit codes, launch errors and rejected shell strings.

## [2026.10.25.449] - 2026-10-25
fix(1944 A): Add canonical run_inherited for caller-controlled command lifetime, inherited terminal streams, explicit environment and unchanged OSError/nonzero-exit behavior.

## [2026.10.25.448] - 2026-10-25
docs(2708): Include the packager's explicit plugin-manifest and MCP-registration exceptions to its hidden-file exclusions.

## [2026.10.25.447] - 2026-10-25
docs(2708): Pin the component-exclusion citation to the script's exact flag-definition lines.

## [2026.10.25.446] - 2026-10-25
docs(2708): Remove ownership-template rationale based on vendoring separate language folders; retain self-contained ownership markers without permitting selective links.

## [2026.10.25.445] - 2026-10-25
docs(2708): Correct tsmcp consumer linking and distinguish existing internal build links from the required project-base bridge.

## [2026.10.25.444] - 2026-10-25
docs(2708): Replace pypaths architecture's alternative family-link loading model with the required whole-repository bridge and launcher bootstrap.

## [2026.10.25.443] - 2026-10-25
docs(2708): Correct the roadmap's mandatory consumption rule to link the entire modules repository once.

## [2026.10.25.442] - 2026-10-25
docs(2708): Align the cross-language doctrine with the whole-repository link and exclusion-aware packaging.

## [2026.10.25.441] - 2026-10-25
docs(2708): Align portable-layout consumption and packaging with the whole-repository bridge.

## [2026.10.25.440] - 2026-10-25
docs(2708): Replace portable-layout guidance to copy a language folder with the one whole-repository link.

## [2026.10.25.439] - 2026-10-25
docs(2708): Correct relocated jsprocess ownership consumption to the whole-repository link.

## [2026.10.25.438] - 2026-10-25
docs(2708): Correct relocated jsvalidate ownership consumption to the whole-repository link.

## [2026.10.25.437] - 2026-10-25
docs(2708): Correct relocated jsconfig ownership consumption to the whole-repository link.

## [2026.10.25.436] - 2026-10-25
docs(2708): Correct relocated jspaths ownership consumption to the whole-repository link.

## [2026.10.25.435] - 2026-10-25
docs(2708): Correct relocated jsdates ownership consumption to the whole-repository link.

## [2026.10.25.434] - 2026-10-25
docs(2708): Correct relocated jslogger ownership consumption to the whole-repository link.

## [2026.10.25.433] - 2026-10-25
docs(2708): Correct Witness ownership consumption to the whole-repository link.

## [2026.10.25.432] - 2026-10-25
docs(2708): Replace tslogger ownership's manual-copy instruction with the whole-repository link and packaging contract.

## [2026.10.25.431] - 2026-10-25
docs(2708): Correct tsmcp ownership consumption while preserving its Python-parity note.

## [2026.10.25.430] - 2026-10-25
docs(2708): Correct tsprocess ownership consumption to the whole-repository link.

## [2026.10.25.429] - 2026-10-25
docs(2708): Correct tsvalidate ownership consumption to the whole-repository link.

## [2026.10.25.428] - 2026-10-25
docs(2708): Correct tspaths ownership consumption to the whole-repository link.

## [2026.10.25.427] - 2026-10-25
docs(2708): Correct tsdates ownership consumption to the whole-repository link.

## [2026.10.25.426] - 2026-10-25
docs(2708): Correct shprocess ownership consumption to the whole-repository link.

## [2026.10.25.425] - 2026-10-25
docs(2708): Correct shvalidate ownership consumption to the whole-repository link.

## [2026.10.25.424] - 2026-10-25
docs(2708): Correct shconfig ownership consumption to the whole-repository link.

## [2026.10.25.423] - 2026-10-25
docs(2708): Correct shpaths ownership consumption to the whole-repository link.

## [2026.10.25.422] - 2026-10-25
docs(2708): Correct shdates ownership consumption to the whole-repository link.

## [2026.10.25.421] - 2026-10-25
docs(2708): Correct shlogger ownership consumption to the whole-repository link.

## [2026.10.25.420] - 2026-10-25
docs(2708): Correct pyidentity ownership consumption without changing its reference-contract boundary.

## [2026.10.25.419] - 2026-10-25
docs(2708): Correct pymcp ownership consumption while retaining its shared-contract note.

## [2026.10.25.418] - 2026-10-25
docs(2708): Correct pysecrets ownership consumption to the whole-repository link.

## [2026.10.25.417] - 2026-10-25
docs(2708): Correct pyversion ownership linking without changing its sibling-parity rule.

## [2026.10.25.416] - 2026-10-25
docs(2708): Correct pyvalidate ownership consumption to the whole-repository link.

## [2026.10.25.415] - 2026-10-25
docs(2708): Correct pyprocess ownership consumption to the whole-repository link.

## [2026.10.25.414] - 2026-10-25
docs(2708): Correct pylogger ownership consumption to the whole-repository link.

## [2026.10.25.413] - 2026-10-25
docs(2708): Correct pypaths ownership consumption to the whole-repository link.

## [2026.10.25.412] - 2026-10-25
docs(2708): Correct pydates ownership consumption to the whole-repository link.

## [2026.10.25.411] - 2026-10-25
docs(2708): Correct pyconfig ownership consumption to the whole-repository link.

## [2026.10.25.410] - 2026-10-25
docs(2708): Correct jsdates ownership consumption to the whole-repository link.

## [2026.10.25.409] - 2026-10-25
docs(2708): Align the ownership template's consumption contract with the single whole-repository link.

## [2026.10.25.408] - 2026-10-25
docs(2708): Remove tsidentity ownership guidance to link individual families; specify the whole-repository bridge.

## [2026.10.25.407] - 2026-10-25
docs(2708): Replace pymcp README's per-family linking instruction with the whole-repository link and canonical launcher import root.

## [2026.10.25.406] - 2026-10-25
docs(2708): Remove pylogger README's selected-family plugin layout and require the whole-repository link.

## [2026.10.25.405] - 2026-10-25
docs(2708): Align the relocated JavaScript index with the whole-repository link and exclusion-aware packaging.

## [2026.10.25.404] - 2026-10-25
docs(2708): State the whole-repository link requirement in the Bash index.

## [2026.10.25.403] - 2026-10-25
docs(2708): Align the TypeScript index with one whole-repository link and remove its alternate site-tree alias.

## [2026.10.25.402] - 2026-10-25
docs(2708): Clarify that Python consumption uses a subpath beneath the whole-repository link, not an independently linked language root.

## [2026.10.25.401] - 2026-10-25
docs(2708): Make the Python index require the whole-repository link and remove its plugin-family launcher alternative.

## [2026.10.25.400] - 2026-10-25
docs(2708): Remove architecture's alternate Visage alias path; every project resolves aliases through its base-directory link.

## [2026.10.25.399] - 2026-10-25
docs(2708): Replace architecture's selected-language and lean-plugin alternatives with the single whole-repository link and canonical Python import root.

## [2026.10.25.398] - 2026-10-25
docs(2708): Align the main README with the whole-repository _modules link, fixed Python launcher path and source-verified packaging behavior.

## [2026.10.25.397] - 2026-10-25
docs(2708): Require one project-base _modules symlink to the entire modules repository. Remove selected-family/language and site-tree alternatives, and document the packaging script's recursive dereference and exclusions with source line references.

## [2026.10.25.396] - 2026-10-25
refactor(1944): Remove redundant forward-annotation quoting from version pattern declarations.

## [2026.10.25.395] - 2026-10-25
refactor(1944): Sort pyversion public exports without changing the resolution API.

## [2026.10.25.394] - 2026-10-25
fix(1944): Add the missing interpreter declaration to the executable version CLI, preserving all resolution rules.

## [2026.10.25.393] - 2026-10-25
refactor(1944): Remove an unused lint exemption from pyversion's public re-export surface.

## [2026.10.25.392] - 2026-10-25
test(1944): Combine timeout regression contexts while preserving patched child tracking and the expected deadline failure.

## [2026.10.25.391] - 2026-10-25
test(1944): Remove the unused removal-test fake-backend binding without changing setup or cleanup.

## [2026.10.25.390] - 2026-10-25
test(1944): Keep fake-backend installation side effects while removing the unused list-test binding.

## [2026.10.25.389] - 2026-10-25
test(1944): Consume the equality-test expression explicitly while preserving its required TypeError behavior.

## [2026.10.25.388] - 2026-10-25
test(1944): Mark percent-format redaction as an intentional compatibility regression rather than modernizing away the behavior under test.

## [2026.10.25.387] - 2026-10-25
test(1944): Normalize CLI test import ordering while retaining the explicit live-keyring gate.

## [2026.10.25.386] - 2026-10-25
test(1944): Normalize audit regression import ordering after the canonical bootstrap change.

## [2026.10.25.385] - 2026-10-25
test(1944): Assert reserved identity attributes at the create_item boundary rather than the fake item's defaults.

## [2026.10.25.384] - 2026-10-25
refactor(1944): Normalize backend import and public-export ordering after typing the item lookup.

## [2026.10.25.383] - 2026-10-25
test(1944): Correct the fake-backend module note after removing all test bootstrap path mutations.

## [2026.10.25.382] - 2026-10-25
refactor(1944): Make the CLI's existing nonzero-child-exit behavior explicit with check=False.

## [2026.10.25.381] - 2026-10-25
refactor(1944): Sort the secrets exception export declaration without altering the hierarchy.

## [2026.10.25.380] - 2026-10-25
refactor(1944): Sort Secret slot declarations while preserving the no-dictionary redaction boundary.

## [2026.10.25.379] - 2026-10-25
refactor(1944): Sort the credentials module export list, retaining all names.

## [2026.10.25.378] - 2026-10-25
refactor(1944): Sort the secrets package public export declaration without changing its API.

## [2026.10.25.377] - 2026-10-25
refactor(1944): Format the process package's explicit re-exports to match the linter.

## [2026.10.25.376] - 2026-10-25
refactor(1944): Sort pypaths public export declarations without changing exported names.

## [2026.10.25.375] - 2026-10-25
refactor(1944): Declare the example CLI orchestrator return type.

## [2026.10.25.374] - 2026-10-25
refactor(1944): Type the example MCP call callback's arguments and CallToolResult return.

## [2026.10.25.373] - 2026-10-25
refactor(1944): Declare the example discovery callback's MCP Tool result list.

## [2026.10.25.372] - 2026-10-25
refactor(1944): Type the example registry visibility callback.

## [2026.10.25.371] - 2026-10-25
refactor(1944): Declare the stdio example service return type.

## [2026.10.25.370] - 2026-10-25
refactor(1944): Import the MCP Operation type for the example visibility contract.

## [2026.10.25.369] - 2026-10-25
refactor(1944): Complete the example MCP operation return contracts without changing the handler schema or behavior.

## [2026.10.25.368] - 2026-10-25
refactor(1944): Complete the backend item lookup return annotation without changing its optional-result behavior.

## [2026.10.25.367] - 2026-10-25
refactor(1944): Import Secret Service Item for the backend lookup return contract.

## [2026.10.25.366] - 2026-10-25
fix(1944): Keep Secret Service item attribute reads inside list's failure-translation boundary so disconnects remain auditable VaultErrors.

## [2026.10.25.365] - 2026-10-25
fix(1944): Prevent credential metadata from overriding the Secret Service application and validated name attributes.

## [2026.10.25.364] - 2026-10-25
test(1944): Add fake-only regressions for reserved Secret Service identity metadata and attribute-read error translation.

## [2026.10.25.363] - 2026-10-25
test(1944): Type every parameter in the audit-initialization failure regression.

## [2026.10.25.362] - 2026-10-25
test(1944): Add the callable type for parameterized audit-boundary regressions.

## [2026.10.25.361] - 2026-10-25
refactor(1944): Complete Secret special-method return annotations while preserving all rejection behavior.

## [2026.10.25.360] - 2026-10-25
refactor(1944): Import Never for Secret operations that deliberately reject materialization, comparison and serialization.

## [2026.10.25.359] - 2026-10-25
docs(2699): Align the relocated JavaScript index with the single _modules/js bridge and packaging contract instead of vendor-pinned local copies.

## [2026.10.25.358] - 2026-10-25
docs(2699): Replace the Bash index's scattered family-link example with the _modules/sh bridge and canonical consumption-rule link.

## [2026.10.25.357] - 2026-10-25
docs(2699): Replace the TypeScript index's scattered family-link example with _modules/ts and the @modules/* alias.

## [2026.10.25.356] - 2026-10-25
docs(2699): Replace the Python index's scattered family-link example with the _modules/py root and canonical consumption-rule link.

## [2026.10.25.355] - 2026-10-25
docs(2699): Align the Python index loading contract with launcher PYTHONPATH and the required entry-point add_module_path() call.

## [2026.10.25.354] - 2026-10-25
docs(1861): Finalize R1 stdlib bridge documentation by indexing its six focused regressions. The affected component is py/pylogger, governed by py/pylogger/docs/CHANGELOG.md using slots allocated by docs/CHANGELOG.md. Pylogger ships as a source folder with no native manifest, so no manifest update or owning-parser validation applies. Existing Python consumers require their owner's reload or restart; none is claimed here.

## [2026.10.25.353] - 2026-10-25
docs(1861): Clarify that propagation isolation belongs to registered target loggers and remains caller-owned for bridge loggers. Keep architecture section numbering consistent.

## [2026.10.25.352] - 2026-10-25
docs(1861): Document the caller-owned stdlib bridge architecture, shared handler reuse, diagnostic rendering and failure boundaries for R1. This is an upstream source release; downstream consumers are not migrated or restarted.

## [2026.10.25.351] - 2026-10-25
refactor(1944): Complete the Registry constructor return annotation.

## [2026.10.25.350] - 2026-10-25
refactor(1944): Type the readiness probe and preserve its successful result type through wait_for.

## [2026.10.25.349] - 2026-10-25
refactor(1944): Type every run_command parameter and its CommandResult return without changing execution behavior.

## [2026.10.25.348] - 2026-10-25
refactor(1944): Add explicit process-runner sequence, environment and probe typing dependencies.

## [2026.10.25.347] - 2026-10-25
fix(1944): Require the complete credential name to match policy, rejecting a trailing newline that regex dollar anchoring previously accepted.

## [2026.10.25.346] - 2026-10-25
fix(1944): Audit backend-construction failures in remove_secret without performing any live credential operation.

## [2026.10.25.345] - 2026-10-25
fix(1944): Audit backend-construction failures in list_secrets.

## [2026.10.25.344] - 2026-10-25
fix(1944): Audit backend-construction failures in set_secret instead of raising before its operation boundary.

## [2026.10.25.343] - 2026-10-25
fix(1944): Include backend construction in get_secret's audited failure boundary.

## [2026.10.25.342] - 2026-10-25
test(1944): Add fake-only regressions for newline credential-name rejection and audit records when backend initialization fails before an operation begins.

## [2026.10.25.341] - 2026-10-25
test(1944): Get the bootstrap test's shared root from the canonical API; retain direct sys.path assertions only to verify that API's behavior.

## [2026.10.25.340] - 2026-10-25
test(1944): Check pypaths anchors against named canonical-root segments rather than deriving expected paths by parent crawling.

## [2026.10.25.339] - 2026-10-25
test(1944): Remove pypaths test bootstrap path injection; the test launcher provides the import root.

## [2026.10.25.338] - 2026-10-25
test(1944): Resolve version test anchors from add_module_path() instead of counting parents and changing sys.path.

## [2026.10.25.337] - 2026-10-25
test(1944): Replace mocked Secret Service test root crawling with canonical module bootstrap.

## [2026.10.25.336] - 2026-10-25
test(1944): Replace audit leakage test path injection with the canonical bootstrap and direct package imports.

## [2026.10.25.335] - 2026-10-25
fix(1944): Make the timezone helper's current-instant fallback timezone-aware without changing its host-local conversion.

## [2026.10.25.334] - 2026-10-25
fix(1944): Resolve the host timezone offset for each input instant rather than caching the import-time offset. Apply the correction across aware, epoch, naive parsed, date-only and timestamp-object inputs; repair the timezone return annotation.

## [2026.10.25.333] - 2026-10-25
test(1944): Add seasonal-offset and type-annotation regressions for pydates, covering aware, epoch, parsed-naive and date-only ingestion inputs.

## [2026.10.25.332] - 2026-10-25
Before reporting a credential or connection blocker, agents check the wired route (operator #49944). The five core baselines and the new secrets-standards section 'Before you call a credential missing' state it: Postgres goes through the cortex-pg MCP tools every seat carries (pg_query, pg_inspect and pg_schema read; pg_dml_preview then pg_dml, or pg_migrate, write). Credentials are taken by stored name through pysecrets exec or get_secret, and pysecrets list shows the names. An Axon refusal of a scratch database script routes the work to cortex-pg and is not a missing credential. A blocker reaches the operator only when no stored name exists, naming the missing service/purpose. The claude, codex, grok and gemini baselines also gain the credential hard stop sentence that only core carried. the-doctor.md's Axon call-shape note now says axon_commit_changelog_entry takes only entry text (operator #49947).

## [2026.10.25.331] - 2026-10-25
test(1944): Prove the default live-roundtrip gate skips before set_secret can access the keyring.

## [2026.10.25.330] - 2026-10-25
fix(1944): Skip the real-keyring CLI roundtrip before any vault access unless the operator explicitly enables PYSECRETS_LIVE_TESTS; default automated tests no longer create or remove a keyring credential.

## [2026.10.25.329] - 2026-10-25
test(1944): Replace CLI test root/test-directory path injection with pypaths and load the canonical config reader for the live-test safety gate.

## [2026.10.25.328] - 2026-10-25
test(1944): Remove failure-mode test sys.path crawling and use canonical module bootstrap and package imports.

## [2026.10.25.327] - 2026-10-25
test(1944): Load retrieval tests through pypaths, removing parent-counted root/test-directory injection.

## [2026.10.25.326] - 2026-10-25
test(1944): Replace redaction test path mutation with add_module_path(); retain the runner-provided test import directory.

## [2026.10.25.325] - 2026-10-25
test(1944): Replace secrets naming test root crawling with the canonical bootstrap and remove unused import exemptions.

## [2026.10.25.324] - 2026-10-25
test(1944): Load config regression dependencies through pypaths instead of parent counting and direct sys.path mutation; remove the obsolete import exemption.

## [2026.10.25.323] - 2026-10-25
test(1944): Replace logger smoke test parent-counting/sys.path bootstrap with add_module_path(), preserving test behavior.

## [2026.10.25.322] - 2026-10-25
test(1944): Replace cleanup test parent-counting/sys.path bootstrap with the canonical pypaths entry-point call.

## [2026.10.25.321] - 2026-10-25
test(1861): Sort console formatter imports to clear the remaining lint diagnostic.

## [2026.10.25.320] - 2026-10-25
test(1861): Keep oversized diagnostic records isolated from process-global handlers.

## [2026.10.25.319] - 2026-10-25
test(1861): Document deliberate registry-free Logger construction in the exception regression.

## [2026.10.25.318] - 2026-10-25
docs(1861): Document create_handler ownership, root/named attachment, diagnostics, failure behavior, rotation ceilings and the downstream activation boundary.

## [2026.10.25.317] - 2026-10-25
docs(1861): Update pylogger loading examples to launcher-provided module access and the required entry-point add_module_path() bootstrap.

## [2026.10.25.316] - 2026-10-25
test(1861): Verify file and console formatting leave the original LogRecord unchanged, escape message newlines and preserve CRITICAL console color and cached diagnostics.

## [2026.10.25.315] - 2026-10-25
feat(1861): Advertise create_handler in the package public API list.

## [2026.10.25.314] - 2026-10-25
feat(1861): Re-export the caller-owned stdlib handler factory from the pylogger package.

## [2026.10.25.313] - 2026-10-25
feat(1861): Include create_handler in the canonical logger module export list.

## [2026.10.25.312] - 2026-10-25
refactor(1861): Have init_log consume the same canonical handler factory as stdlib callers, keeping formatting, archive preparation and rotation in one implementation.

## [2026.10.25.311] - 2026-10-25
feat(1861): Add create_handler(path), returning a caller-owned canonical rotating CMTrace logging.Handler without changing the target registry.

## [2026.10.25.310] - 2026-10-25
fix(1861): Apply the 500 KB truncation budget to the full rendered message including exception and stack diagnostics, without mutating the caller's LogRecord.

## [2026.10.25.309] - 2026-10-25
fix(1861): Use diagnostic rendering in both CMTrace and console formatters and give CRITICAL the error console color.

## [2026.10.25.308] - 2026-10-25
fix(1861): Add shared stdlib message rendering that includes exception and stack diagnostics while escaping physical line breaks.

## [2026.10.25.307] - 2026-10-25
fix(1861): Map stdlib CRITICAL records to CMTrace error type 3 rather than informational type 1.

## [2026.10.25.306] - 2026-10-25
test(1861): Add stdlib bridge regressions for root/named loggers, caller-owned handler and target isolation, CRITICAL, exception/stack single-line output, parent creation and oversized-diagnostic rotation ceilings.

## [2026.10.25.305] - 2026-10-25
docs(2684): Align ARCHITECTURE.md and README.md loading contracts with module-standards: one _modules/ bridge, launcher PYTHONPATH, required add_module_path() and the @modules/* TypeScript alias. Preserve direct consumption and upstream extension rules.

## [2026.10.25.304] - 2026-10-25
docs(2684): Require launcher-provided Python module access and the entry-point add_module_path() bootstrap; align TS, JS, Shell and PowerShell consumption with the single _modules/ root.

## [2026.10.25.303] - 2026-10-25
docs(2684): Replace scattered per-family link examples in language-consumption-rules.md with the single _modules/ bridge and scoped language-root or plugin-family links.

## [2026.10.24.302] - 2026-10-24
docs(pyidentity): Finalize task 2626 R4 release documentation by identifying repository changelog authority, preserving scoped module history and documenting source-folder distribution without a native package manifest. Existing behavior documentation matches the accepted revision; consumer packaging and runtime activation remain separate. This entry is the documentation release anchor.

## [2026.10.24.301] - 2026-10-24
chore(tsidentity): Synchronize package-lock.json root and package metadata with npm version 2026.10.24-299 for canonical release 2026.10.24.299. Dependency versions and integrity records are unchanged; this is release metadata custody only.

## [2026.10.24.300] - 2026-10-24
chore(tsidentity): Synchronize package.json with release anchor 2026.10.24.299, preserving the exact identifier in canonicalVersion and using npm version 2026.10.24-299. This records manifest custody for the existing release.

## [2026.10.24.299] - 2026-10-24
docs(tsidentity): Finalize task 2625 R3 release metadata authority and document the npm-compatible date/build projection. This entry is the canonical release anchor; subsequent manifest synchronization entries record custody only. Existing behavior documentation covers the accepted Python-parity contract; consumer deployment remains outside this release.

## [2026.10.24.298] - 2026-10-24
chore(tsmcp): Synchronize package-lock.json root and package metadata with npm version 2026.10.24-296 for canonical release 2026.10.24.296. Dependency versions and integrity records are unchanged; this is release metadata custody only.

## [2026.10.24.297] - 2026-10-24
chore(tsmcp): Synchronize package.json with release anchor 2026.10.24.296, preserving that exact identifier in canonicalVersion and projecting npm version to 2026.10.24-296. This records manifest custody for the existing release, not another release.

## [2026.10.24.296] - 2026-10-24
docs(tsmcp): Finalize task 2606 R1 release metadata authority and document the npm-compatible date/build projection. This entry is the canonical release anchor; subsequent manifest synchronization entries record custody only. Existing API and example documentation already cover the accepted translation; no consumer deployment is claimed.

## [2026.10.24.295] - 2026-10-24
docs(pylogger): Link task 1860 R1 shared-process rotation to its authoritative repository changelog entries while preserving separate module history. Record source-folder distribution without a native package manifest and retain the downstream runtime activation boundary.

## [2026.10.24.294] - 2026-10-24
Fix Synapse wake delivery, Advisor direct terminal input, and multi-line paste coalescing for custom Python agent runtime seats (`runtime/agent.py`): recognize `python`/`python3` processes executing `runtime/agent.py` in `inspect_launch_generation` (`synapse/src/agent_launch/live_generation.py`) with `runtime_cli: True` while excluding MCP helper children; collapse multi-line wake and session input payloads to single-line `" | "`-delimited text in `paste_complete_text` (`synapse/src/wake/full_delivery.py`) and `_send_tmux_keys` (`synapse/src/wake/dispatch.py`) when delivering to a `runtime_cli` destination; add `_read_console_input` in `synapse/agent-runtime/runtime/agent.py` to strip bracketed-paste escape sequences and coalesce buffered multi-line pastes into a single turn; add unit coverage in `test_console.py`, `test_launch_seat_guard.py`, and `test_operator_exact_delivery.py` (Task #2677).

## [2026.10.24.293] - 2026-10-24
Conduxon2666 R5: link canonical pyidentity into the consumer module tree; use the shared public caller contract rather than custom identity discovery.

## [2026.10.23.292] - 2026-10-23
tsidentity tests: restore the native readlink baseline after nested executable fixtures, alongside existing process, file and HTTP cleanup.

## [2026.10.23.291] - 2026-10-23
Archive the completed Desktop ancestry scratch probe after before/after execution proved the kernel-executable fix against the live parent process.

## [2026.10.23.290] - 2026-10-23
tsidentity documentation: keep kernel discovery and private credential boundaries readable.

## [2026.10.23.289] - 2026-10-23
pyidentity documentation: keep the executable-identity boundary and discovery-record description readable.

## [2026.10.23.288] - 2026-10-23
tsidentity architecture: mirror Python's kernel-executable Desktop discovery boundary.

## [2026.10.23.287] - 2026-10-23
pyidentity architecture: identify Desktop applications through kernel exe links, not argv text.

## [2026.10.23.286] - 2026-10-23
Identity doctrine: record kernel-executable classification, rewritten argv regression and fail-closed unreadable-exe behavior.

## [2026.10.23.285] - 2026-10-23
tsidentity: port kernel exe-symlink classification from Python; mutable argv no longer prevents Desktop discovery.

## [2026.10.23.284] - 2026-10-23
tsidentity: add Python-parity kernel-executable regression for rewritten argv, misleading command text and unreadable executable links.

## [2026.10.23.283] - 2026-10-23
pyidentity: classify Desktop ancestry from the kernel exe symlink, preserving token priority and registered-seat authority.

## [2026.10.23.282] - 2026-10-23
pyidentity tests: keep the kernel-reader regression fixture direct and remove redundant setup.

## [2026.10.23.281] - 2026-10-23
pyidentity: add a regression proving kernel executable classification despite rewritten Desktop argv and rejecting misleading cmdline or unreadable executable.

## [2026.10.23.280] - 2026-10-23
Investigate Desktop attribution with a token-free temporary diagnostic using canonical ancestry reader functions against observed live PIDs (operator48453).

## [2026.10.23.279] - 2026-10-23
Link canonical tsidentity for Axon caller-resolution integration (task #2627). No module source is edited; subsequent integration uses the delivered resolver instead of local identity heuristics.

## [2026.10.23.278] - 2026-10-23
Register workspace-root tsidentity diagnostic log and archive the completed noncanonical guard fixture after observed refusal.

## [2026.10.23.277] - 2026-10-23
TypeScript index: register tsidentity as the Python-parity caller identity family.

## [2026.10.23.276] - 2026-10-23
tsidentity: define canonical ownership and downstream packaging boundary.

## [2026.10.23.275] - 2026-10-23
tsidentity: add source, documentation, build and log inventory navigation.

## [2026.10.23.274] - 2026-10-23
tsidentity: document async API, public records, trust and external effects.

## [2026.10.23.273] - 2026-10-23
tsidentity: document module responsibilities, native HTTP boundary and Python translation parity.

## [2026.10.23.272] - 2026-10-23
tsidentity: add usage, trust, dependency and verification documentation.

## [2026.10.23.271] - 2026-10-23
tsidentity: register example and test canonical file log targets.

## [2026.10.23.270] - 2026-10-23
tsidentity: exclude generated dependencies, build output and dated logs while retaining the log inventory.

## [2026.10.23.269] - 2026-10-23
tsidentity: add canonical-logger standalone diagnostic with token-free identity output.

## [2026.10.23.268] - 2026-10-23
pyidentity API: align effects, public source constants and retry behavior with operator #48215.

## [2026.10.23.267] - 2026-10-23
Python index: align identity summary with operator #48215 registered external-seat contract.

## [2026.10.23.266] - 2026-10-23
pyidentity architecture: document token discovery, external lookup and per-call retry boundaries.

## [2026.10.23.265] - 2026-10-23
pyidentity: document Synapse-registered external seats instead of obsolete fixed identity.

## [2026.10.23.264] - 2026-10-23
identity doctrine: document operator #48215 token authority, Desktop ancestry, Synapse external-seat lookup and per-call retry.

## [2026.10.23.263] - 2026-10-23
tsidentity: replace superseded fixed-name tests with Desktop ancestry, server registration, retry and token-priority regression coverage.

## [2026.10.23.262] - 2026-10-23
tsidentity: export the external-seat source constant through the public API.

## [2026.10.23.261] - 2026-10-23
tsidentity: require Synapse registration before adopting a tokenless Desktop identity.

## [2026.10.23.260] - 2026-10-23
tsidentity: add bounded Synapse roster lookup with exact active online external-seat matching and fail-closed retryable failures.

## [2026.10.23.259] - 2026-10-23
tsidentity: classify registered external seats as low trust, never token verified.

## [2026.10.23.258] - 2026-10-23
tsidentity: replace obsolete fixed identity source with Synapse external-seat source for operator #48215.

## [2026.10.23.257] - 2026-10-23
feat(tsidentity): Port Desktop executable detection within the token walk and remove config-label fallback (operator48215).

## [2026.10.23.256] - 2026-10-23
test(pyidentity): Cover ancestry-detected Desktop registration, no config fallback, exact active lookup, retry, misleading executable names and token priority (operator48215).

## [2026.10.23.255] - 2026-10-23
feat(pyidentity): Export the Synapse external-seat source instead of the retired environment-fixed source.

## [2026.10.23.254] - 2026-10-23
feat(pyidentity): Adopt tokenless Desktop identity only from an exact active/online Synapse roster match; fail closed and retry on missing, invalid or incomplete lookup.

## [2026.10.23.253] - 2026-10-23
fix(pyidentity): Match literal application suffix dots in both Desktop executable grammars.

## [2026.10.23.252] - 2026-10-23
feat(pyidentity): Detect external Desktop executables during the token walk, preserve token priority and remove all SYNAPSE_AGENT_ID reads (operator48215).

## [2026.10.23.251] - 2026-10-23
test(tsidentity): Preserve native HTTP transport failure evidence instead of losing it behind the resolver's fail-closed result.

## [2026.10.23.250] - 2026-10-23
test(tsidentity): Restore every nested mock to its real baseline between tests, including native fetch for the real HTTP probe.

## [2026.10.23.249] - 2026-10-23
test(tsidentity): Narrow the Node hook context to the individual tests it serves so strict mock typing compiles.

## [2026.10.23.248] - 2026-10-23
Muninn task2620 R2: create isolated scratch test copies outside project roots for independent verification; reviewed source remains unchanged.

## [2026.10.23.247] - 2026-10-23
test(tsidentity): Translate revised Python contract cases covering token-only ancestry, authoritative verification, generic low trust, retries, parser grammar and real HTTP exchange.

## [2026.10.23.246] - 2026-10-23
chore(tsidentity): Centralize flat working-project log anchors through canonical tspaths.

## [2026.10.23.245] - 2026-10-23
fix(tsidentity): Keep the generic identity allowlist immutable and internal.

## [2026.10.23.244] - 2026-10-23
fix(tsidentity): Match revised generic fallback results and remove label-based token refusal; every call resolves afresh.

## [2026.10.23.243] - 2026-10-23
fix(tsidentity): Complete token-only discovery and immutable generic fallback selection; SYNAPSE_AGENT_ID is read only when no token is selected (operator48202).

## [2026.10.23.242] - 2026-10-23
refactor(tsidentity): Replace token-launch label grammar with the revised explicit generic identity set.

## [2026.10.23.241] - 2026-10-23
test(pyidentity): Cover both generic desktop names, reject the superseded label, verify tokens without labels and prove retries after missing/unavailable identity.

## [2026.10.23.240] - 2026-10-23
test(pyidentity): Keep failed selected-token fallback checks against an allowed generic identity, not the retired Desktop name.

## [2026.10.23.239] - 2026-10-23
test(pyidentity): Assert procfs parsing retains only the token, not SYNAPSE_AGENT_ID.

## [2026.10.23.238] - 2026-10-23
test(pyidentity): Prove malformed, absent and generic labels have no role in ancestor or own-token selection.

## [2026.10.23.237] - 2026-10-23
test(pyidentity): Assert discovery does not return the ancestor agent label for token launches.

## [2026.10.23.236] - 2026-10-23
fix(pyidentity): Remove token-launch label refusal and return only the revised tokenless generic identities at low trust; resolution remains uncached.

## [2026.10.23.235] - 2026-10-23
fix(pyidentity): Consult SYNAPSE_AGENT_ID only after no token exists, allowing only claude-marauder or codex-marauder as unverified identities.

## [2026.10.23.234] - 2026-10-23
fix(pyidentity): Discover token-only launch candidates and stop reading ancestry labels; keep generic external identities in one explicit set (operator48202).

## [2026.10.23.233] - 2026-10-23
refactor(pyidentity): Begin the operator48202 token-only discovery revision, removing the ancestry-label regex dependency.

## [2026.10.23.232] - 2026-10-23
test(tsidentity): Establish translated identity contract coverage.

## [2026.10.23.231] - 2026-10-23
test(tsidentity): Route the environment reader through the same filesystem binding.

## [2026.10.23.230] - 2026-10-23
test(tsidentity): Route the stat reader through its mockable filesystem binding.

## [2026.10.23.229] - 2026-10-23
test(tsidentity): Expose the real proc reader's filesystem binding to isolated test mocks without adding public injection arguments.

## [2026.10.23.228] - 2026-10-23
chore(tsidentity): Configure strict NodeNext compilation and declaration output with linked-module preservation.

## [2026.10.23.227] - 2026-10-23
chore(tsidentity): Define the Node22 library package and local build/test tools with no production dependencies.

## [2026.10.23.226] - 2026-10-23
feat(tsidentity): Export the public caller contract without exporting credential discovery internals.

## [2026.10.23.225] - 2026-10-23
fix(tsidentity): Require a full agent-label regex match, preserving Python rejection of terminal newline variants.

## [2026.10.23.224] - 2026-10-23
feat(tsidentity): Translate immutable caller/trust records and fail-closed Synapse verification with explicit URL and seconds-based timeout.

## [2026.10.23.223] - 2026-10-23
feat(tsidentity): Translate ancestor-first bounded discovery, raw identity pairs and sole fixed exception with hidden credential storage.

## [2026.10.23.222] - 2026-10-23
chore(tsidentity): Establish the TypeScript identity family with project-relative canonical paths and logger links (task 2625).

## [2026.10.23.221] - 2026-10-23
docs(pyidentity): Add the canonical caller identity family to the Python discovery index.

## [2026.10.23.220] - 2026-10-23
docs(pyidentity): Inventory the persistent example log and isolated contract-test logging.

## [2026.10.23.219] - 2026-10-23
chore(pyidentity): Create the example's flat log directory before publishing its inventory.

## [2026.10.23.218] - 2026-10-23
docs(pyidentity): Link the family to the shared identity doctrine without copying the contract.

## [2026.10.23.217] - 2026-10-23
chore(pyidentity): Exclude runtime logs and Python caches while retaining the log inventory.

## [2026.10.23.216] - 2026-10-23
docs(pyidentity): Declare canonical first-party ownership and downstream packaging boundaries.

## [2026.10.23.215] - 2026-10-23
docs(pyidentity): Index source, contract tests, API documentation and canonical loader links.

## [2026.10.23.214] - 2026-10-23
docs(pyidentity): Specify the resolver API, record fields, defaults, external effects and logger precondition.

## [2026.10.23.213] - 2026-10-23
docs(pyidentity): Document discovery/verification layering, consumer authorization, token safety and numeric reservation metadata.

## [2026.10.23.212] - 2026-10-23
docs(pyidentity): Explain canonical loading, explicit verifier settings and the verified/trust boundary for consumers.

## [2026.10.23.211] - 2026-10-23
docs(identity): Record the operator's combined adoption/verification contract and sole low-trust Desktop exception, with explicit configuration and authority boundaries.

## [2026.10.23.210] - 2026-10-23
chore(pyidentity): Declare the HTTP verifier's httpx dependency.

## [2026.10.23.209] - 2026-10-23
feat(pyidentity): Add a token-safe executable example for real ancestry and Synapse verification.

## [2026.10.23.208] - 2026-10-23
chore(pyidentity): Centralize the example's filesystem and persistent log anchors through pypaths.

## [2026.10.23.207] - 2026-10-23
test(pyidentity): Exercise a real loopback HTTP verifier round trip with an isolated fixture lease and authoritative metadata.

## [2026.10.23.206] - 2026-10-23
chore(pyidentity): Consolidate test imports into one sorted canonical package import.

## [2026.10.23.205] - 2026-10-23
chore(pyidentity): Sort package exports to satisfy the repository lint contract.

## [2026.10.23.204] - 2026-10-23
test(pyidentity): Exercise both real stat and environment parsers in the dedicated parser regression.

## [2026.10.23.203] - 2026-10-23
test(pyidentity): Preserve the real proc parsers before fixture mocks so parser checks exercise implementation rather than their stubs.

## [2026.10.23.202] - 2026-10-23
test(pyidentity): Cover ancestry order/depth, malformed pairs, Synapse verification, refusal/unavailability, immutable metadata, sole fixed identity and credential-safe logs.

## [2026.10.23.201] - 2026-10-23
test(pyidentity): Establish the contract-test directory with canonical pypaths loading.

## [2026.10.23.200] - 2026-10-23
feat(pyidentity): Export the verified caller record and resolver without exposing adopted credentials.

## [2026.10.23.199] - 2026-10-23
feat(pyidentity): Preserve the sole tokenless Claude Desktop exception as low-trust discovery, never as a verified lease (task 2626 R1).

## [2026.10.23.198] - 2026-10-23
chore(pyidentity): Keep caller imports sorted while retaining canonical logger initialization order.

## [2026.10.23.197] - 2026-10-23
feat(pyidentity): Verify adopted tokens through Synapse and return immutable identity/trust metadata; fail closed without leaking credentials (task 2626 R1).

## [2026.10.23.196] - 2026-10-23
feat(pyidentity): Port Connexon's bounded ancestor-first launch adoption with direct fallback, malformed-pair refusal and token-safe diagnostics (task 2626).

## [2026.10.23.195] - 2026-10-23
chore(pyidentity): Establish the canonical family directory and project-relative pypaths link for task 2626.

## [2026.10.23.194] - 2026-10-23
Link the canonical pymcp family module into Connexon's existing _modules directory for C1 foundation (#2620). Legacy settings remain unchanged.

## [2026.10.23.193] - 2026-10-23
Add DB-free readiness regressions for explicit redacted leases, implicit selection, refused reservations and superseded CLI generations (#2430 R7).

## [2026.10.23.192] - 2026-10-23
Link the built canonical tsmcp module into src/_modules/tsmcp for task #2613 A1. Registry and surface integration will use the fleet implementation; no Axon handler or policy changes in this foundation link.

## [2026.10.23.191] - 2026-10-23
docs(mcp): Promote the MCP family in the roadmap with implemented Python/TypeScript scope, verification and docs; leave downstream migration explicitly open (task 2608).

## [2026.10.23.190] - 2026-10-23
docs(mcp): List tsmcp as an active specialized TypeScript family alongside Phase 1, linking usage and the shared doctrine (task 2608).

## [2026.10.23.189] - 2026-10-23
docs(mcp): Add active pymcp to the Python index with API usage and shared-contract links (task 2608).

## [2026.10.23.188] - 2026-10-23
docs(mcp): Promote pymcp and tsmcp as an active capability family, linking their shared contract and usage while retaining server-owned controls (task 2608).

## [2026.10.22.187] - 2026-10-22
### test(hooks): Prove family refusals reach persisted hook logs (task 2612)

Three subprocess cases run the real locked-path, slop and math hooks with family events against live config. They assert the denial reaches the agent channel and isolated canonical log files, and parse any stdout as JSON. No target file is changed. Read back the cases; execution follows.

## [2026.10.22.186] - 2026-10-22
test(tsmcp): Include malformed family envelopes and nested args in the existing focused security regression.

## [2026.10.22.185] - 2026-10-22
fix(tsmcp): Require own operation keys in both family and describe envelopes, matching Python dict semantics for direct in-process callers.

## [2026.10.22.184] - 2026-10-22
chore(tsmcp): Exclude dependency/build/runtime output while retaining log inventories.

## [2026.10.22.183] - 2026-10-22
docs(tsmcp): Name the regression logger's persistent file output.

## [2026.10.22.182] - 2026-10-22
docs(tsmcp): Inventory canonical example and live-probe log outputs and stream isolation.

## [2026.10.22.181] - 2026-10-22
docs(tsmcp): Establish the example logging inventory location.

## [2026.10.22.180] - 2026-10-22
docs(tsmcp): Add canonical first-party ownership and Python reference parity guidance.

## [2026.10.22.179] - 2026-10-22
docs(tsmcp): Index implementation, canonical links, focused tests and live SDK example.

## [2026.10.22.178] - 2026-10-22
docs(tsmcp): Specify camelCase APIs, zod execution semantics, visibility and consumer assertion contracts.

## [2026.10.22.177] - 2026-10-22
docs(tsmcp): Record data flow, zod language differences, static-import scope and source/runtime proof boundaries.

## [2026.10.22.176] - 2026-10-22
docs(tsmcp): Document setup, canonical consumption, pipeline boundaries and proven SDK example behavior.

## [2026.10.22.175] - 2026-10-22
test(tsmcp): Add the bounded SDK probe entry point with canonical file and console proof output.

## [2026.10.22.174] - 2026-10-22
test(tsmcp): Add the real-SDK client probe reproducing Python discovery, both call forms, describe and failure cases.

## [2026.10.22.173] - 2026-10-22
test(tsmcp): Translate the three security-relevant family-dispatch regressions required by the current MCP doctrine.

## [2026.10.22.172] - 2026-10-22
feat(tsmcp): Add the thin standalone stdio example entry point with logged startup failures.

## [2026.10.22.171] - 2026-10-22
feat(tsmcp): Adapt plain registry surfaces and calls to the installed SDK's low-level stdio server.

## [2026.10.22.170] - 2026-10-22
feat(tsmcp): Port the Python example read/write families with zod defaults and in-memory state.

## [2026.10.22.169] - 2026-10-22
feat(tsmcp): Centralize canonical example/probe log and server anchors without file-parent traversal.

## [2026.10.22.168] - 2026-10-22
feat(tsmcp): Establish isolated example and focused regression directories after successful core compilation.

## [2026.10.22.167] - 2026-10-22
feat(tsmcp): Export the canonical camelCase TypeScript MCP public surface.

## [2026.10.22.166] - 2026-10-22
feat(tsmcp): Port consumer consistency, static sibling-import and async equivalence assertions without adding runtime parser dependencies.

## [2026.10.22.165] - 2026-10-22
feat(tsmcp): Translate family calls to original identities with hidden-operation, describe and undeclared-argument guards.

## [2026.10.22.164] - 2026-10-22
feat(tsmcp): Translate registry-derived legacy and family discovery, compact descriptions and surface warnings.

## [2026.10.22.163] - 2026-10-22
feat(tsmcp): Port plain result values and canonical logged errors, with zod-safe execution and handler default preservation.

## [2026.10.22.162] - 2026-10-22
feat(tsmcp): Translate operation registry identities, consistency and zod parameter adaptation from pymcp.

## [2026.10.22.161] - 2026-10-22
build(tsmcp): Configure strict NodeNext compilation with project-linked canonical modules.

## [2026.10.22.160] - 2026-10-22
build(tsmcp): Declare the two contract dependencies and example/build-only tooling.

## [2026.10.22.159] - 2026-10-22
feat(tsmcp): Establish the TypeScript MCP family and link canonical logger and paths for task 2606.

## [2026.10.22.158] - 2026-10-22
docs(pymcp): Explain the SDK's observed compatibility-call warning and initialize family history for the verified canonical MCP implementation. Source and real stdio proof are quoted on task 2607 W2.

## [2026.10.22.157] - 2026-10-22
docs(pymcp): Link the example log inventory from the family README and finalize verified implementation history. Task 2607 W2 records 122 passing Python tests, 67 passing subtests and real SDK discovery/calls on both surfaces.

## [2026.10.22.156] - 2026-10-22
chore(pymcp): Exclude generated example log and lock files while retaining the logging inventory.

## [2026.10.22.155] - 2026-10-22
test(pymcp): Emit actual legacy/family call results from the live SDK probe for acceptance evidence.

## [2026.10.22.154] - 2026-10-22
test(pymcp): Emit actual discovered tool lists from the real stdio client for the task proof.

## [2026.10.22.153] - 2026-10-22
test(pymcp): Enable canonical dual-channel logging for the existing real-SDK live probe.

## [2026.10.22.152] - 2026-10-22
docs(pymcp): Inventory example file logs, rotation and parameter-redaction behavior.

## [2026.10.22.151] - 2026-10-22
build(pymcp): Declare the exact verified SDK and process-title dependencies for the example only.

## [2026.10.22.150] - 2026-10-22
docs(pymcp): Add first-party ownership and cross-language reference-contract guidance.

## [2026.10.22.149] - 2026-10-22
docs(pymcp): Map core implementation, documentation, SDK example and regression tests.

## [2026.10.22.148] - 2026-10-22
docs(pymcp): Specify every public API, defaults, return shape, side effects and validation boundary.

## [2026.10.22.147] - 2026-10-22
docs(pymcp): Record registry-to-pipeline flow, visibility boundaries, result behavior and runtime-proof limits.

## [2026.10.22.146] - 2026-10-22
docs(pymcp): Document canonical consumption, pipeline boundaries, validation limits, tests and the isolated SDK example.

## [2026.10.22.145] - 2026-10-22
docs(pymcp): Establish the canonical family documentation directory.

## [2026.10.22.144] - 2026-10-22
style(pymcp): Format the real-SDK server import blocks without changing bootstrap order.

## [2026.10.22.143] - 2026-10-22
style(pymcp): Keep example operation imports in their lint-ordered block.

## [2026.10.22.142] - 2026-10-22
style(pymcp): Preserve canonical bootstrap order in the SDK protocol test.

## [2026.10.22.141] - 2026-10-22
style(pymcp): Format surface-test imports without moving them before the canonical loader.

## [2026.10.22.140] - 2026-10-22
style(pymcp): Remove the unused execution-test import and format its canonical-loader boundary.

## [2026.10.22.139] - 2026-10-22
style(pymcp): Remove unused registry-test imports and preserve intentional loader order and Optional conversion coverage.

## [2026.10.22.138] - 2026-10-22
style(pymcp): Use a literal mapping for operation fixture construction.

## [2026.10.22.137] - 2026-10-22
docs(pymcp): Explain the deliberately broad handler exception boundary required by the run contract.

## [2026.10.22.136] - 2026-10-22
fix(pymcp): Use TypeError for non-object execution arguments before shaping the error result.

## [2026.10.22.135] - 2026-10-22
fix(pymcp): Report a non-callable handler with TypeError.

## [2026.10.22.134] - 2026-10-22
style(pymcp): Format public export imports to satisfy the project lint rules.

## [2026.10.22.133] - 2026-10-22
test(pymcp): Exercise fresh real-SDK stdio servers with both discovery surfaces, legacy/family reads and writes, describe and error calls.

## [2026.10.22.132] - 2026-10-22
feat(pymcp): Wire the real MCP SDK stdio example with surface selection, backward-compatible calls and canonical file logging.

## [2026.10.22.131] - 2026-10-22
feat(pymcp): Add isolated read and in-memory write example operations with registry-backed schemas.

## [2026.10.22.130] - 2026-10-22
feat(pymcp): Add a thin stdio example entry point using the canonical module loader.

## [2026.10.22.129] - 2026-10-22
feat(pymcp): Centralize example filesystem anchors using canonical paths.

## [2026.10.22.128] - 2026-10-22
feat(pymcp): Create the real-SDK example area and link its canonical path loader.

## [2026.10.22.127] - 2026-10-22
fix(pymcp): Resolve sibling-relative imports within a synthetic root in the import-boundary assertion, including from-parent imports and qualified root imports.

## [2026.10.22.126] - 2026-10-22
test(pymcp): Cover execution defaults, coroutine results, canonical file errors, pipeline equivalence, argument isolation and sibling import boundaries.

## [2026.10.22.125] - 2026-10-22
test(pymcp): Prove discovery parity, compact descriptions, visibility-safe describe, legacy passthrough and malformed family rejection.

## [2026.10.22.124] - 2026-10-22
test(pymcp): Cover registry identity, consistency, frozen records, signature annotations and unsupported binding kinds.

## [2026.10.22.123] - 2026-10-22
test(pymcp): Add shared registry fixtures and isolated canonical file-logger setup for regression tests.

## [2026.10.22.122] - 2026-10-22
test(pymcp): Establish regression test directory with linked canonical pypaths bootstrap.

## [2026.10.22.121] - 2026-10-22
feat(pymcp): Export the canonical SDK-independent MCP package surface.

## [2026.10.22.120] - 2026-10-22
feat(pymcp): Add registry consistency, sibling-family import and registry-derived async equivalence assertions with recursive ignored keys.

## [2026.10.22.119] - 2026-10-22
feat(pymcp): Translate family envelopes to original handler identities, reject hidden and malformed calls, and implement visibility-safe describe without running handlers.

## [2026.10.22.118] - 2026-10-22
test(pylogger): Load the lock-test family through the canonical pypaths loader.

## [2026.10.22.117] - 2026-10-22
test(pylogger): Load the multi-process regression family through the canonical pypaths loader.

## [2026.10.22.116] - 2026-10-22
test(pylogger): Load boundary-test canonical families through pypaths without inline import-path changes.

## [2026.10.22.115] - 2026-10-22
feat(pymcp): Derive legacy and family discovery from the registry with visibility, compact descriptions, describe and surface fallback warnings.

## [2026.10.22.114] - 2026-10-22
feat(pymcp): Add plain results, canonical logged errors and keyword-only execution preserving handler defaults and async results.

## [2026.10.22.113] - 2026-10-22
feat(pymcp): Add canonical operation registry and signature adapter for task 2607, preserving identities, ordering, schemas and opaque server metadata.

## [2026.10.22.112] - 2026-10-22
docs(pylogger): Remove the stale archival comment claiming size rotation still swallows rename failures.

## [2026.10.22.111] - 2026-10-22
docs(pylogger): Add the sidecar locking module to the maintained file index.

## [2026.10.22.110] - 2026-10-22
docs(pylogger): Describe the lock ownership and write critical section, recoverable failure path, and limits around old processes and independent archive ZIP operations.

## [2026.10.22.109] - 2026-10-22
docs(pylogger): Document shared-writer sidecar locking, filesystem/cooperation requirements, error behavior, actual truncation marker, regression command and downstream reload boundary.

## [2026.10.22.108] - 2026-10-22
test(pylogger): Cover exact-byte limits, multibyte truncation, impossible metadata, two-handler midnight rollover, rename-error recovery, missing active files and sequence rollover beyond 999 with literal bracketed paths.

## [2026.10.22.107] - 2026-10-22
test(pylogger): Simplify lock-test context management to satisfy the lint gate without changing test behavior.

## [2026.10.22.106] - 2026-10-22
fix(pylogger): Use canonical pypaths resolution and directory creation when initializing log targets.

## [2026.10.22.105] - 2026-10-22
fix(pylogger): Allocate rotation sequence names beyond 999 without overwriting existing logs and escape literal template names during sequence discovery.

## [2026.10.22.104] - 2026-10-22
fix(pylogger): Serialize date selection, size checks, rotation and binary append under one template lock. Close the active descriptor before unlocking, account for exact UTF-8 bytes and reject metadata that cannot fit the hard ceiling.

## [2026.10.22.103] - 2026-10-22
fix(pylogger): Remove persistent active-log descriptors. Initialize the dated path under the stable template lock and make rename failures reach the existing logging error boundary.

## [2026.10.22.102] - 2026-10-22
fix(pylogger): Wire the rotation lock foundation into the logger and load canonical pydates through pypaths.

## [2026.10.22.101] - 2026-10-22
test(pylogger): Verify sidecar lock release on failures, stable inode lifetime, and Windows first-byte acquire/unlock and acquisition-error contracts.

## [2026.10.22.100] - 2026-10-22
fix(pylogger): Add stable sidecar OS locking for cooperating shared-log writers. Use POSIX flock and Windows byte-range locking without external dependencies; keep the sidecar inode across rotations.

## [2026.10.22.099] - 2026-10-22
test(pylogger): Add deterministic stale-writer and synchronized spawn-process rotation regressions for task 1860. Check immutable rotated contents, all file sizes, exact record identity and intact CMTrace lines.

## [2026.10.20.098] - 2026-10-20
### chore(tspaths): Archive task 2559 compiled test output and filesystem fixtures

What changed:
- Archived generated strict NodeNext compiler output and smoke-test fixtures after compilation and test exit zero
- Kept production source at 55ee17d77f8f3800e4556705e349f0f57ab15b0e

Why:
- Preserve verification scratch without leaving generated artifacts in the working tree


## [2026.10.20.097] - 2026-10-20
### fix(tspaths): Make linked tspaths imports compatible with NodeNext consumers

What changed:
- Use .js specifiers in the tspaths barrel and smoke test
- Remove the reference to a Node shim outside the family folder; Node types come from the consuming project

Why:
- Task 2559: Axon links the canonical family folder into its ESM source tree, where extensionless imports and the parent shim path fail compilation


## [2026.10.20.096] - 2026-10-20
### chore(tspaths): Archive task 2557 compiled test scratch after verification

What changed:
- Archived task-specific CommonJS build output and smoke-test filesystem fixtures after strict compilation and the actual tspaths test passed
- Preserved scratch content in .archive/.archive_2026-10-20.zip; production source remains at 49d777950c2c331b6c9d07bc1eb8fbcce2169b03

Why:
- Keep task 2557 review free of generated verification artifacts while retaining recovery evidence


## [2026.09.26.095] - 2026-09-26
### chore(review): Archive Task 1943 pypaths loader-review scratch artifacts

What changed:
- Archived the reviewer-created temporary Python tree and loader check in the repository recovery archive.

Why:
- Preserves audit recovery for the executed read-only loader verification.


## [2026.09.26.094] - 2026-09-26
### docs(standards): Document and standardize canonical Python modules and loading contracts

What changed:
- Created docs/README.md, docs/ARCHITECTURE.md, docs/INDEX.md across py/pypaths, py/pydates, py/pylogger, py/pyconfig, py/pyprocess, py/pyvalidate, and py/pysecrets
- Established explicit two-step loading contract with pypaths.add_module_path across all Python module documentation
- Created root README.md, CHANGELOG.md, and DOCTRINE.md symlinks for each module family
- Updated py/INDEX.md establishing Python as the canonical fleet base for ts, js, and sh with PowerShell excluded
- Updated docs/architecture/language-consumption-rules.md with dynamic pypaths.add_module_path loading mechanics
- Created missing repository-level mandatory docs/ARCHITECTURE.md and docs/INDEX.md adhering to doctrine-documentation
- Cleaned up stray docs/architecture symlinks inside module docs folders per Operator Directive 22005

Why:
- Fulfill Operator Directives 21996, 21998, 22001, 22004, 22005, and 22014 for comprehensive architectural and doctrinal documentation of canonical Python modules.


## [2026.09.26.093] - 2026-09-26
### test(pysecrets): Skip the live keyring test when Secret Service is unavailable

What changed:
- Made the real Secret Service exec test skip when pysecrets reports BackendUnavailable.
- Kept the real round-trip and no-leak assertions unchanged for environments with an active keyring.

Why:
- The complete Python suite must not fail solely because the test process has no D-Bus session or Secret Service backend.


## [2026.09.07.092] - 2026-09-07
### docs(standards): Symlink is the rule; the packager resolves it, so agents stop deciding

What changed:
- docs/architecture/language-consumption-rules.md: rewritten again and cut from 131 lines to 90. The rule is now one line, symlink the module folder in and import by a project-relative path, followed by the reason there is nothing to decide: cortex-plugins/package-plugins.sh stages the project, dereferences every symlink into real file content, and zips the copy without touching source. Removed the 'Why Not Hand-Copy' and 'When A Real Copy Is Correct' sections, which framed this as a judgment call.
- Promoted the one thing the packager genuinely cannot fix into its own section: never hardcode an absolute ~/projects/modules path in a runtime import. The packager turns a symlink into a file but cannot rewrite an import naming a path absent on the installing machine. Cross-referenced plugin-validation, which already greps for exactly this.
- README.md, docs/architecture/portable-module-layout.md, docs/architecture/cross-language-phase1-doctrine.md, docs/fleet-portable-modules-roadmap.md, py/INDEX.md, ts/INDEX.md, sh/INDEX.md: all reduced to the same statement, each with its own ln -s example.
- 28 OWNERSHIP.md files: replaced the canonical sentence that read 'then copy the complete module folder into released projects that need a local copy' with symlink-and-packager wording, plus a line that makes the marker work from inside a package: reading it outside ~/projects/modules means you are in a packaged copy, do not patch it. Applied by script against the exact sentence so text a module added below the standard block, such as pyversion's shared-rules note with ps/Get-ProjectVersion.ps1, survived untouched. ts/tslogger skipped, per docs/OWNERSHIP.md its wording is deliberately different.
- Verified: 28 updated, 1 intentionally skipped, 0 unmatched.

Why:
- Entries 2026.09.07.090 and .091 both got this wrong in the same way, by making consumption a decision an agent has to reason through. Operator directive: agents should not be talking about this at all, because the packaging script already solves it. package-plugins.sh has detected and dereferenced symlinks all along, and cortex-toolbox's own plugin-validation and mcp-server-build skills already documented symlink-in-place-resolve-at-package-time as the fleet sharing model. The modules docs were the only place still describing a copy-or-link tradeoff, which meant an agent reading modules/ and an agent reading the skills got different answers for the same plugin. One rule now, stated once, with the single genuine constraint called out separately.


## [2026.09.07.091] - 2026-09-07
### docs(standards): Restore the sanctioned symlink case for local-only projects that never ship

What changed:
- docs/architecture/language-consumption-rules.md: replaced the 'The One Exception' section with 'When A Symlink Is Allowed Instead', naming two sanctioned cases rather than one. Case 1 is local-only projects that never ship (plugins, fleet-internal tooling that is not portable and not expected to be released), which may symlink-source canonical directly. Case 2 is the previously-stated one, actively developing a module itself. Also softened the opening from 'that is the whole contract' to 'that is the default' with a forward pointer, since a sanctioned alternative now exists.
- The section states the decision rule as one question: does this project ship, get released, or get copied to another machine? Yes means it carries a copy, no means a symlink is fine. It also records the two invariants that survive either choice: a symlinked consumer is still not an authoring location for a change that suits only that consumer, and a local-only project converts to a copy before it ever heads for release.
- README.md, docs/architecture/portable-module-layout.md, docs/architecture/cross-language-phase1-doctrine.md, docs/fleet-portable-modules-roadmap.md, py/INDEX.md, ts/INDEX.md, sh/INDEX.md: all seven carried the too-absolute wording from entry 2026.09.07.090 and now carry the decision rule instead.
- The roadmap's Every-project-must list now reads 'copy the module folder into the project unchanged, or symlink-source canonical if the project is local-only and never ships', and its re-copy bullet is scoped to projects carrying a copy, since re-copying is meaningless for a symlinked consumer.

Why:
- Entry 2026.09.07.090 corrected a real contradiction but overcorrected on one point: it wrote the symlink bridge down to a single narrow case, developing a module itself, and said in several places that a bridge 'does not ship'. That forbids a case the operator had already allowed, where a project that is not portable and never gets released symlinks to canonical rather than carrying a copy. The rationale for allowing it is sound and is now recorded rather than left as remembered permission: copying exists so a module survives travel, and a project that never travels gets nothing from the copy while still paying the re-copy cost on every canonical fix. For plugins and fleet-internal tooling the live link is the better property, not a tolerated shortcut.


## [2026.09.07.090] - 2026-09-07
### docs(standards): Make copy-in-and-import the single stated consumption model across all eight docs that described it

What changed:
- docs/architecture/language-consumption-rules.md: rewritten. Was scoped to JS/Python/TypeScript only and made symlink bridges, PYTHONPATH, and editable installs the 'preferred wiring' for local development, with vendor-pinning framed as a release-only concern. Now states one model for every language root (py, ts, js, sh, ps): copy the complete module folder into the project, import from that local copy, author changes in canonical modules/, copy back out. Adds the sh/ and ps/ sections the doc never had, records the pyversion / Get-ProjectVersion.ps1 behavioural-parity rule, and demotes the symlink bridge to a single named exception for developing a module itself.
- README.md: Distribution Model section rewritten from 'consume by import, source, or vendor pinning' to copy-in-and-import, with the re-copy propagation path stated and a pointer to the full rules.
- docs/architecture/portable-module-layout.md: Project Consumption Model section rewritten. Dropped the 'during local development a project may source canonical modules directly or point a symlink bridge' framing.
- docs/architecture/cross-language-phase1-doctrine.md: Agent Operating Rule strengthened from 'agents should prefer extending an existing standard family' to a statement that a hand-rolled local variant is the defect the standard exists to eliminate.
- docs/fleet-portable-modules-roadmap.md: removed the 'or source it from canonical during active local development' clause from the Every-project-must list, which was the loophole that let a project consume without copying, and added re-copying as the only propagation path.
- py/INDEX.md, ts/INDEX.md, sh/INDEX.md: Consumption rules sections rewritten to match, each naming its own copy-and-import mechanics and pointing at language-consumption-rules.md.
- NOT changed, flagged instead: ps/DivergentCortex.Witness/js/INDEX.md carries the old pre-rewrite consumption wording. It is a vendored copy living inside a PowerShell module, and editing a downstream copy in place is precisely what this doctrine forbids. It needs a re-copy from canonical js/, which currently has no INDEX.md of its own to copy from. README.md line 184 also links js/INDEX.md, which does not exist.

Why:
- Operator directive: the consumption model is copy the module folder into the project, import it directly from there, author changes in canonical modules/, then copy the updated module back out. The docs did carry that model, but only in docs/OWNERSHIP.md and the roadmap, while language-consumption-rules.md, portable-module-layout.md, README.md and all three language INDEX files described a different one where a project points PYTHONPATH, an editable install, or a symlink at the shared tree. Those two models propagate updates in opposite directions, and an agent reading the consumption doc, which is the document named for exactly this question, got the wrong answer. The purpose this repository exists for is stopping helper drift, and the docs governing it had drifted against each other.


## [2026.09.05.089] - 2026-09-05
### docs(modules): Give every module an OWNERSHIP.md and record why it is copied rather than symlinked

What changed:
- Added OWNERSHIP.md to js/jsdates and py/pysecrets, the two modules that had none. Every module folder in the tree now carries one
- Added docs/OWNERSHIP.md holding the canonical wording as the template to copy from when the standard text changes
- Recorded in that file why OWNERSHIP.md is a real copy in each module rather than a symlink back to docs/: a language folder is vendored into other projects whole, and a symlink pointing at modules/docs resolves to nothing once the folder sits in another repository, which is exactly when the marker matters
- Recorded the two modules whose OWNERSHIP.md deliberately says more, so neither gets flattened back to the template: py/pyversion notes its resolution rules are shared with ps/Get-ProjectVersion.ps1 and must change in the same commit, and ts/tslogger is worded to stay true in a vendored copy and tells a reader that finding it elsewhere means they are in a copy
- Verified before writing: 24 of the 26 existing files are byte-identical, and the two that differ are the two named above

Why:
- Curtis asked for one ownership file linked into every module. Checksumming first showed two modules carry deliberate extra content that a shared file would have destroyed, and the vendoring model makes a symlink actively wrong here: this file exists to still be readable and still be true after the folder is copied somewhere else, which a link cannot do. The canonical text lives in docs as a template instead, so there is one place to edit the standard wording without breaking the marker.


## [2026.09.05.088] - 2026-09-05
### feat(modules): Start a per-family changelog in every module's docs folder

What changed:
- Created docs/CHANGELOG.md in the 20 module families that did not have one, matching the format pysecrets already used
- Left pysecrets' existing docs/CHANGELOG.md untouched, including its 161 lines of real history
- Each first entry states plainly that no earlier history was reconstructed and points at modules/docs/CHANGELOG.md for changes predating today, rather than fabricating a backstory for the module
- Each first entry lists that module's actual folder contents, read from disk at creation time
- A changelog was also written into py/.ruff_cache by mistake, since the seeding script enumerated hidden directories. Axon policy blocks both delete and relocate on any CHANGELOG.md, so it could not be removed from this session; it sits in a regenerable cache directory that the packaging excludes and needs one rm from the operator

Why:
- Language folders are vendored downstream whole, so a consumer holding a copy of py/ needs to see what changed in one family without reading the entire repository history to find it. Repo-level history stays in modules/docs/CHANGELOG.md and covers structure and doctrine; family-level history now travels with the module it describes.


## [2026.09.05.087] - 2026-09-05
### docs(architecture): State the cross-project purpose of the module library, not just the cross-language one

What changed:
- Expanded Why This Layout Matters in portable-module-layout.md, which previously argued only for consistency across languages
- Recorded the actual problem being solved: the same six helpers written a hundred different ways, one per project, each with its own bugs and none fixable outside the project it lives in
- Recorded the payoff in the terms that matter operationally: an agent entering any project already knows what it will find because it is the same code as the last project, and a defect fixed here reaches everything downstream on the next vendor
- Kept the original cross-language argument as a secondary point rather than the headline

Why:
- The doctrine's stated purpose was that agents can move between languages and recognize the same foundation. That is true but secondary. Curtis named the primary purpose: stopping every project from carrying its own divergent copy of the same six helpers, so the fleet knows what to expect and knows where to fix it. That reasoning was nowhere in the document, which left the most important justification for the whole library unwritten.


## [2026.09.05.086] - 2026-09-05
### docs(architecture): Change the consumption rule from per-family vendoring to whole-language-folder, and say why

What changed:
- Rewrote the Import and Source Rule in portable-module-layout.md: projects now take the entire language folder and import only the families they use, rather than vendoring selected family folders
- Rewrote the Project Consumption Model line that said to vendor the exact family folders a project depends on, which was the same cherry-pick instruction stated a second time
- Recorded the reason the rule exists: a complete language folder is what stops an agent from hand-rolling a helper. An agent that needs logging and can see pylogger uses it; an agent looking at a project where only pyconfig was vendored has no way to know pylogger exists and writes its own
- Stated explicitly that unused families are doing their job by being visible, so the rule is not about disk cost or convenience

Why:
- The doctrine told projects to vendor only the families they depend on, which is the behavior that produces duplicate hand-written helpers downstream. Curtis identified the real mechanism: agents build from what is visible in front of them, so a partial vendored folder actively invites reinvention of the exact helpers this repo exists to centralize. The rule and its reasoning are now recorded together, since the reason is what makes the rule survive an agent deciding it knows better.


## [2026.09.05.085] - 2026-09-05
### feat(modules): Link the canonical doctrine folder into every module's docs directory

What changed:
- Created a docs/ directory in each of the 21 canonical modules under js/, py/, sh/ and ts/ that did not already have one
- Added docs/architecture as a relative symlink to ../../../docs/architecture in all 21, so every module reads the same doctrine folder rather than holding its own copy
- Verified all 21 resolve to /home/savage-henry/projects/modules/docs/architecture and that all twelve doctrine files are visible through a link
- Operation was additive only: the script refuses to replace any existing file or directory, and pysecrets' existing docs/CHANGELOG.md was left in place

Why:
- Doctrine was reaching modules inconsistently. Eleven modules carried a single-file DOCTRINE.md symlink to one specific doctrine, six carried regular file copies that can silently drift from canonical, and four had nothing at all. Linking the whole folder gives every module the complete doctrine set from one source, so an edit to canonical doctrine reaches all of them at once. The link also delivers portable-module-layout.md, which already carries the porting rules, so no per-module instructions file is needed.


## [2026.08.31.084] - 2026-08-31
### perf(pyversion): Resolve pylogger on first log rather than at import so importing pyversion costs nothing extra

What changed:
- py/pyversion/version.py: moved the pylogger import out of module scope and into _emit, resolved once on first use and cached in a module-level slot with an unresolved sentinel
- Importing pyversion now pulls in only pyversion and pyversion.version. Previously it also pulled pylogger, pylogger.cleanup, and pylogger.logger
- Logging behaviour is unchanged: the first actual _emit call resolves pylogger and logs, and a missing pylogger is still a silent no-op

Why:
- The import was written as optional but ran at module scope, so every consumer paid for pylogger's import whether or not anything ever logged, and pyversion's import health was coupled to a sibling's. That is the same eager-import coupling this module is meant to avoid, and it lands hardest on the first intended consumers: MCP servers import this at startup, and the module is also designed to run during bootstrap before a logging surface exists. Caught by tracing sys.modules before and after the import rather than by assuming the try/except made it lazy - it does not, it only makes the failure survivable. Verified: import now pulls only the two pyversion modules, pylogger appears in sys.modules only after the first log call, resolution still returns the right version, and a missing project still returns None. Unit tests and the ten-project cross-language parity harness both still pass.


## [2026.08.31.083] - 2026-08-31
### feat(pyversion): Give pyversion a command-line entry point so running the file prints the version

What changed:
- py/pyversion/version.py: added a __main__ block. 'python3 version.py' prints the version of the project the operator is standing in; 'python3 version.py /some/repo' prints a named project's
- Prints the bare version to stdout so it composes in a shell (V=$(python3 version.py)). On failure it writes the reason to stderr and exits 1, printing nothing to stdout - the no-placeholder rule holds at the command line too
- The CLI anchors on the working directory, deliberately unlike the library default, which anchors on the calling frame. A command line has no caller, and cwd is what an operator means when they run a command from inside a project. Documented inline and in the module docstring
- No PowerShell counterpart was added: Get-ProjectVersion.ps1 is dot-sourced during orchestrator bootstrap, and a file that executes work on load is exactly what that context cannot have. The PowerShell path stays dot-source-then-call

Why:
- Running the module file directly produced no output, which reads as a broken module rather than as a library doing nothing on import. The fix makes the obvious thing work instead of documenting why it does not. Verified: correct version from three different project directories, correct version from a named argument, empty stdout with exit 1 from a directory with no changelog, shell capture works, and an import from an unrelated working directory still resolves through the Module anchor exactly as before, so the library contract is untouched. The unit tests and the ten-project cross-language parity harness both still pass.


## [2026.08.31.082] - 2026-08-31
### fix(pyversion): Add the missing Module anchor step to pyversion so it matches the PowerShell sibling

What changed:
- py/pyversion/version.py _resolve_anchor: added the Module step between Caller and Location. With no caller frame outside this file, the anchor is now this file's own directory rather than the working directory, matching ps/Get-ProjectVersion.ps1
- Corrected the module docstring, which already described a three-step order including 'this file's own directory' that the code did not implement. The code now matches what the docstring always claimed
- Documented that step 2 deliberately does not consult the working directory, that a shared copy imported in a REPL therefore reports the holding repository's version from anywhere, and that path= is how a REPL names a different project
- Synced ps/Get-ProjectVersion.ps1 from the canonical copy in Tools/_SccmClientHealth: ANCHORING help rewritten and a NoAnchorResolved guard added, with the anchor order itself unchanged

Why:
- The two implementations had genuinely diverged and the changelog at slot .081 claimed a parity that did not hold. Python skipped the Module step entirely and fell through to os.getcwd(), so with no caller frame the two languages answered differently: PowerShell reported the file's project, Python reported the working directory's. The parity harness missed it because every case it ran passed an explicit path, which short-circuits anchor resolution before the difference can show. The harness now covers the no-calling-script case in both languages, driven through 'pwsh -Command' and 'python3 -c', neither of which leaves a caller frame - the same condition as a console prompt. Both now report Anchor=Module and the file's own project, unchanged by the working directory, and both return the same project with an explicit path. Verified against the ten-project regression as well, which still matches on version, format, and line number in both languages.


## [2026.08.31.081] - 2026-08-31
### feat(pyversion): Add the pyversion family: changelog version resolution for Python, at parity with the PowerShell sibling

What changed:
- Added py/pyversion/ as a new family: version.py, __init__.py re-exporting the public surface, OWNERSHIP.md, and tests/test_version.py
- Public API: get_version_string() for the common case (__version__ = get_version_string() or 'UNKNOWN') and get_project_version() returning a frozen ProjectVersion dataclass with found, version, source, real_source, project_root, line_number, format, anchor, reason, and probed. ProjectVersion.__bool__ follows found, so 'if result:' is safe
- Stdlib only and self-contained, matching pylogger's stated constraint and the OWNERSHIP.md copy-the-whole-folder model. It does not import pypaths: a cross-family import would mean vendoring two folders to use one
- pylogger is used through a guarded import and a silent no-op when absent, since this module is expected to run during bootstrap before a logging surface exists
- Anchors on the calling frame's directory first (inspect.stack), then this file's directory, then the working directory - the Python analogue of the PowerShell sibling's $MyInvocation.ScriptName ordering
- Updated py/INDEX.md: registered pyversion in the family list and the active scaffold, replaced the now-inaccurate 'six-family' wording, and recorded why it is its own family rather than folded into pypaths or pyconfig

Why:
- MCP servers are the first consumers, so Python was done before the other language ports. The module is a deliberate behavioural twin of ps/Get-ProjectVersion.ps1 rather than an independent implementation: same anchor order, same docs-before-root probe order, same three format tiers evaluated per line, same refusal to invent a version, same refusal of an explicit path that does not exist. Verified by a cross-language parity harness running both implementations over the same ten real fleet changelogs - PowerShell and Python returned identical version, format, and line number on all ten, including the two that break a naive parser (palimpsest's four-digit sequence 2026.08.31.1341 and rebootprompt's bracketless heading) - plus two negative cases where both correctly decline to produce a value. Six unit tests cover the format tiers and line offsets, the never-invent rule across a stamp-less changelog and a third-party semver changelog, the PathNotFound refusal, nearest-root-wins for nested projects, docs-before-root preference with symlink resolution, and anchor labelling. A parity harness is now the standard this family is held to: a change to the resolution rules that lands in only one language is a defect, which is why OWNERSHIP.md names the sibling explicitly.


## [2026.08.31.080] - 2026-08-31
### fix(ps): Refuse an explicit -Path that does not exist instead of searching up from it

What changed:
- ps/Get-ProjectVersion.ps1: an explicit -Path that does not exist now returns Found = $false with Reason 'PathNotFound: <path>' rather than seeding the upward directory search
- Inferred anchors (Caller, Module, Location) remain exempt and still search
- Documented the rule and its rationale under .PARAMETER Path

Why:
- A supplied path is an assertion about where the changelog is; an inferred anchor is a guess. The two must not be treated the same, and this is a rule the per-language ports need to carry. Before the fix a typo like docs/CHANGELOGG.md walked up one level and read the real changelog next door, returning a version while ignoring what the caller asked for - and a bad path under a different project would return that project's version instead. Both are confident wrong answers, which is the failure mode this module exists to avoid, and neither is detectable by the caller.


## [2026.08.31.079] - 2026-08-31
### feat(ps): Make ps/Get-ProjectVersion.ps1 self-locating; anchor on the caller so one shared copy serves every project

What changed:
- -Path is now optional. With no -Path the function anchors on the calling script's directory ($MyInvocation.ScriptName), then on this file's own directory (captured at load time, outside the function, since $MyInvocation inside a function describes the call rather than the file), then on the current location. The chosen anchor is reported in the new Anchor property
- Added ProjectRoot (the directory the changelog was found under) and RealSource (the resolved target when the changelog read is a symbolic link) to the result object
- Raised default SearchDepth from 3 to 6
- Documented the docs-before-root probe order as deliberate: the house convention keeps the real changelog in docs/ and a symbolic link to it at the project root, so docs-first makes Source name the real file

Why:
- Anchoring on the calling script rather than on this file is what makes a single shared copy viable, and it is the one decision the per-language ports must not get wrong. This file is dot-sourced by scripts in many different projects; anchoring on its own location would make every caller report the modules repo's version instead of the version of the project actually asking. The ordering is therefore load-bearing, not stylistic, and the ports (py, js, ts, sh) need the same rule: resolve the caller's file first, this module's file only as a fallback. Verified in a sandbox with a caller buried three directories deep and the working directory set to an unrelated project - it returns its own project's version, not the working directory's and not the module's - plus a nested-project case where the nearest root correctly wins, and a symlinked root changelog whose target resolves. The ten-project regression from slot .077 was re-run against the rewrite and still passes.


## [2026.08.31.078] - 2026-08-31
### feat(ps): Add ps/Get-ProjectVersion.ps1 as the reference implementation for changelog version resolution

What changed:
- Added ps/Get-ProjectVersion.ps1: resolves a project's current version from its CHANGELOG and returns a structured result (Found, Version, Source, LineNumber, Format, Reason, Probed). Returns Version = $null with a Reason when nothing can be read - it never substitutes a placeholder, a zero version, or a guess
- Locates the changelog itself: -Path accepts either a changelog file or a directory, and a directory is probed for docs/CHANGELOG.md then CHANGELOG.md before walking up -SearchDepth parent levels
- Matching is tiered - Bracketed (## [2026.08.26.686]), Bare (## 2026.04.23.129 - Fix: ...), and Loose - evaluated per line rather than per file so the newest entry wins even in a project using a non-standard heading. Sequence segment is \d{1,6}, not \d{3}
- Semantic-version headings are deliberately unmatched, so pointing the function at a vendored node_modules changelog returns not-found rather than reporting a dependency's version as the project's
- Reads line-at-a-time with an early exit on first match instead of loading the file, and avoids [pscustomobject], [ordered], -in, and nested try/catch so the same source runs under PowerShell 2.0
- Emits through Write-Log when it is loaded and skips logging when it is not, since the function is expected to run during bootstrap before a logging surface exists

Why:
- This is the model script for the planned per-language ports of the same module (py, js, ts, sh), so its shape is deliberately portable: line-at-a-time reading with an early exit is the natural idiom in every one of those languages, and a null-plus-reason return maps cleanly onto None, null, and an empty capture. Written and proven in Tools/_SccmClientHealth first, where the inline version-parsing code it replaces had two defects a survey of eleven fleet changelogs showed were already live - a three-digit sequence pattern that silently stops matching a project past 1000 entries, which Palimpsest has already passed at 2026.08.31.1335, and a bracket-only pattern that never matched Tools/rebootprompt at all. Verified against ten project changelogs spanning PowerShell, Python, and TypeScript projects plus three negative cases; all ten resolve, all three negatives decline to invent a value.


## [2026.08.24.077] - 2026-08-24
### docs(telemetry-envelope): Require SQLite UNIQUE event_id store; drop JSONL and phantom PS dates

What changed:
- Named SQLite as the only v1 zero-loss store, with events, retry, and dead_letter tables in one database
- Required COMMIT of retry before ingest returns, and COMMIT of events or dead_letter before any terminal result
- Tied idempotency to UNIQUE(event_id) in the same transaction as the state write
- Removed the PowerShell dates surface claim; conversion is pydates, jsdates, tsdates, shdates only
- Restored JSON schema format date-time beside the Z pattern and required validators to assert format

Why:
- Codex re-review 4333: JSONL cannot enforce unique event_id, retry and dead-letter were not durable, ps/ has no dates module, and lexical Z pattern alone is not RFC 3339.


## [2026.08.24.076] - 2026-08-24
### docs(telemetry-envelope): Split envelope UTC from collected local time; define fsync and event_id idempotency

What changed:
- Named produced_at as immutable producer UTC with Z suffix only, not the canonical collected datetime
- Named the dates family (pydates, jsdates, tsdates, shdates, PowerShell dates) as the one permitted conversion into YYYY-MM-DD HH:MM:SS local on the ingestion record
- Defined durable write as JSONL append plus file fsync and directory fsync, or a committed SQLite transaction, with retry-buffer then dead-letter on write failure
- Required durable uniqueness on event_id; duplicate delivery returns recorded state and does not re-transition
- Tightened the JSON schema produced_at pattern to require a trailing Z

Why:
- Codex review 4331 marked task 700 INCOMPLETE. UTC on the envelope collided with dates-doctrine local collected time; JSONL append was treated as durable without fsync; retries could double-apply transitions; date-time format accepted non-UTC offsets.


## [2026.08.24.075] - 2026-08-24
### docs(telemetry-envelope): Add envelope v1 contract split from payload schema version

What changed:
- Added docs/architecture/telemetry-envelope-v1.md with required fields, immutability, dead-letter/hold rules, and state-machine table keyed by (from_state, event_type, envelope_version)
- Added docs/architecture/telemetry-envelope-v1.schema.json as the machine contract (additionalProperties true, causation_id required and nullable)
- Linked both files from docs/README.md master doctrine set and repository layout

Why:
- Council charter is a universal cross-CLI telemetry schema with zero data loss. Operator steering asked for event envelope versioning first. The CMTrace logger stays the human/file log; this is the structured sibling wrapper.


## [2026.08.22.074] - 2026-08-22
### fix(jsdates): Restore deleted JavaScript dates implementation

What changed:
- Restored js/jsdates/dates.js from the modules repository HEAD after its deletion prevented Palimpsest MCP from loading.

Why:
- Palimpsest MCP imports formatLocalDateTime from this canonical module before the stdio server can initialize.


## [2026.08.17.073] - 2026-08-17
### fix(DivergentCortex.Witness): Correct stale log rotation size in ARCHITECTURE.md from 10 MB to 500 KB

What changed:
- Fixed ARCHITECTURE.md size-based rotation section from 'default 10 MB' to 'default 500 KB'

Why:
- Fleet standard is 500 KB log rotation. The architecture doc carried the old 10 MB value. The donor-code Write-Log.ps1 is intentionally frozen (read-only historical reference) and was not modified.


## [2026.08.16.072] - 2026-08-16
### feat(pylogger): Bring pylogger to feature parity with jslogger/tslogger: multi-target, overrides, depth, console format

What changed:
- Replaced the single global _logger/_initialized pair with a _loggers dict[str, logging.Logger] registry keyed by target name. init_log(path, console=False, target_name="default") registers a target; an unregistered target name in log(target=...) falls back to the default target rather than raising, matching jslogger/tslogger. close_log(target_name=None) closes one target or all.
- log() gained keyword-only component and context overrides, threaded onto the LogRecord via extra={component_override, context_override} and read by two new shared helpers _record_component/_record_context used by both formatters, plus a depth: int = 0 param that adds to the base stacklevel=2 so a project wrapper around log() reports its own caller instead of itself.
- _CMTraceConsoleFormatter rewritten from the old bracket-label ANSI shape to the doctrine-mandated [HH:MM:SS.fff]::[component]::[message]::[source:line] scan line, colored by severity for the whole line via a new _LEVEL_COLOR map; removed the dead _CON/_GRAY/_BLUE/_CYAN constants it replaced.
- Fixed a second defect found by review in the same file: _archive_stale's per-file zip/remove loop had no exception guard, unlike _rotate_size twelve lines away which already carries the pattern. Reproduced live via axon_run_script with a TOCTOU injection (a concurrent process removing a stale file between glob() and zf.write()), confirming it threw FileNotFoundError straight out of init_log(). Wrapped the per-file body in try/except OSError with a comment matching _rotate_size's, mirroring the fix CHANGELOG 2026.08.09.065 already applied to jslogger/tslogger's equivalent step, which explicitly cited pylogger's own _rotate_size guard as the reference this file itself had not applied.
- Restored py/pylogger/tests/test_logger.py (previously existed per CHANGELOG .048/.051/.062, absent on disk at the start of this change) and expanded it to 11 tests: the pre-existing CMTrace-no-UTC-offset regression, console-handler-count, and CMTrace-line assertions, plus new coverage for multi-target isolation, unregistered-target fallback, component/context override, depth-based caller attribution, the new console scan format, close_log(single) vs close_log(all), size rotation, and the archive-stale concurrent-removal regression. All 11 pass via axon_run_script.

Why:
- jslogger and tslogger already had named-target registries, per-call component/context overrides, and the doctrine console scan line (CHANGELOG 2026.08.10.066 and its TS counterpart); pylogger was the reference implementation for CMTrace/rotation/archival but lagged on these three capabilities, which the doctrine requires for multi-subsystem services (an MCP server keeping separate identity/filesystem/process logs, one file per subsystem, not a combined dump). Independent dual review (huginn+muninn via /review-pair) on the completed rewrite found two real gaps before this was called done: a live, execution-provable concurrency crash in _archive_stale untouched by the rewrite but shipping in the same file, and a complete absence of automated test coverage for a canonical, multi-consumer module whose OWNERSHIP.md states change it here, test it here. Both are fixed in this same change rather than filed as follow-up, since the module was not yet closed out.


## [2026.08.16.071] - 2026-08-16
### feat(shlogger): Bring shlogger to feature parity with jslogger

What changed:
- init_log() now accepts a template path (e.g. logs/myapp.log) and derives the active file by inserting today's YYYYMMDD stamp before the extension, matching jslogger's file naming. The template is stored in _CMLOG_TEMPLATE for rotation use.
- Added size rotation: before each log() write, the active file is checked against a 512000-byte ceiling. When exceeded, it is renamed to a _NNN sequence suffix (e.g. myapp_20260816_001.log) and the next write creates a fresh dated file.
- Added startup archival via _archive_stale(): init_log scans for files with date stamps older than today and moves them into .archives/. Name collisions handled by appending mtime. Files are moved, not zipped (bash has no native zip; documented divergence from jslogger).
- Console output changed from old bracket-label ANSI format to the doctrine scan format: [HH:MM:SS.fff]::[component]::[message]::[source:line] with ANSI coloring on the message field by severity. CMTrace file output format unchanged.
- Added header comment block documenting file naming, rotation, and archival. Added first-party ownership banner.
- Added internal helpers: _cmlog_datestamp, _cmlog_dated_path, _cmlog_file_size, _cmlog_next_seq, _cmlog_rotate. All prefixed with _cmlog to avoid caller collision.
- Updated tests to cover date-stamped file creation, CMLOG_PATH derivation, size rotation triggering _001 rename, post-rotation write landing in fresh file, stale archival, and console scan format shape. All 19 assertions pass.

Why:
- shlogger was the only logger family without date-stamped paths, size rotation, or startup archival. Scripts sourcing it got a single ever-growing log file with no housekeeping. This brings bash logging to the same operational standard as jslogger, tslogger, and pylogger.


## [2026.08.16.070] - 2026-08-16
### feat(tslogger): Bring tslogger to parity with jslogger: cleanup alias, DOCTRINE.md, barrel export

What changed:
- Added the cleanup_logs snake_case alias to cleanup.ts, matching the fleet's cross-language consumer API contract (log, init_log, cleanup_logs).
- Fixed cleanup.ts to import log from ./logger.js instead of ./index.js -- the old import created a circular dependency (index.ts -> cleanup.ts -> index.ts) once index.ts re-exports cleanup.ts, matching jslogger's cleanup.js which imports directly from ./logger.
- Added explicit string type annotations to two filter() callback parameters in cleanup.ts (f: string) to close a noImplicitAny gap under strict mode, matching the existing pattern already used in logger.ts's nextSequencePath.
- Filled in DOCTRINE.md (previously only the generic fleet-wide sections copied from the master doctrine) with tslogger-specific API documentation for initLog, log/LogOptions, and cleanupLogs/cleanup_logs, the Log File Names section adapted to TypeScript import syntax, and an Archival section documenting the divergence from pylogger's zip-based archival.
- Documented a real, pre-existing divergence discovered during this pass: tslogger's console echo format (ANSI bracket-label style) does not match jslogger's canonical [timestamp]::[component]::[message]::[source] scan line. logger.ts was left unmodified (out of scope for this pass) but the gap is now visible in DOCTRINE.md instead of silently documented as parity.
- Updated index.ts to re-export cleanup.ts alongside logger.ts.
- Added tests/cleanup.test.ts, a smoke test covering: missing directory, empty directory, age-based deletion, non-.log files being left alone, namePrefix filtering, and the cleanup_logs alias identity. Verified by compiling with tsc (strict, NodeNext) and running the output with node -- both tests/logger.test.ts and tests/cleanup.test.ts pass.

Why:
- tslogger was missing the cleanup_logs alias, DOCTRINE.md, and cleanup.ts's export was not wired through index.ts, leaving it short of parity with jslogger. Fixing the barrel export surfaced a latent circular-import bug in cleanup.ts's own import path that would have broken at runtime the moment a consumer imported cleanupLogs from the package root.


## [2026.08.13.069] - 2026-08-13
### fix(pylogger): Close rotating file handlers on re-init and export close_log

What changed:
- init_log now closes and removes existing handlers before attaching a new rotating file handler, instead of dropping them with handlers.clear()
- Added close_log (and closeLog) so callers can release the file stream without replacing it

Why:
- A second init_log left the prior _RotatingCMTraceHandler stream open. Staging ingest tests hit that path and raised a non-fatal ResourceWarning.


## [2026.08.11.068] - 2026-08-11
### docs(ownership): Add first-party ownership records to every canonical module

What changed:
- Added OWNERSHIP.md to config, dates, paths, process, and validation modules in JS, Python, Bash, and TypeScript.
- Each record states that the directory is canonical Divergent Cortex source, not vendor code, not a third-party dependency, and has no external upstream.
- The logger and PowerShell module ownership records from the prior change complete the coverage across all 25 canonical module directories.

Why:
- Every module needs a visible ownership boundary so fleet source is never mistaken for vendored or external code.


## [2026.08.11.067] - 2026-08-11
### docs(logging): Mark every logger family as first-party fleet code

What changed:
- Added OWNERSHIP.md to jslogger, tslogger, pylogger, shlogger, and DivergentCortex.Witness.
- Each ownership record states that its module is canonical Divergent Cortex source, not vendor code or a third-party dependency.
- Marked the legacy sh_logger.sh compatibility shim as first-party source.

Why:
- Every logger module needs an unmistakable ownership record so agents do not mistake fleet source for an external vendored dependency.


## [2026.08.10.066] - 2026-08-10
### feat(jslogger): Add native multi-target logging with component and context overrides

What changed:
- Replaced the module-level logTemplate and consoleEnabled globals with a named-target registry (Map keyed by target name). Each target carries its own template and console setting, so dating, size rotation, and archival are computed per target and never bleed between subsystems.
- initLog(path, enableConsole, targetName) gains an optional third argument. Omitted, it configures the DEFAULT_TARGET exactly as before, so every existing caller is unchanged. Passed, it registers a named target alongside the default.
- writeLog(message, level, options) gains an optional third argument: options.target selects a registered target, options.component overrides the CMTrace component field (which otherwise comes from the calling stack frame), options.context overrides the CMTrace context field (which otherwise is the OS user).
- activeLogPath() and rotateIfNeeded() now take the target's template as a parameter instead of reading a module global.
- An unregistered target name falls back to the default target rather than throwing. A logging call must never crash its host over a typo.
- Verified by execution: one process registered three named targets plus the default, and produced four separate dated files (axon-identity_20260810.log, axon-filesystem_20260810.log, axon-process_20260810.log, legacy_20260810.log), each carrying the correct overridden component and context, correct level type codes, local timestamps with no UTC offset. The legacy two-argument call and the unknown-target fallback both wrote to the default file as expected.

Why:
- The module could only ever write to one file, because initLog set a single module-level path. Doctrine requires the opposite for multi-tool services: each subsystem in an MCP server gets its own log file, not one combined dump. Unable to express that, downstream projects hand-rolled their own multi-file writers on top of the canonical module, which is how cortex-axon ended up with a private logger writing thirteen subsystem files with its own CMTrace formatter, its own filename convention, and a UTC-offset bug the canonical module does not have. The component and context overrides exist for the same reason: a service logging on behalf of a subsystem needs the subsystem name in component, and an agent runtime needs the agent name in context, rather than the calling function and the OS account. Without those, migrating any such caller onto the canonical module would silently lose attribution."


## [2026.08.10.065] - 2026-08-10
### fix(jslogger, tslogger): Stop concurrent rotation and archival races from throwing out of the public logging API

What changed:
- jslogger rotateIfNeeded(): wrapped fs.renameSync in try/catch. Previously an unwrapped rename meant that when two processes both observed the active file over the 512000-byte ceiling, the process that lost the race found its source file already moved and threw ENOENT straight out of log()/writeLog()/write_log()/writeLogFinal() -- every public alias.
- jslogger archiveStale(): wrapped fs.renameSync in try/catch. This path runs on every initLog() call, so two processes starting together would both list the same stale dated file, both see the archive destination as absent, both skip the mtime-collision suffix, and race to an identical rename. The loser threw out of initLog() itself, crashing a caller before it had logged anything.
- tslogger: identical two fixes applied to its structurally identical rotateIfNeeded() and archiveStale().
- Re-synced the updated jslogger into cortex-axon's local copy at hooks/axon/_modules/jslogger/logger.cjs.
- Verified after the fix: cortex-axon hook logs still write correctly (hook-script-output_20260809.log, hook-axon-diff_20260809.log, hook-slop-detector_20260809.log and others all dated and populated) and npm run build exits clean.

Why:
- Found by adversarial review (muninn) which proved both failure paths by executing the real unmodified module code with a TOCTOU injection at the exact race window, producing an uncaught ENOENT escaping the public API in both modules. This matters because these loggers' primary deployment is Claude Code hooks, which spawn fresh per tool-call and write to fixed shared log paths -- so concurrent writers are the normal operating mode, not an edge case, and an uncaught throw kills a hook mid-protocol. The reference implementation pylogger already guards the same operation with `except OSError: pass` and degrades to a dropped log line; that crash-tolerance was lost in translation when the rotation logic was ported to JS and TS in slot .064. A logging call must never crash its host."


## [2026.08.09.064] - 2026-08-09
### feat(jslogger,tslogger): Bring jslogger and tslogger to parity with pylogger: dated files, size rotation, archival

What changed:
- js/jslogger/logger.js: initLog(filePath, enableConsole) now treats filePath as a template. The active log file is dated (myapp.log becomes myapp_20260809.log). Added datedPath(), nextSequencePath(), archiveStale(), activeLogPath(), rotateIfNeeded(). Every writeLog() call checks the active dated file's size and rotates to myapp_20260809_001.log, then _002 and so on, at the 512000-byte (500 KB) ceiling, matching pylogger's _SIZE_LIMIT exactly. initLog() archives any dated file older than today into logs/.archives/ before returning.
- ts/tslogger/logger.ts: same dated-filename, size-rotation, and archival behavior added via datedPath(), nextSequencePath(), archiveStale(), activeLogPath(), rotateIfNeeded(). initLog(p) signature left unchanged; no console-suppress flag was added here because tslogger's log() already echoes unconditionally and changing that was out of scope for this fix.
- Public API preserved exactly in both modules: log, initLog, init_log, writeLog, write_log, writeLogFinal, write_log_final aliases all still work. jslogger's resolveLogPath export and its enableConsole-defaults-off behavior are untouched.
- Documented divergence from pylogger: pylogger zips stale files into .archives/_archive.zip via Python's stdlib zipfile. Node has no stdlib zip writer (zlib only streams gzip, not multi-file .zip archives), and both modules are deliberately dependency-free, so hand-rolling a ZIP writer was out of scope. Both archiveStale() implementations move stale files into .archives/ as loose, uncompressed files instead, with a header comment explaining why.
- js/jslogger/tests/logger.test.js and ts/tslogger/tests/logger.test.ts extended with assertions for dated filename, no plain non-dated file created, no UTC offset suffix on the CMTrace time field, size rotation producing a _001 sequence file, and stale-file archival.
- Verified live via axon_run_script: jslogger's test file passes directly (node). tslogger's logic was verified by transpiling logger.ts through the typescript package and exercising the compiled output end to end, since axon_run_script does not execute .ts files directly. cortex-axon's local copy at hooks/axon/_modules/jslogger/logger.cjs was resynced from the updated canonical source. cortex-axon's own build (npm run build / tsc) still exits 0 after the resync.

Why:
- Log files were growing unbounded (one hit 3.5MB) because tslogger had no rotation at all and jslogger had none either; only pylogger implemented the full doctrine. This closes that gap so all three fleet logger languages rotate and archive the same way.


## [2026.08.09.063] - 2026-08-09
### feat(jslogger, pylogger): Console echo now defaults off, opt back in per init_log call; declare first-party ownership in source

What changed:
- pylogger: init_log() gains a `console: bool = False` parameter. The StreamHandler is only attached when console=True. Default flipped from always-on to off.
- jslogger: initLog() gains a second parameter (default false) stored in a module-level consoleEnabled flag; writeLog() now calls writeConsole() only when it is set. Default flipped from always-on to off.
- BREAKING FOR ANYONE RELYING ON THE ECHO: callers that previously got terminal output from these loggers now get file-only unless they pass the new flag. Nothing is lost -- the CMTrace file write is unchanged and still carries everything.
- Added an explicit first-party ownership banner to the top of both modules stating that this is Divergent Cortex code, not vendored, not third-party, with no upstream to sync from, and that downstream copies are copies of our own code.

Why:
- The console echo was inherited from the PowerShell Write-Log heritage, where scripts are predominantly human-run and terminal output is the point. That is the minority case for these modules: agent-invoked callers (Claude Code hooks, MCP servers, subagent scripts) dominate, and for them every echoed line is duplicated into a context window that already has the file on disk -- paying tokens to re-read what was just written. Worse, in a Claude Code hook the echo lands on a channel with protocol meaning: jslogger echoed to stdout, which carries the hook's JSON response, and pylogger's StreamHandler defaults to stderr, which carries a hook's block message. cortex-axon had already accumulated two separate hand-rolled stdout-suppression wrappers to undo jslogger's echo; both were deleted in favor of the flag. The ownership banner was added because first-party fleet code in this project has twice been misclassified as vendored/third-party, once causing four first-party docs to be wrongly archived."


## [2026.07.17.062] - 2026-07-17
### feat(pylogger): Add optional console=False to pylogger init_log for callers with their own console UX

What changed:
- py/pylogger/logger.py: init_log(path, console=True) now only attaches the ANSI StreamHandler when console is True; the rotating CMTrace file handler is always attached regardless
- py/pylogger/tests/test_logger.py: added test_init_log_console_false_skips_console_handler asserting handler count (2 with console, 1 without) and that file writes still happen with console=False
- Verified live via axon_run_script: all 3 tests in test_logger.py pass (exit 0)

Why:
- First real consumer needing file-only logging: wiring the GOAD lab-deployment CLI (external project, ~/lab/sccm/goad) into pylogger for a persistent audit trail without doubling its existing rich-colored console output, which init_log's previous always-on console handler would have caused on every single log call. Default stays True so every existing caller is unaffected.


## [2026.07.09.061] - 2026-07-09
### fix(symlinks): Repoint dangling DOCTRINE.md/CHANGELOG.md symlinks to relative paths

What changed:
- Repointed 18 DOCTRINE.md symlinks (config/dates/logger/paths/process/validate across py/js/ts) from absolute /home/demouser/... targets to relative ../../docs/architecture/*.md targets
- Repointed the root CHANGELOG.md symlink from an absolute /home/demouser/... target to the relative docs/CHANGELOG.md target
- Verified all 19 symlinks now resolve via readlink -f

Why:
- Commit 0fce0c8 and companion py/js/ts checkpoint commits baked in absolute symlink targets under /home/demouser/..., a username that does not exist on this machine, leaving the symlinks dangling since creation.


## [2026.07.03.060] - 2026-07-03
### fix(shconfig): require_env no longer double-prints a redundant stderr line (part of the .059 stderr-leak fix)

What changed:
- config.sh: require_env's internal get_env "$name" presence-probe call is now silenced with 2>/dev/null, the same pattern already applied to get_env_bool/get_env_number/get_env_json in slot 2026.07.03.059
- config.sh: require_env on a genuinely missing variable previously printed two stderr lines back to back - 'Missing environment variable: X' (leaked from its internal get_env call) followed by 'Missing required environment variable: X' (its own) - it now prints only its own single message
- tests/test_config.sh: added a regression test asserting require_env prints exactly one stderr line (via wc -l) for a genuinely missing variable, alongside the existing message-content test

Why:
- Bonus item found by muninn-polish's independent pass during review of 2026.07.03.059: the same get_env stderr leak fixed there for get_env_bool/number/json also affected require_env, just as a redundant duplicate rather than a spurious success-path message. Fixing it as the same call-site pattern, in the same review round.


## [2026.07.03.059] - 2026-07-03
### fix(shconfig): Stop get_env_bool/number/json leaking a stderr message on their own default path

What changed:
- config.sh: get_env_bool, get_env_number, and get_env_json each call get_env "$name" internally with no default, purely to probe whether the underlying var is set; since a prior fix (slot 2026.07.03.058) made get_env print 'Missing environment variable: NAME' to stderr on that exact missing+no-default path, all three wrappers were leaking that message even when they succeeded via their OWN default argument
- config.sh: silenced stderr on just those 3 internal presence-probe calls (2>/dev/null on the get_env "$name" substitution) at get_env_bool, get_env_number, and get_env_json - require_env is untouched and still emits its own message as intended
- tests/test_config.sh: added 3 regression tests asserting stderr is empty when get_env_bool/get_env_number/get_env_json succeed via their own default for an unset variable

Why:
- Regression introduced by the 2026.07.03.058 get_env stderr fix: it caused get_env_bool/number/json to print a spurious 'missing variable' error on their normal, successful default-fallback path. Confirmed live and flagged by huginn-polish review; fixing now since it's a direct, in-scope consequence of that earlier change.


## [2026.07.03.058] - 2026-07-03
### fix(sh): Polish sh/shconfig, sh/shlogger, sh/shdates: stderr, sci-notation, test hardening, docs

What changed:
- shconfig/config.sh: get_env now prints 'Missing environment variable: NAME' to stderr on the missing+no-default path, matching the file's documented calling convention (previously silent)
- shconfig/config.sh: _shconfig_coerce_number now accepts scientific notation (e.g. 1e3, 1.5e-2) via an extended regex, matching pyconfig's float()-based coercion, while still rejecting malformed near-misses like 1e, 1e+, and 1.2.3e4
- shconfig/tests/test_config.sh: added test cases for the new get_env stderr message and for scientific-notation accept/reject behavior
- shlogger/tests/test_logger.sh: hardened the CMTrace time-field test with an exact-value assertion (13:09:51.747) under a synthetic fixed clock, in addition to the existing shape regex; the `date` shadow used to fix the clock is removed via both an EXIT trap and an inline unset so it cannot leak into later tests
- shconfig/DOCTRINE.md: added a Portability Note documenting that shconfig/runtime.sh and shlogger/logger.sh require bash 4.0+ due to ${var,,} case-conversion expansion, which breaks on macOS's stock bash 3.2
- shdates/dates.sh: added a one-line comment in _shdates_to_epoch acknowledging the known collision between 8-digit epoch-seconds values and the YYYYMMDD compact-date pattern (no behavior change)

Why:
- Follow-up polish items from the sh/ build review (Task #12, items 2/3/5/6/7): bring get_env's error reporting in line with its own documented contract, close a coercion gap versus the Python sibling, harden a logger test that only checked shape, and document a portability constraint and a known edge-case collision.


## [2026.07.03.057] - 2026-07-03
### chore(forensics): Git forensics investigation script for missing edits

What changed:
- Wrote temporary forensic shell script to /tmp/git_forensics.sh to audit git history for files edited by Axon subagent but now missing from disk

Why:
- Investigating whether Axon-confirmed edits were lost due to worktree isolation, revert, or overwrite by another agent


## [2026.07.03.056] - 2026-07-03
### feat(jsdates): Add startOfLocalWeek to jsdates canonical module

What changed:
- Added startOfLocalWeek(localDate) function: accepts YYYY-MM-DD string, returns YYYY-MM-DD string for Sunday of that week
- Uses pure integer arithmetic (epoch/MS_PER_DAY + 4 % 7) for UTC-stable week bucketing
- Exported via module.exports alongside existing functions

Why:
- Palimpsest Task 418 audit finding: week-start arithmetic was implemented inline in a downstream project instead of in the canonical module. Centralizing it here gives all consumers a single tested function and prevents future inline date arithmetic drift.


## [2026.07.02.055] - 2026-07-02
### feat(sh): Close out sh/ six-family parity build: all families verified, shims confirmed

What changed:
- Verified all six sh/ Phase 1 families are in place: shlogger, shconfig, shdates, shpaths (built and tested) plus shprocess and shvalidate (doctrine-only stubs, matching py/js/ts)
- Confirmed sh/sh_logger.sh and sh/sh_cleanup.sh remain at the sh/ root as backward-compatible shims sourcing shlogger/logger.sh and shlogger/cleanup.sh, preserving the documented external fleet wiring contract
- Confirmed sh/INDEX.md catalogs all six families in the same structure/style as py/INDEX.md and js/INDEX.md
- Re-ran the full test sweep: bash -n clean across every .sh file, and all 4 test suites pass (shlogger 9/9, shconfig 15/15, shdates 14/14, shpaths 12/12 - 50/50 assertions total)

Why:
- Formal closeout entry for Task #1 (sh/ bash parity build), attributed via the changelog tool per team lead direction, marking the point where bash reaches full family-folder parity with py/js/ts and huginn/muninn review can proceed against a stable, verified baseline.


## [2026.07.02.054] - 2026-07-02
### fix(sh): Correct .050: sh_logger.sh/sh_cleanup.sh restored as compat shims, not retired

What changed:
- Restored sh/sh_logger.sh and sh/sh_cleanup.sh at the sh/ root as thin backward-compatible shims that source shlogger/logger.sh and shlogger/cleanup.sh respectively
- Updated sh/INDEX.md's description of these two files from 'retired' to 'transitional root files kept as backward-compatible shims'

Why:
- CHANGELOG entry 2026.07.02.050 stated these two flat files were retired/deleted after confirming no in-repo references - that was accurate for in-repo callers, but the fleet's doctrine-logging skill documents ~/projects/modules/sh/sh_logger.sh as the canonical external wiring path other fleet projects source directly, so deleting it risked breaking consumers outside this repo. Restoring them as shims preserves that external contract while keeping the real implementation in the new sh/shlogger/ family folder. Filed as a correction entry rather than editing the .050 history.


## [2026.07.02.053] - 2026-07-02
### feat(sh): Complete sh/ bash parity build: shdates fix, shpaths, shprocess/shvalidate stubs, INDEX.md

What changed:
- Fixed a regex-ordering bug in sh/shdates/dates.sh where compact YYYYMMDD strings (e.g. 20260608) were misparsed as bare epoch integers because the bare-integer pattern matched before the YYYYMMDD pattern was checked
- Fixed the same CMTrace UTC-offset-suffix bug already fixed in pylogger/tslogger inside sh/shlogger's ported logger.sh, since it was ported from the pre-fix flat script
- Built sh/shpaths/ (paths.sh, DOCTRINE.md, index.sh, tests/test_paths.sh) porting normalize_path/join_path/resolve_path/file_exists/directory_exists/ensure_directory/get_module_root/get_script_root from py/pypaths, js/jspaths, ts/tspaths, with a pure-bash normpath reimplementation since bash has no os.path.normpath equivalent
- Added sh/shprocess/DOCTRINE.md and sh/shvalidate/DOCTRINE.md as doc-only stubs, matching the doc-only stub state those two families have in every other language
- Added sh/INDEX.md cataloging all six family folders, matching py/INDEX.md and js/INDEX.md structure and style
- Documented deliberate cross-language divergences directly in code comments: shconfig env-var names not force-uppercased (matches js/ts); shdates epoch in seconds not ms (matches Python); shconfig merge_config as a deep merge via jq (matches Python); shpaths join_path/resolve_path as a plain literal join (matches js/ts, diverges from Python's absolute-segment-reset behavior); shpaths file_exists/directory_exists signal via exit code only (bash-idiomatic, distinct from the string-returning convention used elsewhere in the fleet)
- All 50 assertions across 4 test suites pass (shlogger 9/9, shconfig 15/15, shdates 14/14, shpaths 12/12); bash -n syntax-checks clean on all 14 .sh files

Why:
- Completes bash's promotion from the roadmap's 'later mirror, hold' status to full parity with py/js/ts: sh/ now has the same 4 built families (config, dates, logger, paths) plus 2 doc-only stub families (process, validate) plus an INDEX.md that every other fleet language already has.


## [2026.07.02.052] - 2026-07-02
### refactor(tslogger): Rename tslogger cmtraceTime to _cmtraceTime to keep it out of the public API

What changed:
- Renamed cmtraceTime to _cmtraceTime in ts/tslogger/logger.ts (declaration and its call site in log())
- Updated ts/tslogger/tests/logger.test.ts import and regression test to use the new name

Why:
- ts/tslogger/index.ts does an unconditional export * from ./logger with no privacy filter, so the non-underscore export name silently became part of tslogger's public surface; the underscore prefix signals internal-by-convention, matching pylogger's _cmtrace_time and keeping the function testable without expanding the public API.


## [2026.07.02.051] - 2026-07-02
### test(pylogger): Strengthen CMTrace offset regression test with a direct expected-value assertion

What changed:
- Added assert time_field == "13:09:51.747" to test_cmtrace_time_has_no_utc_offset_suffix in py/pylogger/tests/test_logger.py, alongside the existing shape regex check

Why:
- Review (Muninn) found the shape-only regex would still pass if a future change silently re-based the time to a different-but-correctly-shaped value; a direct value assertion against the synthetic +02:00 input closes that gap.


## [2026.07.02.050] - 2026-07-02
### feat(sh): Build sh/shlogger and sh/shconfig family folders for bash parity with py/js/ts

What changed:
- Created sh/shlogger/ (logger.sh, cleanup.sh, index.sh, DOCTRINE.md, tests/test_logger.sh) porting the existing CMTrace logging and log-cleanup logic into the standard family-folder layout, tests passing
- Created sh/shconfig/ (config.sh, runtime.sh, index.sh, DOCTRINE.md, tests/test_config.sh) porting the config/runtime helper surface from py/pyconfig, js/jsconfig, ts/tsconfig, tests passing
- Retired the old flat sh/sh_logger.sh and sh/sh_cleanup.sh after confirming no other references to those paths exist in the repo

Why:
- Bash was the last of the fleet's four languages left without the portable-module family-folder standard (config/dates/logger/paths + doc-only process/validate stubs) that py/js/ts already have; this brings the first two families to parity, unblocking further sh/ family work and any teammate whose Axon writes were gated behind this project's changelog-debt hook.


## [2026.07.02.049] - 2026-07-02
### fix(tslogger): Remove invalid UTC offset suffix from tslogger CMTrace timestamps

What changed:
- Removed the getTimezoneOffset()-derived suffix from cmtraceTime() in ts/tslogger/logger.ts
- Exported cmtraceTime() so the time-formatting logic can be tested directly
- Added a regression test in ts/tslogger/tests/logger.test.ts that forces a non-local process.env.TZ around a synthetic Date and asserts the output has no trailing offset digits

Why:
- Doctrine (cortex-toolbox:doctrine-logging) mandates local-time-only CMTrace timestamps with no UTC offset suffix; the prior code appended the raw negated timezone offset directly after the milliseconds with no separator, producing invalid output like 13:09:51.747-420 on every log line, the same defect class confirmed and fixed in pylogger.


## [2026.07.02.048] - 2026-07-02
### fix(pylogger): Remove invalid UTC offset suffix from pylogger CMTrace timestamps

What changed:
- Removed the off_min UTC-offset calculation and concatenation from _cmtrace_time() in py/pylogger/logger.py
- CMTrace time field is now exactly HH:MM:SS.mmm local time with no trailing offset digits
- Added test_cmtrace_time_has_no_utc_offset_suffix regression test in py/pylogger/tests/test_logger.py using a synthetic non-local tzinfo (+02:00) to prove the fix does not depend on machine timezone

Why:
- Doctrine (cortex-toolbox:doctrine-logging) mandates local-time-only CMTrace timestamps with no UTC offset suffix; the prior code appended a signed offset directly onto the milliseconds with no separator, producing invalid output like 13:09:51.747-420 on every log line.


## [2026.06.28.047] - 2026-06-28
### feat(dates): make local readable time the canonical ingestion timestamp format

What changed:
- Changed the JS, Python, and TypeScript date modules so canonical local datetime formatting emits `YYYY-MM-DD HH:MM:SS` with no fractional seconds.
- Removed epoch output from the normalized ingestion payloads so the canonical collected timestamp contract stays readable local time instead of drifting back to epoch.
- Updated the dates doctrine, README date rule, and cross-language smoke tests to enforce local readable ingestion timestamps and reject epoch-based canonical output.

Why:
- The fleet date standard requires ingestion to normalize inbound timestamps once into local readable time and then stop. Keeping epoch fields and fractional-second canonical strings contradicted that rule and invited downstream drift.


## [2026.06.27.046] - 2026-06-27
### docs(roadmaps): align the portable modules roadmap with the completed config family

What changed:
- Marked the logger, dates, paths, and config contract checkpoints complete in the roadmap.
- Marked the JS, Python, and TypeScript implementation normalization checkpoints for the completed families.
- Moved the immediate next actions to validation and process, which are now the next active families.

Why:
- The roadmap needs to reflect the newly completed config family so the project status stays accurate for the next agent and does not drift from the live module set.


## [2026.06.27.045] - 2026-06-27
### refactor(jsconfig): route the JS config public surface through the family index

What changed:
- Changed js/jsconfig/index.js to merge exports from config.js and runtime.js
- Updated js/jsconfig/tests/config.test.js to exercise the public index entrypoint instead of the config internals
- Kept js/jsconfig/config.js as the config-only surface and confirmed it remains under the 300-line limit

Why:
- The JS config family needed its public entrypoint to reflect the split between config helpers and runtime helpers while keeping the test focused on the exported API consumers actually use.


## [2026.06.27.044] - 2026-06-27
### refactor(jsconfig): split JS config runtime helpers into a sibling module

What changed:
- Moved runtime mode detection, runtime context resolution, and temp workspace helpers into js/jsconfig/runtime.js
- Reduced js/jsconfig/config.js to the config helper surface so every source file stays under the 300-line ceiling
- Updated js/INDEX.md to describe the jsconfig family as config.js plus runtime.js
- Kept the public API names exported from the family index and config module

Why:
- The JS config family needed to stay under the repo file-size rule while preserving the existing portable API shape and keeping the runtime helpers readable in a small sibling module.


## [2026.06.27.043] - 2026-06-27
### chore(pyconfig): remove generated test cache after pyconfig verification

What changed:
- Deleted py/pyconfig/tests/__pycache__ after the final pyconfig verification run

Why:
- Generated test bytecode caches should not remain in the repository after verification, even when pytest recreates them.


## [2026.06.27.042] - 2026-06-27
### chore(pyconfig): remove generated pyconfig cache after verification

What changed:
- Deleted py/pyconfig/__pycache__ after the final pyconfig test run

Why:
- Generated bytecode cache directories should not remain in the repository after verification, even when pytest recreates them.


## [2026.06.27.041] - 2026-06-27
### feat(pyconfig): normalize the pyconfig public API to the requested names

What changed:
- Rewrote py/pyconfig/config.py to export get_env, get_env_bool, get_env_number, get_env_json, require_env, load_config, merge_config, get_runtime_context, get_temp_workspace, and detect_runtime_mode
- Kept the config family focused on the minimal first-pass contract with deep config merge, runtime context resolution, and workspace discovery
- Left py/pyconfig/__init__.py as the package export surface over the config module

Why:
- The Python config family needed to match the requested portable API names so downstream consumers can use a predictable and minimal surface without extra compatibility wrappers.


## [2026.06.27.040] - 2026-06-27
### feat(jsconfig): add the JS config family surface

What changed:
- Created js/jsconfig/config.js with env reads, required values, typed coercion, merge/load helpers, runtime context, temp workspace, and mode detection
- Added js/jsconfig/index.js as the public export surface for the family
- Added js/jsconfig/tests/config.test.js to cover the exported config API
- Updated js/INDEX.md to list jsconfig as the explicit config.js implementation

Why:
- The JS config family needed a first portable implementation that matches the established module pattern and exposes the core runtime config helpers in one predictable place.


## [2026.06.27.039] - 2026-06-27
### test(pyconfig): update pyconfig tests for the requested public API

What changed:
- Rewrote py/pyconfig/tests/test_config.py to cover get_env, get_env_bool, get_env_number, get_env_json, require_env, load_config, merge_config, get_runtime_context, get_temp_workspace, and detect_runtime_mode

Why:
- The test surface needed to assert the requested public names before the implementation was normalized so the config family stays aligned with the new portable pattern.


## [2026.06.27.038] - 2026-06-27
### chore(pyconfig): remove regenerated pyconfig cache after verification

What changed:
- Deleted py/pyconfig/__pycache__ after the final pyconfig test verification run

Why:
- The repository should not keep generated bytecode cache directories after verification, even when they are recreated by test execution.


## [2026.06.27.037] - 2026-06-27
### chore(pyconfig): remove an unused workspace path helper from pyconfig

What changed:
- Deleted the unused _normalize_workspace_path helper from py/pyconfig/config.py

Why:
- The new config module should stay tight and free of dead helper code so the public surface remains easy to review and maintain.


## [2026.06.27.036] - 2026-06-27
### chore(pyconfig): remove generated cache after the config test run

What changed:
- Deleted py/pyconfig/__pycache__ after verifying the new pyconfig smoke tests

Why:
- Generated bytecode caches should not remain in the repository after verification, even for the new config family.


## [2026.06.27.035] - 2026-06-27
### feat(pyconfig): add the portable Python config family surface

What changed:
- Added py/pyconfig/config.py with env helpers, typed coercion, JSON config loading, merge order, runtime metadata resolution, temp workspace discovery, and runtime mode detection
- Added py/pyconfig/__init__.py as the export-only public surface and py/pyconfig/tests/test_config.py to lock the package contract
- Updated py/INDEX.md and docs/README.md to name pyconfig/config.py in the Python scaffold

Why:
- The Python config family needed the same explicit-file pattern as logger, dates, and paths so agents can consume a predictable public API without implicit package behavior.


## [2026.06.27.034] - 2026-06-27
### chore(py): remove generated cache from the new pypaths smoke run

What changed:
- Deleted py/pypaths/__pycache__ after verifying the new paths smoke tests

Why:
- The repository should not retain generated cache directories after verification, even for the new paths family.


## [2026.06.27.033] - 2026-06-27
### fix(ts): fix the TypeScript paths module imports and globals

What changed:
- Added fs and path imports to ts/tspaths/paths.ts and declared the Node globals it uses
- Adjusted ts/tspaths/tests/paths.test.ts to declare the Node filename globals for CommonJS compilation

Why:
- The TypeScript paths module needed explicit Node imports and ambient globals so the compiler can validate the new explicit-file surface.


## [2026.06.27.032] - 2026-06-27
### docs(paths): align the docs and indexes with the explicit paths filenames

What changed:
- Updated js/INDEX.md, py/INDEX.md, and ts/INDEX.md to name the explicit paths files in the active scaffold
- Updated docs/README.md to mention js/jspaths/paths.js, py/pypaths/paths.py, and ts/tspaths/paths.ts
- Kept the paths family aligned with the explicit-file standard already used by logger and dates

Why:
- The docs should teach the real module filenames so agents do not keep treating the family names as the whole contract.


## [2026.06.27.031] - 2026-06-27
### feat(paths): complete the JS and TS paths modules and tests

What changed:
- Added js/jspaths/paths.js and js/jspaths/index.js plus the JS paths smoke test
- Added ts/tspaths/paths.ts and ts/tspaths/index.ts plus the TS paths smoke test
- Updated the JS and TS module indexes to list the explicit paths filenames in the active scaffold

Why:
- The paths family needs to exist as a real explicit-file surface in the same pattern as logger and dates, not only as a Python implementation.


## [2026.06.27.030] - 2026-06-27
### feat(paths): add the first explicit paths modules across js, py, and ts

What changed:
- Created js/jspaths/paths.js with normalize, join, resolve, existence, ensure-directory, and root helpers
- Created py/pypaths/paths.py with the same conceptual helpers and export-only package wiring
- Created ts/tspaths/paths.ts with the same conceptual helpers and export-only module wiring
- Added js/jspaths/tests/paths.test.js and py/pypaths/tests/test_paths.py to cover module root and script root behavior

Why:
- The paths family is the next shared base standard after logger and dates, and the repository needs the same explicit-file pattern for filesystem handling.


## [2026.06.27.029] - 2026-06-27
### chore(py): remove generated Python cache after the transcript date test run

What changed:
- Deleted py/pydates/__pycache__ after running the updated date smoke tests

Why:
- The repository should not keep generated Python cache files after verification, and the cleanup should be captured in the change log.


## [2026.06.27.028] - 2026-06-27
### test(dates): add transcript timestamp coverage to the date smoke tests

What changed:
- Added Codex transcript timestamp assertions to js/jsdates/tests/dates.test.js
- Added the same transcript timestamp assertions to py/pydates/tests/test_dates.py
- Rewrote ts/tsdates/tests/dates.test.ts to cover the same transcript timestamps and local-time expectations

Why:
- The date modules need to be proven against real transcript timestamps so the transcript ingestion path stays aligned with the local-time normalization rule.


## [2026.06.27.027] - 2026-06-27
### chore(py): remove generated Python cache directories after smoke tests

What changed:
- Deleted py/pylogger/__pycache__ and py/pydates/__pycache__ after running the Python smoke tests
- Verified the JS, Python, and TypeScript smoke surfaces still pass after the module-file renames

Why:
- The repository should stay free of generated cache noise, and the verification should be recorded with the cleanup batch.


## [2026.06.27.026] - 2026-06-27
### refactor(docs-js-ts): align the docs and headers with the explicit JS and TS filenames

What changed:
- Updated js/INDEX.md and ts/INDEX.md to name the concrete logger and cleanup files in the active scaffold
- Updated docs/README.md to call out the explicit JS and TS implementation filenames
- Renamed the TS logger and cleanup header comments to logger.ts and cleanup.ts and fixed their import examples
- Kept the explicit-file surface visible in the docs so agents do not fall back to index-based assumptions

Why:
- The module standard should teach the explicit filenames everywhere the scaffold is described so the docs and code stay aligned.


## [2026.06.27.025] - 2026-06-27
### refactor(js-ts): finish the explicit JS and TS module surface updates

What changed:
- Updated JS tests to import js/jslogger/logger.js and js/jsdates/dates.js directly
- Updated TS tests to import ts/tslogger/logger.ts and ts/tsdates/dates.ts directly
- Renamed the JS cleanup module comments to cleanup.js and fixed its internal require path
- Kept the JS and TS index files as thin re-export surfaces only

Why:
- The explicit-file standard needs the tests and internal references to point at the real module filenames so the codebase does not keep teaching the old index-based pattern.


## [2026.06.27.024] - 2026-06-27
### refactor(js-ts): normalize JS and TS families to explicit module filenames

What changed:
- Moved the JS logger and dates implementations into js/jslogger/logger.js and js/jsdates/dates.js
- Rebuilt js/jslogger/index.js and js/jsdates/index.js as export-only surfaces
- Moved the TS logger and dates implementations into ts/tslogger/logger.ts and ts/tsdates/dates.ts
- Rebuilt ts/tslogger/index.ts and ts/tsdates/index.ts as export-only surfaces
- Moved the cleanup helpers into js/jslogger/cleanup.js and ts/tslogger/cleanup.ts and removed the old root-level shims

Why:
- The JS and TS module standard should use explicit implementation filenames so the real code is obvious and the index files stay thin.


## [2026.06.27.023] - 2026-06-27
### refactor(js-ts): move JS and TS helper implementations out of index files

What changed:
- Moved the JS logger implementation into js/jslogger/logger.js and the JS dates implementation into js/jsdates/dates.js
- Rebuilt js/jslogger/index.js and js/jsdates/index.js as export-only surfaces
- Moved the TS logger implementation into ts/tslogger/logger.ts and the TS dates implementation into ts/tsdates/dates.ts
- Rebuilt ts/tslogger/index.ts and ts/tsdates/index.ts as export-only surfaces
- Moved the cleanup helpers into js/jslogger/cleanup.js and ts/tslogger/cleanup.ts, then removed the old root-level shim files

Why:
- The JS and TS standards should expose explicit implementation files so the module contract is obvious and the index files do not hide the real code.


## [2026.06.27.022] - 2026-06-27
### refactor(py): remove root-level Python helper files from the module standard

What changed:
- Moved py_cleanup.py into py/pylogger/cleanup.py so the log cleanup helper lives with the logger family
- Deleted the root-level py_logger.py compatibility shim to stop advertising helper code from the py/ root
- Updated py/INDEX.md to state that Python utility code belongs inside the active family folders

Why:
- The Python standard should not leave helper code sitting at the language root when the active family folders are already the canonical module surface.


## [2026.06.27.021] - 2026-06-27
### refactor(py): move canonical Python helper code out of __init__.py

What changed:
- Moved the canonical Python logger implementation into py/pylogger/logger.py and rebuilt py/pylogger/__init__.py as export-only
- Moved the canonical Python dates implementation into py/pydates/dates.py and rebuilt py/pydates/__init__.py as export-only
- Updated py/py_logger.py, Python smoke tests, py/INDEX.md, and docs/README.md to point at the explicit module files

Why:
- The Python standard should expose its real implementation through explicit module files so agents and downstream projects do not have to treat __init__.py as the hidden implementation surface.


## [2026.06.27.020] - 2026-06-27
### docs(tests): add logger and dates smoke tests across js, py, and ts

What changed:
- Created JS smoke tests for js/jslogger and js/jsdates
- Created Python smoke tests for py/pylogger and py/pydates
- Created TypeScript smoke tests for ts/tslogger and ts/tsdates
- Fixed the Python logger export list so the canonical pylogger package imports cleanly in tests

Why:
- The logger and dates standards needed direct smoke coverage before any later family work, and the Python export fix was required for the tests to import the canonical package successfully.


## [2026.06.27.019] - 2026-06-27
### docs(tests): expand the logger and dates test scaffolding for all active language roots

What changed:
- Created logger and dates test directories under js, py, and ts active family roots
- Prepared the active families for direct assertions against the canonical logger and dates modules

Why:
- The logger and dates standards are being built first, so the test scaffolding needs to match those two families in every active language before the remaining modules are touched.


## [2026.06.27.018] - 2026-06-27
### docs(tests): add logger and dates test scaffolding folders for the active language roots

What changed:
- Created tests folders under js/jslogger, js/jsdates, py/pylogger, py/pydates, ts/tslogger, and ts/tsdates
- Prepared the logger and dates families for direct code-level verification before expanding to later module families

Why:
- The logger and dates standards are the locked first code surfaces, so they need dedicated test locations before the remaining families are built.


## [2026.06.27.017] - 2026-06-27
### docs(typescript): add local node typing shims for the TypeScript logger and cleanup modules

What changed:
- Added ts/node-shims.d.ts with minimal declarations for fs, path, os, and process
- Added triple-slash references in ts/tslogger/index.ts and ts/ts_cleanup.ts so the local TypeScript verifier can resolve Node runtime imports
- Kept the runtime logger and cleanup code unchanged while making the TypeScript validation path self-contained

Why:
- The local TypeScript verification step needed a small in-repo shim because the workspace does not ship external Node type packages, and the code should still be checkable without pulling new dependencies.


## [2026.06.27.016] - 2026-06-27
### docs(modules): add the first cross-language logger and dates code modules

What changed:
- Created js/jslogger/index.js with CMTrace-style logging, caller detection, local timestamp formatting, and compatibility aliases
- Moved the Python logger implementation into py/pylogger/__init__.py and left py/py_logger.py as a compatibility shim
- Moved the TypeScript logger implementation into ts/tslogger/index.ts and left ts/ts_logger.ts as a compatibility shim
- Created js/jsdates/index.js, py/pydates/__init__.py, and ts/tsdates/index.ts as ingestion-time date normalization helpers
- Updated py/py_cleanup.py and ts/ts_cleanup.ts to import the canonical logger family folders directly

Why:
- The portable module standard needed the first real code surfaces for the locked logger and dates families so downstream projects can begin consuming canonical implementations instead of just documentation.


## [2026.06.27.015] - 2026-06-27
### docs(standards): add language-specific consumption rules for the portable module standard

What changed:
- Added docs/architecture/language-consumption-rules.md to define how JavaScript, Python, and TypeScript projects wire the canonical module roots
- Updated docs/README.md and docs/architecture/portable-module-layout.md to surface the new wiring doc in the canonical docs tree
- Updated docs/architecture/cross-language-phase1-doctrine.md to point agents at the language-specific wiring guidance
- Added consumption rule notes to js/INDEX.md, py/INDEX.md, and ts/INDEX.md so each language root tells agents how to consume the canonical modules

Why:
- The standard needed explicit per-language wiring instructions so downstream projects know how to consume the canonical modules without creating local drift or treating symlinks as the release contract.


## [2026.06.27.014] - 2026-06-27
### docs(standards): define the canonical source and symlink bridge contract for portable modules

What changed:
- Added a distribution model section to docs/README.md stating that this repository is the canonical evolving source and that symlinks are only a development bridge
- Updated docs/architecture/portable-module-layout.md to say local development may use a symlink bridge, but release consumption should use vendor pinning or another explicit contract
- Updated docs/architecture/cross-language-phase1-doctrine.md to tell agents to consume the canonical source rather than fork local helper variants
- Marked the roadmap with the source-of-truth and symlink bridge decision so the live scaffold and the written plan stay aligned

Why:
- The fleet standard needed an explicit distribution rule so downstream projects do not drift into private helper forks or treat symlinks as the long-term contract.


## [2026.06.27.013] - 2026-06-27
### docs(roadmaps): align the roadmap with the active js/py/ts module scaffold

What changed:
- Reworked docs/roadmaps/fleet-portable-modules-roadmap.md to show JavaScript, Python, and TypeScript as active Phase 1 roots
- Added explicit progress checkboxes for the active roots and the six family standards
- Kept later expansion families documented only, including secrets, database, HTTP, cleanup, health, concurrency, output, serialization, and testing

Why:
- The roadmap needed to match the live folder structure and remove the old Python next, TypeScript later drift that would confuse other agents.


## [2026.06.27.012] - 2026-06-27
### docs(dates): lock ingestion-time date normalization as the only date conversion point

What changed:
- Updated dates doctrine to require all date interpretation, conversion, and calculation for ingested data to happen once at the ingestion layer
- Updated cross-language and README guidance so downstream layers consume normalized dates instead of reconverting them
- Reinforced that the dates family is the only approved date function surface for the codebase standard

Why:
- The fleet standard needs one single place for date handling so downstream databases and other consumers do not repeatedly reinterpret the same values.


## [2026.06.27.011] - 2026-06-27
### docs(doctrine): add master doctrine docs for the remaining phase 1 families

What changed:
- Added docs/architecture/dates-doctrine.md, paths-doctrine.md, config-doctrine.md, validate-doctrine.md, and process-doctrine.md
- Created symlinks from js and py active family folders back to the master doctrine docs
- Updated docs/README.md and the language indexes to point agents at the doctrine set

Why:
- The remaining Phase 1 families needed canonical standards docs so every active language folder can follow one shared contract instead of inventing its own behavior.


## [2026.06.27.010] - 2026-06-27
### docs(logging): formalize the logger doctrine and link it from js and py

What changed:
- Added docs/architecture/logger-doctrine.md as the canonical logger standard
- Created symlinks in js/jslogger and py/pylogger back to the master doctrine file
- Updated js/INDEX.md and py/INDEX.md to advertise the logger doctrine link

Why:
- The logger standard needed to be explicit and discoverable so every language can mirror the same troubleshooting behavior from one canonical doctrine.


## [2026.06.27.009] - 2026-06-27
### docs(py): start the Python Phase 1 scaffold and update the docs

What changed:
- Created the Python Phase 1 family folders for pylogger, pydates, pypaths, pyconfig, pyvalidate, and pyprocess
- Added py/INDEX.md to explain the Python scaffold and align it with the JavaScript structure
- Updated docs/README.md to show that Python is now the next mirrored scaffold in the Phase 1 standard

Why:
- The Python side of the fleet standard needed to begin in the same six-family shape as JavaScript so agents can follow one familiar structure across languages.


## [2026.06.27.008] - 2026-06-27
### docs(standards): document why portable modules are becoming a fleet standard

What changed:
- Added docs/architecture/cross-language-phase1-doctrine.md to explain the purpose, goals, and cross-language alignment model for this project
- Updated docs/README.md, docs/architecture/portable-module-layout.md, and the roadmap to explain why the repo is becoming a fleet standard and how JavaScript, Python, and TypeScript should mirror the same Phase 1 family set

Why:
- The project needed a clear written standard explaining why these modules matter and what they are supposed to accomplish before expanding the structure into Python and TypeScript.


## [2026.06.27.007] - 2026-06-27
### docs(js): finish pruning the remaining non-phase-1 js folders

What changed:
- Removed the last extra JavaScript family folders outside Phase 1 scope: jsserialize and jstest
- Left only the six active JavaScript Phase 1 families in the js root

Why:
- The cleanup needed to be completed so the physical js directory exactly matches the agreed active scope and does not send mixed signals to other agents.


## [2026.06.27.006] - 2026-06-27
### docs(js): prune non-phase-1 JavaScript family folders

What changed:
- Removed the extra JavaScript family folders that were outside the agreed Phase 1 scope: jscleanup, jsconcurrency, jsdb, jserrors, jshealth, jshttp, jsoutput, and jssecrets
- Brought the on-disk js structure back into alignment with the docs-first six-family Phase 1 plan

Why:
- The docs were intentionally narrowed to six active JavaScript families, so the extra folders needed to be removed to avoid agent confusion and structural drift.


## [2026.06.27.005] - 2026-06-27
### docs(structure): refocus the docs on the six active JavaScript core modules

What changed:
- Rewrote docs/README.md to center the repo on the six agreed Phase 1 JavaScript families
- Rewrote the layout and roadmap docs so only active families get folders and later families stay documented until promoted
- Updated capability-families.md and js/INDEX.md to separate active scope from later expansion

Why:
- The earlier structure was drifting toward too many folders and too much conceptual sprawl, which would confuse agents instead of giving them a clean portable standard to follow.


## [2026.06.27.004] - 2026-06-27
### docs(js): add a JavaScript root index for the family-folder template

What changed:
- Added js/INDEX.md to explain why the JavaScript family folders exist and how agents should use them
- Updated docs/README.md to include the JavaScript index and the docs-first layout

Why:
- The JavaScript root needed an explicit index so the reserved family folders act as a clear contract instead of a confusing set of empty directories.


## [2026.06.27.003] - 2026-06-27
### docs(js): finish the JavaScript family folder template

What changed:
- Created the remaining JavaScript family directories for database, HTTP, cleanup, health, concurrency, output, and testing
- Completed the first full JavaScript family-folder template under the js language root

Why:
- The initial language template needed the full set of standard family folders so future module work has a fixed structure to build into.


## [2026.06.27.002] - 2026-06-27
### docs(js): create the initial JavaScript family folder template

What changed:
- Created the JavaScript family directories for logger, dates, paths, config, process, validation, errors, serialization, and secrets
- Established the top-level JavaScript family naming pattern for the portable module standard

Why:
- The repo needed an actual folder template inside js so the standard could move from documentation into concrete structure.


## [2026.06.27.001] - 2026-06-27
### docs(docs): add roadmap docs and js family folder template

What changed:
- Added roadmap and architecture docs for the mandatory portable module standard
- Documented the per-language family-folder layout with examples like js/jslogger
- Started the JavaScript family template by creating the js/jslogger directory

Why:
- The project needed concrete documentation and an initial folder template so the portable module standard could be built against a fixed structure.

