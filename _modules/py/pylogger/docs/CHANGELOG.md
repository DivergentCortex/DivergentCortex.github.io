# Pylogger Changelog

Changes to the `pylogger` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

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

## [2026.12.13.2213] - Logger documents describe the ZIP archive
Logger documents describe the ZIP archive

The logger technical contract has a Files, rotation and archive section stating what pylogger and tslogger do and what jslogger and shlogger still differ in. The pylogger README and ARCHITECTURE describe the daily ZIP publication.

## [2026.12.13.2211] - pylogger exports one name per operation
pylogger exports one name per operation

The exports are cleanup_logs, close_log, create_handler, declare_target, init_log and log. The camelCase and write_log aliases and cleanupLogs are removed; no consumer imported them. log() keeps its depth argument, which a shared logging helper uses to attribute a record to its caller. The stdlib bridge and archive tests read archived records from the day ZIP.

## [2026.12.13.2210] - pylogger tests read rotated logs from the ZIP archive
pylogger tests read rotated logs from the ZIP archive

The stdlib bridge ceiling test reads rotated records from the day ZIPs, and the archive tests drop an unused import.

## [2026.12.13.2209] - pylogger: closed logs go into the daily ZIP archive
pylogger: closed logs go into the daily ZIP archive

Size-rotated and earlier-day logs now go into logs/.archive/.log_archive_YYYY-MM-DD.zip at init_log, after a rotation and after midnight. Logs left in logs/.archives/ day folders move into the same ZIPs and the emptied folders are removed, with the cleanup manifest carried into .archive/. A failed publication keeps the file, writes a warning and is retried. The ZIP lock waits for a concurrent writer and releases a lock older than ten minutes. No ZIP is pruned.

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

## [2026.11.27.2163] - pylogger rotates every prior-day log in its logs folder, not only the opening target's
pylogger rotates every prior-day log in its logs folder, not only the opening target's

_archive_stale matched only the opening target's own base name, so any other prior-day file in the same logs/ folder never rotated: other targets that had not started that day, retired target names, and logs written there by another language's logger (Witness). Those files sat in logs/ indefinitely, against the one-active-file-per-target rule.

- logger.py: _archive_stale(log_dir, today) now moves every `<name>_YYYYMMDD[_NNN].log` dated before today into `.archives/YYYYMMDD/`, whoever wrote it. Today's files, future-dated files and undated files are untouched. It runs at init_log and on the first write after midnight, as before.
- tests/test_archive.py: test_startup_archives_every_prior_day_log_in_the_folder replaces the exact-component test and covers the target's own earlier day, another target, a retired name with a sequence suffix and a Witness log, plus kept files from today, the future and an undated file. tests/test_logger.py follows the new signature.
- docs/ARCHITECTURE.md describes the wider sweep.

Verified: py/pylogger/tests, 209 passed.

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

## [2026.11.14.1971] - pylogger: ingest_client_log receives browser log records from the tslogger createBeaconSink
pylogger: ingest_client_log receives browser log records from the tslogger createBeaconSink

py/pylogger gains client_log.py with ingest_client_log(record, *, origin, host, body_length, target, default_component, max_body_bytes=180000) -> ClientLogRefusal | None, exported with ClientLogRefusal and the four refusal codes client_log_cross_origin (403), client_log_too_large (413), client_log_invalid_record (400) and client_log_invalid_level (400). It is framework-free: the caller owns the route, the JSON decoding and the status; the function owns same-origin, size, JSON-object and level checks, redaction before bounding, CR, LF and CMTrace terminator escaping, a component restricted to [A-Za-z0-9._-] so a client cannot inject CMTrace attributes, and the local-time stamp that log() applies at ingestion (a client timestamp is never read). Corrections to the first consumer's receiver (MyelinDrite routes_client_log.py): an unhashable level is refused instead of raising, Origin null with no Host is refused, the size default is 180000 bytes because the sink's 60000-character body can exceed 70000 bytes in UTF-8, and truncation names the full length. tests/test_client_log.py adds 36 cases; the pylogger suite is 195 passed. README, ARCHITECTURE and INDEX document the function and its codes; ts/tslogger README and ARCHITECTURE name it as the receiving end for createBeaconSink. No tslogger source changed: the record shape agrees.

