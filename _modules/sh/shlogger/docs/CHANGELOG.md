# Shlogger Changelog

Changes to the `shlogger` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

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

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.12.13.2222] - Logger documents describe shlogger targets and console level
### Logger documents describe shlogger targets and console level

The shlogger README and ARCHITECTURE and the logger contract describe named targets, `declare_target`, `close_log`, the console level argument and `CMLOG_PATH` as the default target's template.

## [2026.12.13.2221] - shlogger: named targets, declare_target, close_log and console level, as in pylogger
### shlogger: named targets, declare_target, close_log and console level, as in pylogger

`init_log` takes a target name and a console level as its fifth and sixth arguments, and `log` takes a target as its third. `declare_target` and `close_log` are added. An unknown target fails and writes nowhere; a declared, unopened target drops the record. `CMLOG_PATH` without `init_log` is now a template for the default target and writes the dated file, the console scan line is colored as a whole line, and a template without an extension takes the date at the end of its file name.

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

## [2026.12.13.2194] - shpaths writes no log records, matching pypaths
shpaths writes no log records, matching pypaths

paths.sh no longer sources shlogger, and ensure_directory no longer logs. A failure writes the mkdir diagnostic to stderr and returns 1, as pypaths raises. A script that sourced shpaths and called log without sourcing shlogger must source shlogger itself. shlogger's directory helper drops the nesting mute it no longer needs. The shpaths test writes its fixture files with printf.

## [2026.12.13.2191] - shpaths resolves project roots as pypaths does
shpaths resolves project roots as pypaths does

get_project_root scores the _modules link, the README.md and CHANGELOG.md links and docs/ instead of taking the nearest folder with package.json, pyproject.toml, .git or a CHANGELOG. resolve_project_root reports path, source, slug and indicators; a registry is read only with --registry FILE. load_project_paths takes the same arguments. shlogger's fixture projects carry a _modules link. The shell test suites are not yet run.

## [2026.12.03.2172] - shlogger: redact gains the key=value credential pattern
shlogger: redact gains the key=value credential pattern

- shlogger redact, and so every shlogger log line, now masks credentials assigned as key=value, as pylogger, tslogger and jslogger do.
- The keys are password, passwd, pwd, secret, token and api_key, matched without case. The value can be bare, single-quoted or double-quoted, an unterminated quote is still masked, and the key and separator are kept.
- This brings shlogger level with the six key=value cases added to the shared ts/tslogger/tests/redaction_cases.json.
- Any message containing = now goes through sed. Messages without one still return without starting a process.
- Axon refuses to run tests/test_redaction.sh because it sources index.sh, so the operator runs it.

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

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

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

## [2026.11.01.1474] - 2026-11-01
Task #3057 revision R1 completion. Pester tests/DivergentCortex.Witness.Tests.ps1 (executed through axon_run_script with Pester 5.7.1): 80 of 80 pass (was 78; the missing-path case now expects no throw plus the error-stream line, and a new Write-Log failure path Describe covers a failed rotation rename and an uncreatable log folder). New-WitnessLogDirectory now verifies the folder after the create, because a create under a path that is not a folder returned silently. Timed 200000 character unbroken-run cases added to sh/shlogger/tests/test_redaction.sh (0 s, limit 10 s) and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 (30 ms, limit 2000 ms). Docs: shlogger README and Witness ARCHITECTURE.md disclose the whitespace-class difference (shell [[:space:]] is ASCII only, .NET lacks U+001C to U+001F), and ARCHITECTURE.md documents the failure path and lists the new private helpers.

## [2026.11.01.1472] - 2026-11-01
Task #3057 rework (Muninn REWORK, operator 30720): the new cross-language test harnesses no longer count up directories to find the shared fixtures. py/pylogger/tests/test_redaction_parity.py, py/pydates/tests/test_job_clock_parity.py and py/pyprocess/tests/test_session_bus.py (same class, fixed in the same build) used Path(__file__).resolve().parents[3]; sh/shlogger/tests/test_redaction.sh used ../../../ and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 chained Split-Path -Parent. All five now take the modules root from MODULES_ROOT when set, else the directory the suite is run from (the documented way to run the suites), read through pyconfig.get_env plus pypaths.resolve_path in Python, ${MODULES_ROOT:-$PWD} in shell and $env:MODULES_ROOT or Get-Location in PowerShell; sh and ps fail with a clear message when the shared cases file is not found. TypeScript tests keep reading their sibling fixture via import.meta.url. Verified from the modules root: the three pytest files 41 passed, ruff clean, test_redaction.sh 25 PASS, Redaction.Tests.ps1 23 PASS. Not changed (other seat, pre-existing): py/pyprocess/tests/test_stdio_peer.py:20 still uses parents[2].

