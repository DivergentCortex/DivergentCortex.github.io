# Tsprocess Changelog

Changes to the `tsprocess` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.16.2063] - ts/tsprocess package-lock.json root versions set to 2026.11.16-2059
ts/tsprocess package-lock.json root versions set to 2026.11.16-2059
Completes the tsprocess lockfile half of the version finalization for modules task 3472: the root version and packages "" version in package-lock.json match package.json version 2026.11.16-2059 (canonical slot 2026.11.16.2059).

## [2026.11.16.2062] - ts/tsprocess package.json set to the finalized slot 2026.11.16.2059
ts/tsprocess package.json set to the finalized slot 2026.11.16.2059
Version finalization for modules task 3472 after both raven PASS verdicts: package.json version 2026.11.16-2059 (npm form). This entry acknowledges that manifest edit; the version is the slot 2026.11.16.2059 recorded for the tsprocess ARCHITECTURE change.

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

## [2026.11.16.2020] - tsprocess parent-chain test tolerates an unprovable ancestry
tsprocess parent-chain test tolerates an unprovable ancestry

The inspectParentChain tests assert the refusal when a launcher above the test runner has namespace links this account cannot read, and the ancestry assertions otherwise. Modules task 3472 item (e).

## [2026.11.16.2019] - tsprocess inspectParentChain
tsprocess inspectParentChain

New ts/tsprocess/src/parent-chain.ts exports inspectParentChain({maxDepth}), the port of pyprocess inspect_parent_chain: the real ancestors of this process within its own OS account, nearest first, refusing with ProcessInspectionError on a bound exceeded, a cycle, a parent that moved during the read, unreadable owner evidence or a boot or pid namespace boundary. tests/parent-chain.test.mjs reads the real procfs ancestry. Modules task 3472 item (e).

## [2026.11.16.1998] - tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports
tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports

Adds ts/tsidentity/src/binding.ts, the counterpart of py/pyidentity/binding.py _bind_managed_host, _store and _lock_host: it takes the host binding lock, locks the exact reservation generation, records the verified host under the generation digest with origin managed, accepts a repeat bind of the same host, and refuses generation_already_bound or parent_generation_mismatch otherwise. adoption.ts now imports the tmux inventory readers and the managed bind it uses. Part of modules task 3472 item (a).

## [2026.11.16.1996] - tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed
tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed

Adds ts/tsidentity/src/generation.ts with lockGeneration, canonicalProjectPath and ActivationRefused (counterparts of py/pyidentity/generation.py lock_generation, canonical_project_path, ActivationRefused), and exports numericRow and compareDigest from resolver.ts so the managed host binding reuses them. The tsprocess inventory timeout test now uses a shell busy loop, since a stand-in with only its own directory on PATH has no sleep. Part of modules task 3472 item (a).

## [2026.11.16.1994] - tsprocess inventory.ts rewritten without literal line separators
tsprocess inventory.ts rewritten without literal line separators

The first write of ts/tsprocess/src/inventory.ts carried U+2028 and U+2029 literally in a regular expression, which a JavaScript source file reads as line ends, so tsc refused it. The file was archived and rewritten with the line boundaries built from code points. Same exports and behavior as the entry for slot 2026.11.16.1993.

## [2026.11.16.1993] - tsprocess: tmux pane inventory and process tree readers (listTmuxPanes, processTreeSnapshot)
tsprocess: tmux pane inventory and process tree readers (listTmuxPanes, processTreeSnapshot)

Adds ts/tsprocess/src/inventory.ts, a port of py/pyprocess/inventory.py: listTmuxPanes reads `tmux list-panes -a` and processTreeSnapshot reads `ps -eo pid=,ppid=,comm=` through execFileWithInput with the caller's explicit environment and deadline. An unavailable inventory is reported as such (unavailable, malformed, or a null tree) and is never returned as an empty one; a launch failure, deadline or output overflow throws ProcessError or ProcessTimeout, which are now exported. Needed by tsidentity managed tmux seat adoption (modules task 3472, cortex-axon 3346 gap item a). Test: tests/inventory.test.mjs drives the real runner against stand-in tmux and ps executables.

## [2026.11.15.1981] - tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL
tsconfig and tsprocess tests: log-asserting suites open their target at debug instead of relying on CMLOG_LEVEL

ts/tsconfig/tests/fileset.test.mjs and ts/tsprocess/tests/{diagnostics,input,process}.test.mjs assert Debug or Verbose records, which the default Info file gate does not write, so five tests failed unless CMLOG_LEVEL=debug was exported. Each file now opens its default target with initLog(path, false, "default", { level: "debug" }), the documented per-target override. The default gate, tslogger and the tsconfig and tsprocess sources are unchanged. With CMLOG_LEVEL unset, ts/tsconfig npm test passes 29 of 29 and ts/tsprocess npm test passes 74 of 74. The test run also rebuilt ts/tsprocess/dist/sessionbus.js, whose committed comment line differs from the source; the committed comment was restored by hand, so that file is unchanged.