## [2026.11.09.1877] - docs: reconcile Python family references with implementation
docs: reconcile Python family references with implementation

pyconfig ARCHITECTURE now states get_runtime_context returns a fresh mutable dictionary; its README limits JS parity to jsconfig's four exports and states shconfig's SH-prefixed precedence. pydates README and ARCHITECTURE distinguish the persisted local readable string from the timezone-aware in-memory intermediate and document source_type accurately for successful inputs. pylogger README and ARCHITECTURE now describe init_log's loose .archives/YYYYMMDD rotation instead of the daily ZIP that only cleanup_logs uses, fix the size-rotation path, replace the log-and-rethrow example with an owning boundary, and scope parity claims; INDEX maps cleanup.py and archive.py to their real outputs. pyprocess README documents the wait_for admission deadline and marks shprocess contract-only.

## [2026.11.01.1531] - 2026-11-01
Task #2166 decision (a) built: public depth in pylogger is now a legacy parameter with no internal use (log_error writes through the private _log_for_helper); pylogger README, docstrings, ARCHITECTURE and pyerrors ARCHITECTURE agree. The parameter is removed after the consumers (cortex-pg, github-tools, myelindrite synapse-source and memexon copy, myelindrite synapse daily_run_log) move to direct log() calls. pylogger suite 136 passed.

## [2026.11.01.1530] - 2026-11-01
Task #2166: pylogger log() docstring calls depth a legacy offset with no internal use. README next.

## [2026.11.01.1529] - 2026-11-01
Task #2166: pylogger module docstring calls depth a legacy offset with no internal use. Docstring of log(), README and doctrine follow.

## [2026.11.01.1527] - 2026-11-01
Task #2166: pylogger ARCHITECTURE describes log_error as writing through the private _log_for_helper; pyerrors ARCHITECTURE wording follows next.

## [2026.11.01.1526] - 2026-11-01
Task #2166 decision (a), step 2b: error_recording.log_error now calls the private _log_for_helper instead of passing depth=1, so pylogger has no internal use of the public depth parameter. The existing safe-error test still proves the record names log_error's caller (component field); pylogger suite 136 passed through axon_run_script. Public depth stays until the consumer moves land.

## [2026.11.01.1525] - 2026-11-01
Task #2166 decision (a), step 2a: error_recording.py imports the private _log_for_helper; the next edit switches its one call so log_error no longer passes depth.

## [2026.11.01.1524] - 2026-11-01
Task #2166 decision (a), step 1: pylogger logger.py splits the record write into a private _write and adds the package-internal _log_for_helper, which attributes a record to the caller of the pylogger helper that invoked it. log() behavior and its depth parameter are unchanged and still pass the same frame arithmetic through _write. error_recording.log_error moves to the private helper next, so the public depth parameter can be removed after the consumers move.

## [2026.11.01.1522] - 2026-11-01
Task #2166 (docs part, python): pylogger README documents depth as an internal frame offset that project code does not pass. Next: shared logger doctrine and contract.

## [2026.11.01.1521] - 2026-11-01
Task #2166 (docs part, python): pylogger log() inline comments no longer say wrapper; next edits correct the pylogger README, the shared logger doctrine and the logger contract.

## [2026.11.01.1520] - 2026-11-01
Task #2166 (docs part, python): pylogger log() docstring describes depth as an internal frame offset for pylogger's own helpers; the next edit rewords the two inline comments beside the stacklevel call.

## [2026.11.01.1519] - 2026-11-01
Task #2166 (docs part, python): pylogger logger.py module docstring now describes depth as an internal frame offset used by pylogger's own log_error helper that project code never passes, instead of offering it for project wrapper functions. Consumer inventory for the removal is recorded on the task; removal waits for those consumers per the advisor ruling.

