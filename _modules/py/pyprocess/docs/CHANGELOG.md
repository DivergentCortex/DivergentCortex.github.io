# Pyprocess Changelog

Changes to the `pyprocess` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.22.2241] - docs(pyprocess): scope the managed log target wording to log_target.py
docs(pyprocess): scope the managed log target wording to log_target.py

Documentation follow-up for task 2792 (py/pyprocess spawn_detached): py/pyprocess/docs/ARCHITECTURE.md now states that the managed modules share the pyprocess pylogger target through LOG_TARGET in log_target.py, instead of claiming the target is declared once there; detached.py and procname.py keep their own declare_target calls. Verification: pytest py/pyprocess/tests with pythonpath=py passed 158 tests and 25 subtests. No source code changed; no native manifest exists for pyprocess or the modules tree, so this changelog slot is the release identifier.

## [2026.12.22.2239] - docs(pyprocess): reconcile process family docs and repository rosters with current source
docs(pyprocess): reconcile process family docs and repository rosters with current source

Documentation reconciliation for task 2792 (py/pyprocess spawn_detached) across the pyprocess family and the source-backed rosters:
- py/pyprocess/docs/ARCHITECTURE.md now covers command execution, inherited and detached launches, streamed managed processes, process naming, process identity, stdio attribution, inventory readers and module boundaries; verified against detached.py, inherited.py, process.py, managed.py, managed_io.py, managed_group.py, managed_types.py, procname.py, process_identity.py, stdio_peer.py, inventory.py, session_bus.py, result_text.py and log_target.py.
- py/pyprocess/docs/README.md adds inspect_process_link, the ProcessInspectionError/ProcessNotRunning hierarchy, pre-launch validation, Debug-level inventory logging, UTF-8 replacement in read_process_environ, the empty/string/bytes argv rejection rule and the current tsprocess and jsprocess parity surface; removed the stale TypeScript mirror placement and stale "unchanged" wording.
- py/pyprocess/docs/INDEX.md and docs/managed-process.md add missing entries for log_target.py, test_inherited.py, test_managed_logging.py, CONTRACT.md and OWNERSHIP.md, correct the wait deadline ValueError rule and remove the unverified claim that TypeScript spawnManaged follows the Python managed contract.
- py/INDEX.md updates the pyprocess roster to its exported surface, records pynetspeed as a live family without docs, and corrects the pydb status; docs/INDEX.md, docs/README.md and docs/ARCHITECTURE.md bring the Python, TypeScript, JavaScript, Shell and PowerShell family rosters and the process family description in line with the code; docs/architecture/process-contract.md adds the managed-process and process-evidence contract lines; js/INDEX.md, sh/INDEX.md, ts/INDEX.md and ps/INDEX.md add the missing jserrors, sherrors, tserrors and pserrors entries.
No source code changed; no native manifest exists for pyprocess or the modules tree, so this changelog slot is the release identifier.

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

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.11.09.1877] - docs: reconcile Python family references with implementation
docs: reconcile Python family references with implementation

pyconfig ARCHITECTURE now states get_runtime_context returns a fresh mutable dictionary; its README limits JS parity to jsconfig's four exports and states shconfig's SH-prefixed precedence. pydates README and ARCHITECTURE distinguish the persisted local readable string from the timezone-aware in-memory intermediate and document source_type accurately for successful inputs. pylogger README and ARCHITECTURE now describe init_log's loose .archives/YYYYMMDD rotation instead of the daily ZIP that only cleanup_logs uses, fix the size-rotation path, replace the log-and-rethrow example with an owning boundary, and scope parity claims; INDEX maps cleanup.py and archive.py to their real outputs. pyprocess README documents the wait_for admission deadline and marks shprocess contract-only.