## [2026.11.15.1980] - tsprocess: dist/sessionbus.js restored to its committed bytes after a test-run rebuild
tsprocess: dist/sessionbus.js restored to its committed bytes after a test-run rebuild

Running npm test in ts/tsprocess rebuilt dist/sessionbus.js from source, which drops a task reference from one comment line. The comment line was restored by hand, so the file is byte-identical to the committed copy and nothing changed in tsprocess.

## [2026.11.10.1920] - #2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
#2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
Landed the reviewed #2902 candidate (both ravens PASS on R12) into the live ts/ tree in one step, per acceptance 4 and CM-001. tsidentity: new src errors, resolver, connection, signal, types and an index exporting the pyidentity port (autoRegister, verifyProcessBinding, getProcessSeatId, getBindingState, resetBindingState, resolveCurrentProcess, bindingIsOpen, detachCurrentProcess, closeOpenBindingForReservation, canonicalize, ConnectionBindingState, BindingRefused and the host interface types); the host supplies conn/atomicWrite and connectFn and tsidentity opens no database. Retired legacy surface (CallerIdentity, configureCaller, resolveCaller and the binding, caller, example and paths modules, their dist output and the legacy tests and parity table) archived with axon_archive_file. tslogger: declareTarget and declare_target (additive). tsprocess: inspectProcessLink, isProcessIdentity, sameProcess, ProcessLink, inspectStdioClient, InspectStdioClientOptions, StdioClient (additive). Docs: tsidentity README, ARCHITECTURE (function map and difference ledger), INDEX, TOOLS, logs README; ts/INDEX.md; logger-contract and identity-contract TypeScript Port section. Verified before landing: compile check of every live TS consumer (myelindrite daemon, visage foundation, chrome-devtools-mcp: zero new diagnostics) and an export-surface diff showing tslogger and tsprocess are purely additive; the only breaking change is the tsidentity removals, which Axon migrates in its S3 branch in the same window.

## [2026.11.08.1863] - Task #3290 release metadata custody: tsprocess package-lock.json
Task #3290 release metadata custody: tsprocess package-lock.json
Align the lockfile root and packages[""] versions to npm 2026.11.8-1862, matching release identifier 2026.11.08.1862. Dependencies unchanged; this acknowledgement does not move the release identifier.

## [2026.11.08.1862] - Task #3290 release documentation: identify the Axon consumer and activation boundary
Task #3290 release documentation: identify the Axon consumer and activation boundary
The tsprocess README now identifies python-scope-analysis.ts under cortex-axon #3256 H2 as the affected consumer and distinguishes the 68 passing module tests from consumer activation. Historical #2728 checks do not establish uptake of this change. This is task #3290's final tsprocess release identifier; manifests use its npm form.

## [2026.11.08.1861] - Task #3290 documentation finalization: tsprocess diagnostic verification
Task #3290 documentation finalization: tsprocess diagnostic verification
The tsprocess README now records the 68-test suite and the signal/nativeCode regression coverage required by R0. Documentation-seat execution against tracked dist passed 68 tests with zero failures. The compiler launch was blocked by bwrap network-namespace setup; W2 retains the builder's successful strict build and no-emit evidence. This entry allocates the tsprocess release identifier for manifest alignment; cortex-axon #3256 H2 owns consumer activation.

## [2026.11.08.1859] - Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
Tasks #3290 rework and #3298: tsprocess stdin errors logged, tslogger redaction fixture restored
ts/tsprocess execFileWithInput no longer discards every stdin error: an early-closed pipe (EPIPE) is logged at debug and stays harmless, and any other stdin failure is logged at warning with its sanitized native code, without changing the returned result; a test asserts EPIPE is not logged as a failure. dist rebuilt. ts/tslogger/tests/redaction_cases.json, the shared fixture read by the tslogger, pylogger and Witness redaction tests, was never committed and was lost in the 2026-11-08 ts/ deletion incident; it is restored byte-for-byte from the complete read-back in Palimpsest conversation dae3ad6a (cross-checked against 40721c4a) and is now tracked. tslogger 25 of 25 and pylogger redaction 45 of 45 pass.