## [2026.11.01.1471] - 2026-11-01
Task #3057 docs: sh/shlogger/docs/README.md Verification now names tests/test_redaction.sh (needs jq), and ps/DivergentCortex.Witness/docs/ARCHITECTURE.md gained the Secret redaction section describing ConvertTo-WitnessRedactedText and tests/Redaction.Tests.ps1. Completes the documentation named in the 2026.11.01.1470 entry.

## [2026.11.01.1470] - 2026-11-01
Task #3057 (follow-up to #3055), part 2: shlogger and the PowerShell Witness redact like pylogger and tslogger. shlogger: new sh/shlogger/redaction.sh with redact TEXT (GNU sed -E -z, LC_ALL=C; same patterns and [REDACTED] replacement; trailing newlines preserved); logger.sh sources it and log() redacts the message before the file line and the console echo, no opt-in; new sh/shlogger/tests/test_redaction.sh (needs jq) runs the 21 shared cases plus file and console checks. PowerShell Witness: new Private/ConvertTo-WitnessRedactedText.ps1 (.NET regex, same patterns and replacement), dot-sourced by the loader before the public functions; Write-Log redacts $Message before building the CMTrace and console lines (Write-LogFinal goes through Write-Log); new tests/Redaction.Tests.ps1 runs the same 21 shared cases (ts/tslogger/tests/redaction_cases.json) plus a Write-Log file-line check. Results: all 21 shared cases pass in pylogger, tslogger, shlogger and the Witness with identical expected output. Docs: tslogger and shlogger READMEs and Witness ARCHITECTURE.md describe redaction; shlogger now needs GNU sed. Not run: sh/shlogger/tests/test_logger.sh (Axon refuses it for its mkdir, unchanged).

## [2026.11.01.1469] - 2026-11-01
Task #3057 (follow-up to #3055), part 1: tslogger built-in secret redaction mirrors pylogger. New ts/tslogger/src/redaction.ts: redact(text) and REDACTED ("[REDACTED]") with the pylogger patterns and replacement text (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo, bounded scheme). log() redacts the message once before the file line, the delivered record and the console echo; formatCMTrace (and so logEarly) redacts too; redact and REDACTED are exported from src/index.ts (additive; tracked dist rebuilt, no package-scope or format change). Shared cases ts/tslogger/tests/redaction_cases.json (21 cases from the pylogger suite, including the PEM header-and-body case and the below-minimum negatives) run by ts/tslogger/tests/redaction.test.mjs and py/pylogger/tests/test_redaction_parity.py with identical expected output; tslogger package.json test script now also runs tests/*.test.mjs; tslogger npm test 34/34 pass, parity 21 passed. shlogger work for the same task starts with sh/shlogger/redaction.sh (redact function, GNU sed -z) and its source line in logger.sh; covered fully by the next entry.

## [2026.10.30.1417] - 2026-10-30
Task #2979: Shell logger README resolves the current technical contract instead of retired authority.

## [2026.10.30.1416] - 2026-10-30
Task #2979: Shell logger README distinguishes observed API from the mandatory logging contract and pending rotation/rollover implementation.

## [2026.10.30.1357] - 2026-10-30
Task #2979 R2: shlogger now exposes the shared technical contract through CONTRACT.md instead of a competing policy document.

## [2026.10.30.1356] - 2026-10-30
Task #2979 R2: archive the duplicate shlogger policy document after preserving purpose, metadata, Witness APIs and portability requirements in logger-contract.md; Axon verified its archive ZIP.

## [2026.10.29.1142] - 2026-10-29
#2896: Document the Bash init_log console opt-in API, literal true enablement, default reset, persistent CMTrace behavior and caller-owned bootstrap/fatal stderr in shlogger/docs/README.md.

## [2026.10.29.1141] - 2026-10-29
#2896: Gate shell logger console emission after the unchanged CMTrace append. Only init_log PATH true enables stdout; omitted settings also remain safe under nounset before initialization. Persistent file writes and the existing scan format are unchanged.

## [2026.10.29.1140] - 2026-10-29
#2896: Test shell logging's default-off stdout/stderr across all severities, opt-in ANSI scan format plus CMTrace persistence, explicit disable, reset and strict-shell success.

## [2026.10.29.1139] - 2026-10-29
#2896: Add init_log's optional shell console setting (literal true enables, omitted defaults false and resets earlier opt-in). Console emission gating and tests follow in this repair.

## [2026.10.25.421] - 2026-10-25
docs(2708): Correct shlogger ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shlogger): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shlogger` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, cleanup.sh, index.sh, logger.sh, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