## [2026.11.08.1872] - fix(pyprocess): remove inet_peer support built only for the rejected Synapse `peer` identity action (task 3309, operator #66063/#66069/#66070)
fix(pyprocess): remove inet_peer support built only for the rejected Synapse `peer` identity action (task 3309, operator #66063/#66069/#66070)

Archived py/pyprocess/inet_peer.py and py/pyprocess/tests/test_inet_peer.py, and removed the InetPeer, InetPeerRefused and inspect_inet_peer exports from py/pyprocess/__init__.py (both the import line and the __all__ entries). This code's only consumer was myelindrite's rejected `peer` Synapse control action (changelog 2026.11.08.1867/1868), which is being removed in the same task. A fleet-wide content search for inspect_inet_peer, InetPeer and InetPeerRefused across ~/projects confirmed no other importer exists anywhere outside the two archived files and their own changelog history. The 2026.11.08.1867/1868 entries stay as history; this is the new removal entry. No rebuild or restart performed.

## [2026.11.08.1868] - test(pyprocess): inspect_inet_peer refusal branches (task 3309 peer check)
test(pyprocess): inspect_inet_peer refusal branches (task 3309 peer check)

`py/pyprocess/tests/test_inet_peer.py` adds a real inherited-descriptor case (a client that forks after connecting refuses `peer_socket_ambiguous`) and the socket_not_loopback, peer_socket_not_found, peer_owner_mismatch, peer_process_not_found, peer_namespace_mismatch and unreadable-tcp-table (inspection_unavailable) branches. Full suite from the modules root: 158 passed, 14 subtests passed.

## [2026.11.08.1867] - feat(pyprocess): inspect_inet_peer attributes a loopback TCP connection to the process holding its far end
feat(pyprocess): inspect_inet_peer attributes a loopback TCP connection to the process holding its far end

New `py/pyprocess/inet_peer.py`, exported as `inspect_inet_peer`, `InetPeer`, `InetPeerRefused`. Given an owner pid and the inode of a socket it holds, it requires the inode in the owner's own fd table, an ESTABLISHED entry in the owner's netns `/proc/<owner>/net/tcp` or `tcp6`, loopback on both ends (127/8, ::1, IPv4-mapped loopback), a single reverse entry owned by this uid, and exactly one same-uid process in the same network and pid namespace holding the reverse inode; it rereads all of it before returning and refuses with a fixed `reason` (service_socket_not_owned, socket_not_tcp, socket_not_established, socket_not_loopback, peer_socket_not_found, peer_owner_mismatch, peer_process_not_found, peer_socket_ambiguous, peer_namespace_mismatch, peer_is_service, peer_changed, invalid_socket_inode, inspection_unavailable). Logs to the `pyprocess` target, reasons only. Consumer: the Synapse authority `peer` action (myelindrite 2026.11.08.7035). Test: `py/pyprocess/tests/test_inet_peer.py` with real IPv4 and IPv6 loopback child clients; 39 passed with the stdio_peer and process_identity suites.

## [2026.11.01.1536] - 2026-11-01
Task #2928 documentation finalization. py/pyprocess/docs/ARCHITECTURE.md now describes the spawn_managed lifecycle (managed.py, managed_io.py, managed_group.py): direct no-shell launch, pid on return, per-pipe reader threads with one shared byte cap, POSIX session-group or Windows direct-child cleanup scope, TERM then grace then KILL with one-second reap and drain bounds, first-failure reason retained, group absence only on native evidence, shared pyprocess log target with no argv/env/input/output text, spawn_detached unchanged. Verified against py/pyprocess/managed.py, __init__.py exports and docs/managed-process.md; README, INDEX and managed-process.md already carried the contract. No native manifest exists for pyprocess or the modules tree; this changelog slot is the release identifier. TypeScript mirror remains task 2761.

## [2026.11.01.1492] - 2026-11-01
Task #3053 documentation finalization (operator #58009). py/pyprocess/docs/ARCHITECTURE.md and ts/tsprocess/docs/ARCHITECTURE.md now describe session_bus_environment() and sessionBusEnvironment(): one-entry {DBUS_SESSION_BUS_ADDRESS: address}, non-blank existing value wins, else unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus, env read through pyconfig.get_env / tsconfig getEnv, no environment write, identity modules do not call it, TypeScript throws when a uid is needed and process.getuid is absent. Closes the Muninn ARCHITECTURE doc-sync note. Verified against py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts. This slot is the tsprocess release identifier; pyprocess has no native manifest.

## [2026.11.01.1491] - 2026-11-01
Documentation for task 3054 review notes. py/pyprocess/docs/README.md: states the known difference from the stopgaps (run_command raises one fixed ProcessError("Command could not be started.") for every launch OSError, cause suppressed, instead of distinct cwd, binary and permission messages; callers pre-check with os.path.isdir and require_binary) and corrects the TypeScript status: tsprocess does not mirror duration_ms, succeeded, require_binary, cap_text or to_capped_dict, deferred until a TS consumer is named. This supersedes the 2026.11.01.1463 line "no TS stopgap exists" as the reason. Verified against py/pyprocess/process.py (except OSError ... from None) and ts/tsprocess/src/index.ts exports. No manifest changes.

## [2026.11.01.1490] - 2026-11-01
Documentation reconciliation for task 3054 (pyprocess stopgap coverage). py/pyprocess/docs/README.md: run_command Return Value now states the full CommandResult shape (duration_ms default 0, succeeded property) instead of the stale three-field line, resolving the Huginn README drift note. Verified against py/pyprocess/process.py and result_text.py. No manifest changes: the modules tree carries no repo version; the changelog slot is the release identifier.

## [2026.11.01.1472] - 2026-11-01
Task #3057 rework (Muninn REWORK, operator 30720): the new cross-language test harnesses no longer count up directories to find the shared fixtures. py/pylogger/tests/test_redaction_parity.py, py/pydates/tests/test_job_clock_parity.py and py/pyprocess/tests/test_session_bus.py (same class, fixed in the same build) used Path(__file__).resolve().parents[3]; sh/shlogger/tests/test_redaction.sh used ../../../ and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 chained Split-Path -Parent. All five now take the modules root from MODULES_ROOT when set, else the directory the suite is run from (the documented way to run the suites), read through pyconfig.get_env plus pypaths.resolve_path in Python, ${MODULES_ROOT:-$PWD} in shell and $env:MODULES_ROOT or Get-Location in PowerShell; sh and ps fail with a clear message when the shared cases file is not found. TypeScript tests keep reading their sibling fixture via import.meta.url. Verified from the modules root: the three pytest files 41 passed, ruff clean, test_redaction.sh 25 PASS, Redaction.Tests.ps1 23 PASS. Not changed (other seat, pre-existing): py/pyprocess/tests/test_stdio_peer.py:20 still uses parents[2].

## [2026.11.01.1468] - 2026-11-01
Documentation reconciliation for task 2854 (pyprocess.set_process_name). py/pyprocess/docs/README.md: corrected the dependency rationale (the comm is written through /proc/self/comm to avoid ctypes; prctl(PR_SET_NAME) and /proc/self/comm both act on the calling thread, so the function must be called from the main thread) and the Failures bullet (a failing title setter raises ProcessError and restores the previous comm best effort). Verified against py/pyprocess/procname.py. No manifest changes: the modules tree carries no repo version; the changelog slot is the release identifier.

## [2026.11.01.1464] - 2026-11-01
Task #3055 (operator #57952): pylogger built-in secret redaction. New py/pylogger/redaction.py holds the Memexon core/observability.py redact() patterns and replacement text unchanged (GitHub classic and fine-grained tokens, AWS access key id, Slack tokens, PEM private key header and body, bearer headers, URL user:secret and single-field token userinfo; replacement [REDACTED]); logger._record_message now redacts every rendered record before newline escaping, so log(), the console echo and bridged stdlib records are scrubbed with no caller opt-in or wrapper, and size-ceiling truncation sees only redacted text. pylogger exports redact and REDACTED for text returned to callers. New tests/test_redaction.py (24 tests): each pattern with exact output, below-minimum and short-username negatives, idempotence, long-run speed, and file, console and stdlib-record integration; pylogger suite 88 passed, ruff clean. README, docs/INDEX.md and docs/architecture/logger-doctrine.md document it. Also covers pyprocess docs/INDEX.md result_text/test_process_results lines from #3054. Mirrors in tslogger, shlogger and the PowerShell Witness are a recorded follow-up task, not in this build.

## [2026.11.01.1463] - 2026-11-01
Task #3054 (operator #57952): pyprocess now covers the behavior of the Memexon core/process.py and caledon procrun.py stopgaps. Mapping recorded on the task: run_process is run_command already; the missing pieces are built. New: CommandResult.duration_ms (additive trailing field measured by run_command) and CommandResult.succeeded; require_binary(name, install_hint) in process.py; strict UTF-8 stdin (a lone surrogate now raises ProcessError before launch instead of a bare UnicodeEncodeError, text never in the message); new result_text.py with cap_text(text, limit) and to_capped_dict(result, limit, command) preserving the stopgap truncation marker and key set. New tests/test_process_results.py (11 tests); pyprocess suite 141 passed, ruff clean, pysecrets CommandResult user test unchanged. README documents the migration (env explicit via pyconfig.get_raw_environment, timeout_seconds, stdin, 1 MiB default output cap). Root .gitignore now un-ignores test_session_bus.py and test_process_results.py. No tsprocess change: no TS stopgap exists.

## [2026.11.01.1461] - 2026-11-01
Task #3053 (operator #58009): D-Bus session-environment discovery in the existing process families, pyprocess first. pyprocess.session_bus_environment() and tsprocess sessionBusEnvironment() return {DBUS_SESSION_BUS_ADDRESS: address} for a child environment: a non-blank existing DBUS_SESSION_BUS_ADDRESS wins, otherwise unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus. Env reads go through pyconfig.get_env and tsconfig getEnv (trimmed, blank counts as unset); nothing writes the process environment; identity modules untouched. New py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts with exports SESSION_BUS_VARIABLE and the function, additive in both index files (no package-scope or format change). Shared cases in ts/tsprocess/tests/session_bus_cases.json (7: env set, XDG set, both unset uid fallback, uid follows uid, blank values, trim, non-unix passthrough) run by py/pyprocess/tests/test_session_bus.py and ts/tsprocess/tests/sessionbus.test.mjs. READMEs and INDEX files updated; tsprocess dist rebuilt by npm test.

## [2026.11.01.1460] - 2026-11-01
Task #2928 rework (Huginn and Muninn Pass 1 ledgers). Every log call in managed.py, managed_io.py and managed_group.py now passes target="pyprocess" through one shared constant, LOG_TARGET, declared once in the new py/pyprocess/log_target.py (declare_target at import), so the managed lifecycle groups with the rest of the pyprocess family and a host that opens only the pyprocess target no longer risks the "No logger initialized for target 'default'" RuntimeError on the first spawn_managed log. Every lifecycle line carries the child pid (launched, completed, cancel, reap, drain, cleanup, signal, pipe failures); argv, env, cwd, stdin and output stay out of logs. New tests/test_managed_logging.py runs a real child that opens only the pyprocess target and asserts launch, completion, cancel and failure lines with pid and absence of argv/env/stdin canaries and of any cmlog_ fallback file, plus that the three modules share LOG_TARGET. The mocked-Popen fixture in test_managed_failures.py now sets a pid. docs/managed-process.md states the target and pid contract. spawn_detached and set_process_name keep their own declarations unchanged (reviewed surface). Verified through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 121 passed, 14 subtests passed; the one failure, test_process_identity (reads os.environ["PYTHONPATH"], which the runner cannot set), is unrelated.

## [2026.11.01.1457] - 2026-11-01
Task #2928: pyprocess spawn_managed streamed lifecycle is now the public Python API. The candidate source (managed.py, managed_io.py, managed_group.py, managed_types.py) and tests (test_managed.py, test_managed_failures.py) are exported from the package root (ManagedProcess, ManagedProcessOptions, ManagedResult, spawn_managed); the spawn_detached surface is untouched. README gains a spawn_managed section, docs/INDEX.md lists the managed files and tests, and docs/managed-process.md drops its candidate/unadmitted wording. Execution evidence through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 119 passed, 14 subtests passed; the one failure (test_process_identity, reads os.environ["PYTHONPATH"], which the runner cannot set) is unrelated. mypy and ruff are not installed in the Axon runner, so only Axon's inline lint ran (clean after the export edit).

## [2026.11.01.1456] - 2026-11-01
py/pyprocess rework for #2792 and #2854 (muninn/huginn Pass 1 ledgers). #2792: spawn_detached now logs through the declared "pyprocess" pylogger target: intent (argc, envCount), success with the pid, and fixed error lines for a rejected argv and a failed launch; argv and env values are never logged; README ownership statement updated; new test proves the log lines and the absence of argv/env canaries. #2854: set_process_name handles a failing title setter locally: fixed pylogger diagnostic, previous comm restored best effort, ProcessError("Process title could not be set.") raised with no chained cause; the 255-character test now asserts the whole title and returned value; two new tests cover the failure path and its log. Verified through axon_run_script pytest on py/pyprocess/tests with pythonpath=py: 119 passed, 14 subtests passed; the single failure, test_process_identity::test_os_parent_ignores_claimed_pid_and_environment, reads os.environ["PYTHONPATH"] and fails only because the runner could not set PYTHONPATH (Axon refuses scripts that write it); it is unrelated to these changes.

## [2026.10.30.1318] - 2026-10-30
Task #2979 R2: pyprocess exposes its canonical technical contract through CONTRACT.md.

## [2026.10.30.1317] - 2026-10-30
Task #2979 R2: repair pyprocess contract binding to process-contract.md.

## [2026.10.29.1275] - 2026-10-29
Task 2928: document the added fault/descendant acceptance tests and the malformed-stdin close boundary in the separate managed-process reference.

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

## [2026.10.29.1267] - 2026-10-29
Task 2928: document the separate managed-process candidate contract, lifecycle ownership, explicit cleanup limits and unverified activation state without editing task2792 reviewed docs.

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

## [2026.10.28.1131] - 2026-10-28
Document the additive process-evidence API, native start-time precision, trusted-account ancestry boundary and absence-versus-inaccessible failure semantics. Sort the export list while preserving existing exports. Focused process tests and existing execution/stdin tests pass; Synapse identity policy remains outside this module.

## [2026.10.28.1130] - 2026-10-28
Add Linux process-instance evidence APIs to canonical pyprocess without changing existing identity consumers: kernel PID/start ticks, boot/PID namespace, parent and owners; rechecked snapshots, account-bounded ancestry and distinct inaccessible/exited failures. Add real-child and refusal tests; initial nine cases passed. This capability supplies OS evidence only, not Synapse identity decisions.

## [2026.10.27.1126] - 2026-10-27
feat(pyprocess, #2854): add set_process_name(name) -> ProcessName(comm, title) in py/pyprocess/procname.py, exported with ProcessName, so a service is not an anonymous 'python3 run.py' in the process table (Visage #2833). The title (ps aux, /proc/self/cmdline) is the full name via setproctitle; the kernel comm (ps -e, top) is the first 15 bytes, written to /proc/self/comm, which renames the process whichever thread calls (prctl PR_SET_NAME renames only the calling thread, so it was not used; a ctypes argv rewrite was rejected as unsafe). Names must be printable ASCII, 1 to 255 chars, no edge spaces, else ValueError. Not Linux, setproctitle missing, or comm unwritable raises ProcessError with a fixed message and no cause, and every check runs before the first change. Diagnostics use pylogger through the declared 'pyprocess' target (dropped until the host opens it with init_log(path, target_name='pyprocess')); the rejected name never enters a log line. Adds tests/test_procname.py (21 cases in real child processes: comm and title change, 15-byte truncation with full title, two Visage names distinct by title, 11 invalid names, 255-char name, non-Linux, missing setproctitle, unwritable comm, frozen result, log contents, silent when unopened). Verified: pyprocess 60 passed, with pysecrets and pylogger suites 183 passed. README, DOCTRINE, docs/INDEX.md and py/INDEX.md updated. New runtime dependency for this function only: setproctitle.

## [2026.10.27.1125] - 2026-10-27
feat(pyprocess, #2792): add spawn_detached(argv, *, env, cwd=None) -> int in py/pyprocess/detached.py, exported in __all__, for a worker that outlives its caller (mcp-connection-manager #2776). It starts argv with shell=False, start_new_session=True, close_fds=True, stdin/stdout/stderr all DEVNULL and the explicit env only; it never waits or reaps and returns the pid. A launch failure raises ProcessError("Detached command could not be started.") with no argv and no chained cause; empty or string argv raises TypeError before launch. No timeout parameter, the worker enforces its own deadline. Adds tests/test_detached.py (10 cases: pid returned without waiting, child alive and session leader after the parent exits, stdio is /dev/null with no extra descriptors, env replaces the parent's, cwd applied, failure message and argv canary, exact Popen options, string and empty argv rejected). Full pyprocess suite: 39 passed, 14 subtests passed. README, DOCTRINE, docs/INDEX.md and py/INDEX.md updated.

## [2026.10.26.978] - 2026-10-26
#2741 R4 + #2771: (1) synapse/src/agent_launch/identity.py now uses the canonical modules: pyconfig get_env for SYNAPSE_CODEX_IDENTITY_SCRIPT, pylogger log for every diagnostic, the project paths module plus pypaths join_path for the script path (no parents[3]), and pyprocess run_command(stdin=...) for the identity CLI call, so the local bounded_process.run_with_stdin is no longer used here. Tests: synapse/tests/test_stage_seat_identity.py gains a scratch CMLOG_PATH fixture and three cases, including a real pwsh child that reads the JSON request on stdin (7 passed). (2) #2771, advisor reachability: new staged view v_advisor_reachability (synapse/src/data/schema_advisor_reachability.py, exported from db.py, provisioned on test schemas by conftest.py) owns online_fresh, routing_suppressed and advisor_reachable. routes_advisor._resolve_advisor now reads the view for all three branches (explicit agent keeps its 404 vs 409 split), the dead _first_routable_advisor is removed, and /api/advisor/agents plus the /api/agents roster transport advisor_reachable under the view's column name. Frontend types AgentRecord and AdvisorAgent carry advisor_reachable. Live view is not yet created; it needs an approved cortex-pg plan before the dashboard reloads. Frontend reads follow in this change.

## [2026.10.26.977] - 2026-10-26
feat(pyprocess, #2741 R4): run_command accepts an optional stdin (str encoded UTF-8, or bytes). It is written through the existing non-blocking selector loop under the same deadline and then closed; a child that exits without reading is not an error; other types raise TypeError before launch; the content never reaches a log line or an error message. Without stdin, standard input is still closed at launch, so existing callers and defaults are unchanged. Option name and semantics follow the tsprocess twin (#2761: stdin as str|bytes, written then closed). Adds tests/test_process_stdin.py (10 tests: str, bytes, closed after write, empty, 500 KB input, child that never reads, default unchanged, stalled reader hits the deadline and is reaped, bad types rejected before launch, no-leak canary). Full pyprocess suite: 29 passed, 14 subtests passed. README, DOCTRINE and docs/INDEX.md updated. Replaces the local run_with_stdin in myelindrite synapse/src/agent_launch/bounded_process.py once that caller migrates.

## [2026.10.25.530] - 2026-10-25
docs(1944 A): Document run_inherited's public signature, stream/lifetime ownership and preserved launch-failure contract.

## [2026.10.25.452] - 2026-10-25
fix(1944 A): Include run_inherited in the explicit public export list.

## [2026.10.25.451] - 2026-10-25
fix(1944 A): Export run_inherited from the canonical pyprocess package.

## [2026.10.25.450] - 2026-10-25
test(1944 A): Cover inherited stream defaults, explicit environment, real exit codes, launch errors and rejected shell strings.

## [2026.10.25.449] - 2026-10-25
fix(1944 A): Add canonical run_inherited for caller-controlled command lifetime, inherited terminal streams, explicit environment and unchanged OSError/nonzero-exit behavior.

## [2026.10.25.415] - 2026-10-25
docs(2708): Correct pyprocess ownership consumption to the whole-repository link.

## [2026.10.25.392] - 2026-10-25
test(1944): Combine timeout regression contexts while preserving patched child tracking and the expected deadline failure.

## [2026.10.25.377] - 2026-10-25
refactor(1944): Format the process package's explicit re-exports to match the linter.

## [2026.10.25.350] - 2026-10-25
refactor(1944): Type the readiness probe and preserve its successful result type through wait_for.

## [2026.10.25.349] - 2026-10-25
refactor(1944): Type every run_command parameter and its CommandResult return without changing execution behavior.

## [2026.10.25.348] - 2026-10-25
refactor(1944): Add explicit process-runner sequence, environment and probe typing dependencies.

## [2026.09.26.026] - 2026-09-26
### docs(pyprocess): Update canonical documentation suite with two-step pypaths loading

What changed:
- Updated docs/README.md with the two-step pypaths loading contract, exact parameter signatures, process group lifecycle guarantees, and cross-language parity rules.
- Linked root README.md to docs/README.md.

Why:
- Fulfill Operator Directives 21996, 21998, 22001, and 22004 for canonical Python module standardization.


## [2026.09.13.025] - 2026-09-13
### docs(recovery): Index canonical process implementation and verification

What changed:
- Index canonical process implementation and verification (file segment 1).

Why:
- Provide the sanctioned recovery worker and its reviewable deployment contract.


## [2026.09.13.024] - 2026-09-13
### docs(recovery): Describe process lifecycle ownership and service boundary

What changed:
- Describe process lifecycle ownership and service boundary (file segment 1).

Why:
- Provide the sanctioned recovery worker and its reviewable deployment contract.


## [2026.09.13.023] - 2026-09-13
### docs(recovery): Document canonical process API and cleanup boundaries

What changed:
- Document canonical process API and cleanup boundaries (file segment 1).

Why:
- Provide the sanctioned recovery worker and its reviewable deployment contract.


## [2026.09.13.022] - 2026-09-13
### docs(readiness): Specify probe-owned I/O deadline semantics

What changed:
- Clarified that wait_for prevents new attempts at deadline while a bounded in-flight probe may finish.

Why:
- Document the independently reviewed behavior precisely without promising preemption of caller-owned I/O.


## [2026.09.13.021] - 2026-09-13
### test(readiness): Exercise readiness completion deadlines and invalid bounds

What changed:
- Added real deadline, result, exception and invalid-bound regressions for wait_for.

Why:
- Readiness must remain bounded and must not hide probe errors or call probes with invalid policy.


## [2026.09.13.020] - 2026-09-13
### feat(exports): Export canonical readiness helper

What changed:
- Added wait_for to the public process API.

Why:
- Recovery clients should not implement their own deadline polling loops.


## [2026.09.13.019] - 2026-09-13
### feat(readiness): Provide canonical bounded readiness polling

What changed:
- Added wait_for for non-consequential bounded probes, finite deadlines and intervals, without retrying commands.

Why:
- PostgreSQL process startup completion is not proof that archive recovery accepts validation connections.


## [2026.09.13.018] - 2026-09-13
### test(execution): Prove invalid limits fail before creating a process

What changed:
- Added NaN, infinity, boolean, zero, negative and fractional resource-bound rejection cases.

Why:
- Independent review reproduced output limits being defeated by non-finite values.


## [2026.09.13.017] - 2026-09-13
### test(execution): Follow implementation module in process tests

What changed:
- Updated the real-process test import after moving implementation out of __init__.py.

Why:
- The Popen observation seam must target the implementation, not the export facade.


## [2026.09.13.016] - 2026-09-13
### refactor(exports): Keep process package initialization limited to exports

What changed:
- Re-exported the public process API from process.py.

Why:
- Separate package initialization from process execution behavior.


## [2026.09.13.015] - 2026-09-13
### fix(execution): Reject non-finite process limits before launch

What changed:
- Moved implementation section 85 into process.py and tightened timeout/output type admission from independent review.

Why:
- NaN and infinity must not disable bounded command execution; package initialization must remain thin.


## [2026.09.13.014] - 2026-09-13
### fix(execution): Reject non-finite process limits before launch

What changed:
- Moved implementation section 57 into process.py and tightened timeout/output type admission from independent review.

Why:
- NaN and infinity must not disable bounded command execution; package initialization must remain thin.


## [2026.09.13.013] - 2026-09-13
### fix(execution): Reject non-finite process limits before launch

What changed:
- Moved implementation section 29 into process.py and tightened timeout/output type admission from independent review.

Why:
- NaN and infinity must not disable bounded command execution; package initialization must remain thin.


## [2026.09.13.012] - 2026-09-13
### fix(execution): Reject non-finite process limits before launch

What changed:
- Moved implementation section 1 into process.py and tightened timeout/output type admission from independent review.

Why:
- NaN and infinity must not disable bounded command execution; package initialization must remain thin.


## [2026.09.13.011] - 2026-09-13
### test(execution): Add real child process regression coverage

What changed:
- Successfully wrote test section beginning at line 57, covering capture, isolation, deadlines and bounded output.

Why:
- Verify the actual canonical runner rather than only mocking subprocess results.


## [2026.09.13.010] - 2026-09-13
### test(execution): Add real child process regression coverage

What changed:
- Successfully wrote test section beginning at line 29, covering capture, isolation, deadlines and bounded output.

Why:
- Verify the actual canonical runner rather than only mocking subprocess results.


## [2026.09.13.009] - 2026-09-13
### test(execution): Add real child process regression coverage

What changed:
- Successfully wrote test section beginning at line 1, covering capture, isolation, deadlines and bounded output.

Why:
- Verify the actual canonical runner rather than only mocking subprocess results.


## [2026.09.13.008] - 2026-09-13
### docs(verification): Correct unsuccessful initial test writes

What changed:
- The preceding two test entries described attempted writes that failed because the tests directory did not exist; no tests had landed at that point.
- Created the tests directory before retrying verified writes.

Why:
- Keep the audit record accurate about attempted versus successful file changes.


## [2026.09.13.007] - 2026-09-13
### test(execution): Exercise real process boundaries

What changed:
- Added test section starting at line 29 for literal argv, environment isolation, exits, deadlines and output limits.

Why:
- Verify actual child-process behavior before recovery workers depend on the canonical module.


## [2026.09.13.006] - 2026-09-13
### test(execution): Exercise real process boundaries

What changed:
- Added test section starting at line 1 for literal argv, environment isolation, exits, deadlines and output limits.

Why:
- Verify actual child-process behavior before recovery workers depend on the canonical module.


## [2026.09.13.005] - 2026-09-13
### feat(execution): Implement bounded canonical process execution

What changed:
- Added canonical process implementation lines 85 through 90 with explicit environment, output bounds and process-group timeout cleanup.

Why:
- Cortex-pg requires sanctioned process execution without a project-local subprocess runner.


## [2026.09.13.004] - 2026-09-13
### feat(execution): Implement bounded canonical process execution

What changed:
- Added canonical process implementation lines 57 through 84 with explicit environment, output bounds and process-group timeout cleanup.

Why:
- Cortex-pg requires sanctioned process execution without a project-local subprocess runner.


## [2026.09.13.003] - 2026-09-13
### feat(execution): Implement bounded canonical process execution

What changed:
- Added canonical process implementation lines 29 through 56 with explicit environment, output bounds and process-group timeout cleanup.

Why:
- Cortex-pg requires sanctioned process execution without a project-local subprocess runner.


## [2026.09.13.002] - 2026-09-13
### feat(execution): Implement bounded canonical process execution

What changed:
- Added canonical process implementation lines 1 through 28 with explicit environment, output bounds and process-group timeout cleanup.

Why:
- Cortex-pg requires sanctioned process execution without a project-local subprocess runner.


## [2026.09.05.001] - 2026-09-05

### chore(pyprocess): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pyprocess` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