## [2026.11.08.1854] - Task #3290: tsprocess ExecInputResult gains signal and nativeCode
Task #3290: tsprocess ExecInputResult gains signal and nativeCode
ts/tsprocess execFileWithInput now reports an optional signal (NodeJS.Signals) when a signal this call did not send ended the child, and an optional nativeCode (for example ENOENT or ERR_INVALID_ARG_VALUE) when failure is launch, from both the async launch error and the synchronous spawn throw. code stays 1 for a signalled child, our own timeout and output-limit kills still report only failure, and both fields are absent otherwise, so existing results are unchanged. The completion log line records both. Tests added for a real outside SIGTERM child, a missing binary, an invalid argv value and field absence on exit, timeout, overflow and refused input (68 of 68 pass); the missing-command expectation now includes nativeCode. dist rebuilt, tsprocess README updated. Consumer: cortex-axon #3256 H2.

## [2026.11.04.1750] - 2026-11-04
Task #2761 R2: add managed stdin EOF/error handling, incremental UTF-8 listeners, optional capture, combined finite/unlimited raw-byte accounting and bounded pipe draining. Diagnostics omit payloads and callback exception text.

## [2026.11.04.1749] - 2026-11-04
Task #2761 R2: add managed-process contracts, sanitized error classes and launch-policy snapshots for Python lifecycle parity; preserve legacy code/signal, detached and omitted-timeout shapes.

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

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1494] - 2026-11-01
chore(3053): Synchronize ts/tsprocess/package.json and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1492 using npm form 2026.11.1-1492. Dependencies and behavior unchanged; this entry records release-metadata custody only.

## [2026.11.01.1492] - 2026-11-01
Task #3053 documentation finalization (operator #58009). py/pyprocess/docs/ARCHITECTURE.md and ts/tsprocess/docs/ARCHITECTURE.md now describe session_bus_environment() and sessionBusEnvironment(): one-entry {DBUS_SESSION_BUS_ADDRESS: address}, non-blank existing value wins, else unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus, env read through pyconfig.get_env / tsconfig getEnv, no environment write, identity modules do not call it, TypeScript throws when a uid is needed and process.getuid is absent. Closes the Muninn ARCHITECTURE doc-sync note. Verified against py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts. This slot is the tsprocess release identifier; pyprocess has no native manifest.

## [2026.11.01.1475] - 2026-11-01
Task #2728 (handoff H3, Huginn F2, Muninn backlog): the dead root re-exports ts/tsconfig/index.ts, ts/tsidentity/index.ts and ts/tsprocess/index.ts are archived with axon_archive_file (archive zips .archive_2026-11-01_134917_568, _134917_835 and _134936_985). Confirmed first that nothing references them: no package.json exports or main names them (tsconfig and tsprocess use exports to dist/index.js, tsidentity main and types point at dist), no tsconfig include compiles them (rootDir src), and a search of ~/projects found no import of them; the only mention was a docs example, tsidentity docs/README.md, which imported @modules/tsidentity/index.js and @modules/tslogger/index.js and now uses the bare @modules/tsidentity and @modules/tslogger specifiers (and imports configureCaller). New tests/dist-contract.test.mjs in tsidentity and tsprocess assert the tracked dist/index.js and index.d.ts exist and load (same contract as tsconfig), so a future re-ignore of dist fails a test. tsprocess docs/ARCHITECTURE.md and tsidentity docs/README.md state that consumers load dist and that there is no root index.ts. No package-scope or module-format change.

## [2026.11.01.1465] - 2026-11-01
Task #2728 rework (Muninn REWORK of 2026-11-01). tspaths: getModuleRoot() threw ReferenceError ("__dirname is not defined") when called from the shipped ESM dist (reproduced under node, then fixed): it now derives the module directory from import.meta.url via fileURLToPath, API and signatures unchanged, dist rebuilt, and getScriptRoot() with no argument is unaffected. tests/paths.test.ts is now valid ESM (its own __filename/__dirname come from import.meta.url). package.json gains scripts.build and scripts.test and the devDependencies its lockfile already carried, so `npm ci && npm test` runs as the README says (smoke test passes). README no longer claims CommonJS output. Docs that deferred the Axon proof to #2706 (tsprocess docs/README.md, tslogger docs/ARCHITECTURE.md, tsmcp README.md) now cite the #2728 matrix (W23 Axon build and 13/13 import gate, W24 startup tests 7/7). No package-scope or module-format change.

## [2026.11.01.1462] - 2026-11-01
tsprocess tests/sessionbus.test.mjs: the no-environment-write test now asserts DBUS_SESSION_BUS_ADDRESS stays unset inside the call (was a tautology). Task #3053; behavior unchanged, tsprocess 41/41.