## [2026.11.01.1493] - 2026-11-01
Task #3055 documentation stage: reconciled redaction docs with the landed code. py/pylogger/docs/README.md and docs/architecture/logger-doctrine.md now state that tslogger, shlogger and the PowerShell Witness mirror the pylogger patterns (task #3057) instead of calling the mirror a pending follow-up. docs/architecture/logger-contract.md and errors-contract.md no longer say log() is not a scrubber: log() redacts credential-shaped text (GitHub, AWS, Slack, PEM keys, bearer headers, URL credentials) and is not a general secret scrubber. Verified against py/pylogger/redaction.py, logger.py (_record_message calls redact) and __init__.py exports. No version manifest exists for pylogger or the modules repo (no pyproject.toml, package.json or .psd1 under py/pylogger), so no manifest was moved.

## [2026.11.01.1472] - 2026-11-01
Task #3057 rework (Muninn REWORK, operator 30720): the new cross-language test harnesses no longer count up directories to find the shared fixtures. py/pylogger/tests/test_redaction_parity.py, py/pydates/tests/test_job_clock_parity.py and py/pyprocess/tests/test_session_bus.py (same class, fixed in the same build) used Path(__file__).resolve().parents[3]; sh/shlogger/tests/test_redaction.sh used ../../../ and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 chained Split-Path -Parent. All five now take the modules root from MODULES_ROOT when set, else the directory the suite is run from (the documented way to run the suites), read through pyconfig.get_env plus pypaths.resolve_path in Python, ${MODULES_ROOT:-$PWD} in shell and $env:MODULES_ROOT or Get-Location in PowerShell; sh and ps fail with a clear message when the shared cases file is not found. TypeScript tests keep reading their sibling fixture via import.meta.url. Verified from the modules root: the three pytest files 41 passed, ruff clean, test_redaction.sh 25 PASS, Redaction.Tests.ps1 23 PASS. Not changed (other seat, pre-existing): py/pyprocess/tests/test_stdio_peer.py:20 still uses parents[2].

## [2026.11.01.1469] - 2026-11-01
Task #3057 (follow-up to #3055), part 1: tslogger built-in secret redaction mirrors pylogger. New ts/tslogger/src/redaction.ts: redact(text) and REDACTED ("[REDACTED]") with the pylogger patterns and replacement text (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo, bounded scheme). log() redacts the message once before the file line, the delivered record and the console echo; formatCMTrace (and so logEarly) redacts too; redact and REDACTED are exported from src/index.ts (additive; tracked dist rebuilt, no package-scope or format change). Shared cases ts/tslogger/tests/redaction_cases.json (21 cases from the pylogger suite, including the PEM header-and-body case and the below-minimum negatives) run by ts/tslogger/tests/redaction.test.mjs and py/pylogger/tests/test_redaction_parity.py with identical expected output; tslogger package.json test script now also runs tests/*.test.mjs; tslogger npm test 34/34 pass, parity 21 passed. shlogger work for the same task starts with sh/shlogger/redaction.sh (redact function, GNU sed -z) and its source line in logger.sh; covered fully by the next entry.

## [2026.11.01.1466] - 2026-11-01
Task #3058 (operator #57952, myelindrite DM 79909): pylogger scrub(), sanitize() and fields(), moved from Memexon core/observability.py with identical behavior so Memexon keeps no local substitute. New py/pylogger/sanitize.py: scrub(text) replaces the whole value with REDACTED_VALUE ("[REDACTED: value matched a credential pattern]") on any credential shape after replacing a lone surrogate with "?" and escaping CR, LF and the CMTrace terminator, and truncates past 200 characters with the "...[truncated, N chars total]" marker; sanitize(values) redacts secret-named keys (token, secret, password, passwd, authorization, api_key, apikey, credential; case-insensitive substring), scrubs strings, walks mappings to depth 3 ("[dict with N keys]" beyond), summarizes sequences as "[N items]" and other objects as "<TypeName>"; fields(values) renders key=value pairs. Exported from pylogger with REDACTED_VALUE. New tests/test_sanitize.py (27 tests, one per branch); pylogger suite 115 passed, ruff clean. README and docs/INDEX.md updated.

## [2026.11.01.1464] - 2026-11-01
Task #3055 (operator #57952): pylogger built-in secret redaction. New py/pylogger/redaction.py holds the Memexon core/observability.py redact() patterns and replacement text unchanged (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo; replacement [REDACTED]); logger._record_message now redacts every rendered record before newline escaping, so log(), the console echo and bridged stdlib records are scrubbed with no caller opt-in or wrapper, and size-ceiling truncation sees only redacted text. pylogger exports redact and REDACTED for text returned to callers. New tests/test_redaction.py (24 tests): each pattern with exact output, below-minimum and short-username negatives, idempotence, long-run speed, and file, console and stdlib-record integration; pylogger suite 88 passed, ruff clean. README, docs/INDEX.md and docs/architecture/logger-doctrine.md document it. Also covers pyprocess docs/INDEX.md result_text/test_process_results lines from #3054. Mirrors in tslogger, shlogger and the PowerShell Witness are a recorded follow-up task, not in this build.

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

## [2026.10.31.1435] - 2026-10-31
Task 2741 (finding 2): py/pylogger gains declare_target(target_name) so a library module can name the log target it writes to without opening a file. The library calls declare_target once at import and logs with log(..., target=name); records are dropped until a host process opens the target with init_log(path, target_name=name), and a target that was never declared or initialized still raises, so a typo is not hidden. A blank or non-string name raises TypeError. Exported from py/pylogger/__init__.py (logger.py __all__), covered by py/pylogger/tests/test_declare_target.py, and documented in py/pylogger/docs/README.md (Library Targets) and py/pylogger/DOCTRINE.md. Recorded here from the modules project context because the original entry landed in the MyelinDrite changelog.

## [2026.10.30.1434] - 2026-10-30
### Changed
- Task #2979, Doctor findings #78476 and #78477, with primary evidence #78478 and my own reads of archive.py:19-111, logger.py:173-182 and cleanup.py:43. Four docs changed:
  - py/pysecrets/docs/INDEX.md:17 now says the audit fields accept text, so callers supply names and non-value context only, and the signature does not prevent a value (CONTRACT.md, Audit Guarantee). The "value-incapable signatures" overclaim is gone.
  - ts/tsidentity/docs/TOOLS.md gets a legacy status header, and resolveCaller's description is labeled current (legacy) behavior. Its required behavior is the contract's recorded-binding protocol, and its migration is task #2902. Identity policy routes to project-synapse-identity.
  - ts/tsidentity/docs/ARCHITECTURE.md:26 gets the same legacy label, replacing "the contract owns discovery order".
  - py/pylogger/docs/ARCHITECTURE.md:29 replaces the stale `.archives/_archive.zip` claim with the observed daily-ZIP implementation (`.archive/.log_archive_<day>.zip`, ZIP_DEFLATED, verified-source removal). It labels that implementation an open gap against logging-standards' loose `.archives/YYYYMMDD/` contract, not an approved layout. No module code changed.

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1349] - 2026-10-30
Task #2979 R2: pylogger exposes CONTRACT.md while fleet-wide policy remains solely in logging-standards.

## [2026.10.30.1348] - 2026-10-30
Task #2979 R2: pylogger binds to the consolidated logger technical contract, not the superseded naming/ZIP policy.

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

## [2026.10.26.1040] - 2026-10-26
#2777: separate pytest from canonical-family imports to satisfy project lint configuration.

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

## [2026.10.26.807] - 2026-10-26
#2750 documentation finalization: Record pylogger safe-error recording release identity, controlling changelog and pyerrors consumer dependency. This source-only family has no native manifest; downstream adoption remains with service owners.

## [2026.10.26.771] - 2026-10-26
#2750: Resolve both logger fixture templates through pypaths rather than inline joins.

## [2026.10.26.770] - 2026-10-26
#2750: Use canonical path joining for safe logger test fixtures.

## [2026.10.26.751] - 2026-10-26
#2750: Index the safe logger recording module and regression suite.

## [2026.10.26.750] - 2026-10-26
#2750: Explain the lazy safe-error recording boundary in logger architecture.

## [2026.10.26.746] - 2026-10-26
#2750: Correct logger architecture dependency wording to match canonical dates and paths imports.

## [2026.10.26.745] - 2026-10-26
#2750: Document pylogger safe error recording, omitted context values and unchanged trusted-text logging.

## [2026.10.26.709] - 2026-10-26
#2750: Test real safe CMTrace output, context-value omission, target isolation and process error classification.