## [2026.11.01.1461] - 2026-11-01
Task #3053 (operator #58009): D-Bus session-environment discovery in the existing process families, pyprocess first. pyprocess.session_bus_environment() and tsprocess sessionBusEnvironment() return {DBUS_SESSION_BUS_ADDRESS: address} for a child environment: a non-blank existing DBUS_SESSION_BUS_ADDRESS wins, otherwise unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus. Env reads go through pyconfig.get_env and tsconfig getEnv (trimmed, blank counts as unset); nothing writes the process environment; identity modules untouched. New py/pyprocess/session_bus.py and ts/tsprocess/src/sessionbus.ts with exports SESSION_BUS_VARIABLE and the function, additive in both index files (no package-scope or format change). Shared cases in ts/tsprocess/tests/session_bus_cases.json (7: env set, XDG set, both unset uid fallback, uid follows uid, blank values, trim, non-unix passthrough) run by py/pyprocess/tests/test_session_bus.py and ts/tsprocess/tests/sessionbus.test.mjs. READMEs and INDEX files updated; tsprocess dist rebuilt by npm test.

## [2026.11.01.1452] - 2026-11-01
tsprocess input.ts: replace the logical-assignment operator with an explicit conditional for launch failures; behavior unchanged, tests unchanged.

## [2026.11.01.1451] - 2026-11-01
tsprocess README documents execFileWithInput and inspectProcess; identity-contract.md records TypeScript configureCaller and the service PID/start-tick check shared with Python.

## [2026.11.01.1448] - 2026-11-01
tsprocess: add execFileWithInput (bounded direct exec with stdin, explicit never-inherited env, cwd, combined output cap with explicit output-limit failure, timeout, process-group kill, no stdin/argv/env/output logging) and inspectProcess/ProcessInspectionError/ProcessNotRunning (procfs process-instance evidence, port of pyprocess); move shared termination into terminate.ts so execFileNoThrow and execFileWithInput share one kill path; add input and identity tests. tsidentity: restructure to src/ (binding.ts, caller.ts, index.ts, paths.ts, example.ts) so ../../tsprocess/dist resolves from both src and dist; resolveBinding ports pyidentity/binding.py (tsprocess transport, identity env scrub, 64 KiB bound, service PID/start-tick check against the calling process, process recheck, fixed reason codes); resolveCaller/configureCaller port caller.py; root index.ts re-exports dist.

## [2026.11.01.1446] - 2026-11-01
tsprocess: export canonical stdin execution API through the family entrypoint.

## [2026.11.01.1445] - 2026-11-01
tsprocess: add canonical bounded stdin, cwd, and environment execution API for recorded-binding authority consumers.

## [2026.10.30.1342] - 2026-10-30
Task #2979 R2: tsprocess names its shared technical contract CONTRACT.md.

## [2026.10.30.1341] - 2026-10-30
Task #2979 R2: restore tsprocess contract link after the master rename.

## [2026.10.25.618] - 2026-10-25
docs(2712 rework): Record the thirteen-test execution and diagnostics coverage without changing compiled-consumer or activation claims.

## [2026.10.25.617] - 2026-10-25
test(2712 rework): Reproduce launch/argument diagnostics, timeout/overflow signal outcomes, failed group-kill fallback and cleanup discovery/stat/deletion failures with safe-message assertions.

## [2026.10.25.613] - 2026-10-25
fix(2712 rework): Preserve sanitized async/sync launch categories and native codes; distinguish timeout/overflow and inspect termination/fallback outcomes without changing the result shape.

## [2026.10.25.582] - 2026-10-25
chore(2708): Synchronize ts/tsprocess/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.581] - 2026-10-25
chore(2708): Synchronize ts/tsprocess/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.519] - 2026-10-25
Index the tsprocess API, architecture and change history (#2712).

## [2026.10.25.518] - 2026-10-25
Record tsprocess boundaries, POSIX lifecycle, explicit Python differences and source-to-dist layout (#2712).

## [2026.10.25.517] - 2026-10-25
Document the exact tsprocess result mapping, platform limits, build order and compiled whole-repository consumption; linked rootDir=src consumer ran with exit0 (#2712).

## [2026.10.25.509] - 2026-10-25
Add nine tsprocess regression checks for exact results, deadline, shell isolation, output bounds, descendant termination and safe diagnostics (#2712).

## [2026.10.25.508] - 2026-10-25
Add a tsprocess family entry forwarding only its built JS/declaration contract (#2712).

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

## [2026.10.25.491] - 2026-10-25
Implement shell-free tsprocess capture with required deadline, combined 1MiB bound, POSIX group termination, numeric exits and code1 failure mapping; logging excludes command arguments and output (#2712).

## [2026.10.25.489] - 2026-10-25
Define tsprocess result and fixed combined-output/deadline limits for bounded command execution (#2712).

## [2026.10.25.430] - 2026-10-25
docs(2708): Correct tsprocess ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(tsprocess): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `tsprocess` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `ts/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