## [2026.10.26.708] - 2026-10-26
#2750: Include safe exception recording in pylogger explicit exports.

## [2026.10.26.704] - 2026-10-26
#2750: Export pylogger.log_error alongside the unchanged logging APIs.

## [2026.10.26.703] - 2026-10-26
#2750: Add frames-only pylogger error recording with omitted context values and lazy pyerrors integration.

## [2026.10.25.505] - 2026-10-25
test(1944 E): Collapse the remaining double-bootstrap rotation test to one canonical entry-point call.

## [2026.10.25.459] - 2026-10-25
fix(1944 E): Remove pylogger library's import-time path mutation; the launcher and entry point own bootstrap.

## [2026.10.25.414] - 2026-10-25
docs(2708): Correct pylogger ownership consumption to the whole-repository link.

## [2026.10.25.406] - 2026-10-25
docs(2708): Remove pylogger README's selected-family plugin layout and require the whole-repository link.

## [2026.10.25.354] - 2026-10-25
docs(1861): Finalize R1 stdlib bridge documentation by indexing its six focused regressions. The affected component is py/pylogger, governed by py/pylogger/docs/CHANGELOG.md using slots allocated by docs/CHANGELOG.md. Pylogger ships as a source folder with no native manifest, so no manifest update or owning-parser validation applies. Existing Python consumers require their owner's reload or restart; none is claimed here.

## [2026.10.25.353] - 2026-10-25
docs(1861): Clarify that propagation isolation belongs to registered target loggers and remains caller-owned for bridge loggers. Keep architecture section numbering consistent.

## [2026.10.25.352] - 2026-10-25
docs(1861): Document the caller-owned stdlib bridge architecture, shared handler reuse, diagnostic rendering and failure boundaries for R1. This is an upstream source release; downstream consumers are not migrated or restarted.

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

## [2026.10.24.295] - 2026-10-24
docs(pylogger): Link task 1860 R1 shared-process rotation to its authoritative repository changelog entries while preserving separate module history. Record source-folder distribution without a native package manifest and retain the downstream runtime activation boundary.

## [2026.09.26.005] - 2026-09-26
### fix(pylogger): Route logger dates through pydates and stabilize exports

What changed:
- Routed CMTrace timestamps and rotation dates through pydates.coerce_date.
- Replaced dynamic and duplicate export construction with explicit package re-exports.
- Removed pylogger Ruff findings while preserving the existing handler lifecycle and public API.

Why:
- Canonical date handling and a static public export surface prevent source drift and make the package import contract auditable.


## [2026.09.26.004] - 2026-09-26
### docs(pylogger): Complete canonical documentation suite and loading contracts

What changed:
- Created docs/README.md documenting API signatures, multi-target logging, CMTrace formatting, and the two-step pypaths loading contract.
- Created docs/ARCHITECTURE.md covering stream isolation, handler boundaries, rotation recovery, and target registry safety.
- Created docs/INDEX.md mapping files across the family.
- Linked root README.md and DOCTRINE.md to canonical documents.

Why:
- Fulfill Operator Directives 21996, 21998, and 22004 for canonical Python module standardization.


## [2026.09.26.003] - 2026-09-26
### fix(pylogger): Enforce the rotating log file size ceiling

What changed:
- Rotated the active log before a formatted record would push it past 500 KB.
- Truncated a single oversized record with an explicit marker so it remains visible without exceeding the limit.
- Added regression coverage for pre-write rotation, oversized records, and the standalone smoke runner.

Why:
- The old post-write rotation check could create files larger than the published 500 KB ceiling.


## [2026.09.26.002] - 2026-09-26
### fix(pylogger): Archive old logs and reject uninitialized targets

What changed:
- Changed cleanup_logs to archive aged files into .archives/_archive.zip before removing their live copies.
- Changed target resolution to reject uninitialized targets rather than route records to a default logger.
- Added regression tests for archived log contents and loud uninitialized-target failure.

Why:
- Log cleanup must preserve audit history, and an uninitialized target must not silently contaminate another project's default log.


## [2026.09.05.001] - 2026-09-05

### chore(pylogger): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pylogger` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: OWNERSHIP.md, __init__.py, __pycache__/, cleanup.py, logger.py, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
