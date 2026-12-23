# Tsidentity Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.15.2231] - Exercise a recorded host above a socket broker in tsidentity tests
Exercise a recorded host above a socket broker in tsidentity tests

The fixture uses real process and socket evidence with scripted binding and listener results. Two failing assertions expose the difference between bootstrap and retained connection admission. Test changes only. No runtime or package changes.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.12.13.2178] - Paths: tspaths API page, index and contract describe the current functions
Paths: tspaths API page, index and contract describe the current functions

The tspaths API page lists each function beside its pypaths name and marks `joinPath` as the one that differs. The paths contract records that TypeScript resolves project roots and project-relative paths the Python way. An unused import leaves the tsidentity log test, whose project fixture now carries a `_modules` folder.

## [2026.12.13.2177] - Paths: tspaths follows the pypaths behavior, proven by shared cases
Paths: tspaths follows the pypaths behavior, proven by shared cases

tspaths adds `realPath`, `containedRealPath`, `projectRelativePath`, `resolveProjectRoot`, `loadProjectPaths`, `PROJECT_PATHS_FILE`, `ProjectRootNotFound` and `ProjectPathsNotFound`. `getProjectRoot` asks the project registry first and then the `_modules` link, document links and `docs/`, so `package.json`, `pyproject.toml` and `.git` alone no longer mark a root. Normalized paths carry no trailing separator and keep a double leading one; existence checks answer false for non-strings; `getScriptRoot` resolves symlinks and refuses a blank path. `isAbsolutePath` is removed. `joinPath` still appends a later absolute part. `path_cases.json` drives both languages.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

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

## [2026.11.16.2061] - ts/tsidentity package-lock.json root versions set to 2026.11.16-2059
ts/tsidentity package-lock.json root versions set to 2026.11.16-2059
Completes the tsidentity lockfile half of the version finalization for modules task 3472: the root version and packages "" version in package-lock.json match package.json version 2026.11.16-2059 (canonical slot 2026.11.16.2059).

## [2026.11.16.2060] - ts/tsidentity package.json set to the finalized slot 2026.11.16.2059
ts/tsidentity package.json set to the finalized slot 2026.11.16.2059
Version finalization for modules task 3472 after both raven PASS verdicts: package.json version 2026.11.16-2059 (npm form) and canonicalVersion 2026.11.16.2059. This entry acknowledges that manifest edit; the version is the slot 2026.11.16.2059 recorded for the tsprocess ARCHITECTURE change.

## [2026.11.16.2054] - tsidentity root README: summary states the tspostgres identity host, managed tmux adoption and dead-host closure
tsidentity root README: summary states the tspostgres identity host, managed tmux adoption and dead-host closure
Documentation stage of modules task 3472.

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

## [2026.11.16.2012] - tsidentity connection.ts imports ProcessInspectionError for the refusal detail
tsidentity connection.ts imports ProcessInspectionError for the refusal detail

The import behind the refusal detail change of slot 2026.11.16.2010: connection.ts reads ProcessInspectionError from tsprocess so refusalDetail can recognise it. Modules task 3472 item (h).

## [2026.11.16.2010] - tsidentity admission refusals name the failed process evidence check
tsidentity admission refusals name the failed process evidence check

refusalDetail now records the fixed tsprocess wording of a ProcessInspectionError (for example "Stdio transport has no verified local peer.") as the reason on the ident.binding refusal line, beside the error class, so a refused admission says which stdio client check failed. Other errors are still reported by class only. Modules task 3472 item (h).

## [2026.11.16.2009] - tsidentity host-lifecycle test fixtures follow the presence transition rules
tsidentity host-lifecycle test fixtures follow the presence transition rules

The dead-host closure and presence tests script the newest recorded thread event as joined, because pyidentity records a departure only when the newest event says the agent is present; they open the ident.presence and ident.reservations log targets so their records are captured; and the expected query order places the release's own binding closure before markAgentOffline. Modules task 3472 item (b).

## [2026.11.16.2007] - tsidentity serveRecordedHost closes a dead host's binding after serving
tsidentity serveRecordedHost closes a dead host's binding after serving

serveRecordedHost now ends like py/pyidentity service_bootstrap.py serve_recorded_host: after serve() returns or fails it calls closeBindingIfHostDead for the adopted binding, so a binding whose recorded host is confirmed dead is released with its reservation and presence record, a live client is never released by its MCP process ending, and a closure that fails is logged as deferred by error class only. atomicWrite defaults to the one configured with initIdentity, and runtime.ts gains the activeTtlSeconds, reservedAgents and notifySuppressVariables accessors. tests/host-lifecycle.test.mjs covers the closure, the retired-generation case, the refused release, unreadable evidence, and the presence record. Modules task 3472 item (b).

## [2026.11.16.2003] - tsidentity dead-host binding closure: reservation release, presence record, runtime settings
tsidentity dead-host binding closure: reservation release, presence record, runtime settings

Adds the pieces behind py/pyidentity host_lifecycle.py close_binding_if_host_dead: src/host-lifecycle.ts (closeBindingIfHostDead, exact-generation closure of a confirmed-dead host, a stale generation closed without touching its replacement), src/reservations.ts (getAgentInstanceReservation, releaseAgentInstance), src/presence.ts (the joined and left lifecycle record on the project thread, recordDeparture, markAgentOffline, announcement settings read under a savepoint with declared-default fallback), and initIdentity options activeTtlSeconds, reservedAgents and notifySuppressVariables with IdentityNotInitialized. Modules task 3472 item (b).

## [2026.11.16.2000] - tsidentity managed adoption test: fixture and query order follow pyidentity
tsidentity managed adoption test: fixture and query order follow pyidentity

The scripted generation answers twice because adoption and the bind each lock the generation, the process-path-mismatch case uses a real sibling process of the same account, and the expected query order starts with the adoption's own generation lock before the bind. Modules task 3472 item (a).

## [2026.11.16.1999] - tsidentity managed tmux seat adoption wired into bootstrapParentHost
tsidentity managed tmux seat adoption wired into bootstrapParentHost

adoption.ts gains adoptManagedTmux, the counterpart of py/pyidentity/adoption.py _adopt_managed_tmux and _pane_sessions: when no recorded host is found for the stdio client, the process path from the client up to a live tmux pane is read from tsprocess listTmuxPanes and processTreeSnapshot, re-verified from the kernel, the pane session's one reservation is locked, its generation checked live, and the host bound with bindManagedHostOnConnection. Refusals are the pyidentity ones: managed_process_inventory_invalid, _unavailable, _changed, _cycle, _depth, ambiguous_managed_pane, ambiguous_managed_reservation, managed_enrollment_not_committed, managed_binding_not_visible. A stopped tmux server or missing socket is absence; any other inventory failure refuses. compareDigest is exported from resolver.ts. tests/managed-adoption.test.mjs covers each outcome against stand-in tmux and ps executables and real procfs evidence, and checks every refusal reason of pyidentity adoption.py, binding.py and generation.py is raised. Modules task 3472 item (a).

## [2026.11.16.1998] - tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports
tsidentity managed host binding (bindManagedHostOnConnection) and adoption imports

Adds ts/tsidentity/src/binding.ts, the counterpart of py/pyidentity/binding.py _bind_managed_host, _store and _lock_host: it takes the host binding lock, locks the exact reservation generation, records the verified host under the generation digest with origin managed, accepts a repeat bind of the same host, and refuses generation_already_bound or parent_generation_mismatch otherwise. adoption.ts now imports the tmux inventory readers and the managed bind it uses. Part of modules task 3472 item (a).

## [2026.11.16.1996] - tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed
tsidentity generation lock and exported row helpers for managed tmux adoption; tsprocess inventory test fixed

Adds ts/tsidentity/src/generation.ts with lockGeneration, canonicalProjectPath and ActivationRefused (counterparts of py/pyidentity/generation.py lock_generation, canonical_project_path, ActivationRefused), and exports numericRow and compareDigest from resolver.ts so the managed host binding reuses them. The tsprocess inventory timeout test now uses a shell busy loop, since a stand-in with only its own directory on PATH has no sleep. Part of modules task 3472 item (a).

## [2026.11.10.1920] - #2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
#2902 landing: exact port of py/pyidentity lands in ts/tsidentity, with the tslogger and tsprocess capabilities it needs
Landed the reviewed #2902 candidate (both ravens PASS on R12) into the live ts/ tree in one step, per acceptance 4 and CM-001. tsidentity: new src errors, resolver, connection, signal, types and an index exporting the pyidentity port (autoRegister, verifyProcessBinding, getProcessSeatId, getBindingState, resetBindingState, resolveCurrentProcess, bindingIsOpen, detachCurrentProcess, closeOpenBindingForReservation, canonicalize, ConnectionBindingState, BindingRefused and the host interface types); the host supplies conn/atomicWrite and connectFn and tsidentity opens no database. Retired legacy surface (CallerIdentity, configureCaller, resolveCaller and the binding, caller, example and paths modules, their dist output and the legacy tests and parity table) archived with axon_archive_file. tslogger: declareTarget and declare_target (additive). tsprocess: inspectProcessLink, isProcessIdentity, sameProcess, ProcessLink, inspectStdioClient, InspectStdioClientOptions, StdioClient (additive). Docs: tsidentity README, ARCHITECTURE (function map and difference ledger), INDEX, TOOLS, logs README; ts/INDEX.md; logger-contract and identity-contract TypeScript Port section. Verified before landing: compile check of every live TS consumer (myelindrite daemon, visage foundation, chrome-devtools-mcp: zero new diagnostics) and an export-surface diff showing tslogger and tsprocess are purely additive; the only breaking change is the tsidentity removals, which Axon migrates in its S3 branch in the same window.

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.11.08.1871] - Task #3289 release metadata custody: tsidentity package-lock.json
Task #3289 release metadata custody: tsidentity package-lock.json
Align the lockfile root and packages[""] versions to npm 2026.11.8-1869, matching package.json and release identifier 2026.11.08.1869. Dependencies unchanged; this acknowledgement preserves the release anchor.

## [2026.11.08.1870] - Task #3289 release metadata custody: tsidentity package.json
Task #3289 release metadata custody: tsidentity package.json
Align version to npm 2026.11.8-1869 and canonicalVersion to the authoritative release identifier 2026.11.08.1869. This entry acknowledges the manifest edit; it does not move the release anchor.

## [2026.11.08.1869] - Task #3289 release documentation: correct tsidentity lookup and retry guidance
Task #3289 release documentation: correct tsidentity lookup and retry guidance
The tsidentity README no longer claims one authority invocation per lookup. It documents the reviewed reason-specific 2 s retry-admission window, per-attempt timeout and immediate terminal refusals. The shared identity contract already carries R2's full semantics. This slot is task #3289's tsidentity release identifier; source finalization does not establish Axon runtime acceptance, assigned to cortex-axon #3295.

## [2026.11.08.1866] - fix(tsidentity): bound the surfaced refusal code and pin the authority stderr shape (task 3289 R2 M2 pre-flight)
fix(tsidentity): bound the surfaced refusal code and pin the authority stderr shape (task 3289 R2 M2 pre-flight)

Backend-architect's execution read of de8990a4 was clean: 54 of 54 tests, modules git status empty after the run. Two low observations are fixed in this follow-up. REFUSAL_CODE now caps the surfaced code at 64 characters, so an overlong snake_case value is refused as non-code rather than logged; the fixture writes process_binding_cli main's real stderr shape (operation, project, provider, category, reason, pid, expected), which pins the parser to the production format in every failure test. The non-code test now also proves a 65-character value is not surfaced and pays one attempt. npm test: 54 pass, 0 fail.

## [2026.11.08.1865] - fix(tsidentity): retry only the launch-race authority refusal (task 3289 R2 M2)
fix(tsidentity): retry only the launch-race authority refusal (task 3289 R2 M2)

runAuthority now reads the authority's sanitized stderr reason and retries only reason=no_recorded_process_binding, the launch-race code process_binding_cli prints. Every other safe reason code fails on the first attempt and is reported as that code; absent or non-code reason text fails immediately as authority_refused, so a terminal decision never pays the 2 s window. The bounded window, deadline semantics, late-success acceptance, spawn-failure and row-validation behavior are unchanged, and pyidentity is unchanged.

The authority fixture gains FIXTURE_FAIL_REASON (default no_recorded_process_binding). New tests prove one attempt on a terminal reason, one-attempt fast failure without a reason, and that non-code text is neither surfaced nor retried. The shared contract states the admission rule. npm test: build plus node --test, 54 pass, 0 fail.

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

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1477] - 2026-11-01
tsidentity: task #2775 R2 re-archive. ts/tsidentity/test-dist/identity.test.js (retired ancestor, launch-token and Desktop identity code) and the empty test-dist/ directory were archived again with axon_archive_file and axon_archive_directory (.archive/.archive_2026-11-01_135504_067.zip and .archive_2026-11-01_135506_704.zip), returning the tree to its pre-R1 state. Integrity: sha256 of the restored copy, 5ae229897b3f679f423e74becf9d2dae155cd8fff2d167aedd7eae476911bb09, equals the 2026-10-26 archive member (.archive_2026-10-26_123500_744.zip). tsidentity has one test path, tests/*.test.mjs after the build; npm test passes 40 of 40. No source or doc change.

## [2026.11.01.1476] - 2026-11-01
Task #2728 handoff H3 completion. New docs/architecture/ts-consumer-matrix.md records the consumer matrix (Axon compile and load, family load, daemon startup, dashboard, palimpsest-v7 N/A, Visage closed, MyelinDrite scratch build) with commands and results from W23 to W26. The post-archive rerun found that tsidentity tests/identity.test.mjs still read the archived root index.ts (ENOENT, 39 of 40); it now reads dist/index.d.ts, and tsidentity npm test passes 40 of 40, tsprocess 44 of 44, tsconfig 12 of 12, tsmcp 3 of 3. tsidentity docs/README.md states that consumers load the tracked dist and that there is no root index.ts.

## [2026.11.01.1475] - 2026-11-01
Task #2728 (handoff H3, Huginn F2, Muninn backlog): the dead root re-exports ts/tsconfig/index.ts, ts/tsidentity/index.ts and ts/tsprocess/index.ts are archived with axon_archive_file (archive zips .archive_2026-11-01_134917_568, _134917_835 and _134936_985). Confirmed first that nothing references them: no package.json exports or main names them (tsconfig and tsprocess use exports to dist/index.js, tsidentity main and types point at dist), no tsconfig include compiles them (rootDir src), and a search of ~/projects found no import of them; the only mention was a docs example, tsidentity docs/README.md, which imported @modules/tsidentity/index.js and @modules/tslogger/index.js and now uses the bare @modules/tsidentity and @modules/tslogger specifiers (and imports configureCaller). New tests/dist-contract.test.mjs in tsidentity and tsprocess assert the tracked dist/index.js and index.d.ts exist and load (same contract as tsconfig), so a future re-ignore of dist fails a test. tsprocess docs/ARCHITECTURE.md and tsidentity docs/README.md state that consumers load dist and that there is no root index.ts. No package-scope or module-format change.

## [2026.11.01.1467] - 2026-11-01
Task #2775 rework (advisor revision R1, after two REWORKs). Held item restored literally: ts/tsidentity/test-dist/identity.test.js (16331 bytes, sha256 5ae229897b3f679f423e74becf9d2dae155cd8fff2d167aedd7eae476911bb09) copied back from .archive/.archive_2026-10-26_123500_744.zip (zip test OK, member byte-readable) until the operator answers the hold. It is inert: tsidentity's tsconfig builds src/ only, package.json test is "npm run build && node --test tests/*.test.mjs", and the file still imports the archived ../dist/proc_ancestry.js, so nothing builds or runs it. resolveLaunchEnvironment exists only in that held copy; it is absent from src, dist and tests. tsidentity logs/tsidentity.tests_20261101.log lines 1-16 (08:37:39.574 to .579, component resolveLaunchEnvironment) predate the #2902 rewrite: proc_ancestry.ts was archived at 09:05 to 09:06 and changelog 2026.11.01.1449 followed. Evidence: npm ci and npm test in a scratch copy of ts/ - tsidentity 37/37, tsmcp 3/3.

## [2026.11.01.1459] - 2026-11-01
Task #2728 (advisor 79776): ts/tsidentity/dist and ts/tsmcp/dist are now tracked in git like tslogger, tspaths, tsdates, tsconfig and tsprocess, because Axon loads both from their built dist at runtime and a fresh checkout without a build failed at import. Removed the dist ignore from ts/tsidentity/.gitignore and ts/tsmcp/.gitignore (tsmcp keeps /dist/tests and /dist/examples ignored), added negations in the root .gitignore, rebuilt both dists (declared surface unchanged; tsidentity npm test 37/37, tsmcp 3/3). The root .gitignore also stops hiding ts/tsidentity/tests and py/pyidentity/tests, which held the #2902 suites and shared parity fixtures. tsconfig dist re-export resolved as a documented dist contract (docs/README.md) plus tests/dist-contract.test.mjs asserting dist/index.js and index.d.ts exist and load (tsconfig 12/12). No package-scope or module-format change.

## [2026.11.01.1450] - 2026-11-01
tsidentity and tsprocess: source tests and docs for the recorded-binding port. tsidentity tests/identity.test.mjs (wire shape, identity-env scrub, ambient env never inherited, timeout and output-bound child cleanup, config snapshot and per-field override, no env discovery, no fallback) and tests/parity.test.mjs run the shared tests/parity_cases.json (27 cases, also run by new py/pyidentity/tests/test_parity.py). Docs: tsidentity README, ARCHITECTURE, TOOLS, INDEX and logs README, ts/INDEX.md and architecture/identity-contract.md no longer describe TypeScript as legacy.

## [2026.11.01.1449] - 2026-11-01
tsidentity: retire legacy launch-token, ancestor-environment and Desktop discovery. Archived proc_ancestry.ts (no importer anywhere under ~/projects; the only other hit is a historical stack string in a cortex-axon startup-failure fixture), its stale dist copies, the legacy dist/tests (11 of 19 assertions failed against the removed protocol), the per-family modules/ symlinks and compiled dist/modules copies, and the superseded root caller.ts, example.ts and paths.ts now living in src/. tsconfig compiles src only; npm test runs source tests from tests/. Add the authority fixture and shared Python/TypeScript parity case table.

## [2026.11.01.1448] - 2026-11-01
tsprocess: add execFileWithInput (bounded direct exec with stdin, explicit never-inherited env, cwd, combined output cap with explicit output-limit failure, timeout, process-group kill, no stdin/argv/env/output logging) and inspectProcess/ProcessInspectionError/ProcessNotRunning (procfs process-instance evidence, port of pyprocess); move shared termination into terminate.ts so execFileNoThrow and execFileWithInput share one kill path; add input and identity tests. tsidentity: restructure to src/ (binding.ts, caller.ts, index.ts, paths.ts, example.ts) so ../../tsprocess/dist resolves from both src and dist; resolveBinding ports pyidentity/binding.py (tsprocess transport, identity env scrub, 64 KiB bound, service PID/start-tick check against the calling process, process recheck, fixed reason codes); resolveCaller/configureCaller port caller.py; root index.ts re-exports dist.

## [2026.11.01.1447] - 2026-11-01
tsidentity: route authority execution through canonical tsprocess with identity environment scrubbing and bounded output.

## [2026.11.01.1444] - 2026-11-01
tsidentity: export recorded-binding authority and public binding types from the public entrypoint.

## [2026.11.01.1443] - 2026-11-01
tsidentity: export configureCaller from the public module entrypoint.

## [2026.11.01.1442] - 2026-11-01
tsidentity: correct strict TypeScript validation typing for recorded authority binding payloads.

## [2026.11.01.1441] - 2026-11-01
tsidentity: replace legacy token, environment, ancestor, and external-seat identity lookup with configured recorded-process-binding authority transport; fail closed when authority is absent or rejects.

## [2026.10.30.1434] - 2026-10-30
### Changed
- Task #2979, Doctor findings #78476 and #78477, with primary evidence #78478 and my own reads of archive.py:19-111, logger.py:173-182 and cleanup.py:43. Four docs changed:
  - py/pysecrets/docs/INDEX.md:17 now says the audit fields accept text, so callers supply names and non-value context only, and the signature does not prevent a value (CONTRACT.md, Audit Guarantee). The "value-incapable signatures" overclaim is gone.
  - ts/tsidentity/docs/TOOLS.md gets a legacy status header, and resolveCaller's description is labeled current (legacy) behavior. Its required behavior is the contract's recorded-binding protocol, and its migration is task #2902. Identity policy routes to project-synapse-identity.
  - ts/tsidentity/docs/ARCHITECTURE.md:26 gets the same legacy label, replacing "the contract owns discovery order".
  - py/pylogger/docs/ARCHITECTURE.md:29 replaces the stale `.archives/_archive.zip` claim with the observed daily-ZIP implementation (`.archive/.log_archive_<day>.zip`, ZIP_DEFLATED, verified-source removal). It labels that implementation an open gap against logging-standards' loose `.archives/YYYYMMDD/` contract, not an approved layout. No module code changed.

## [2026.10.30.1427] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair, part 2. The retired doctrine references now point to live contract bindings, and each target resolves on disk.
- py/pyerrors/docs/INDEX.md: CONTRACT.md.
- py/pyconfig/docs/INDEX.md and ARCHITECTURE.md: CONTRACT.md and config-contract.md.
- py/pyvalidate/docs/INDEX.md: CONTRACT.md as the shared validation technical contract.
- ts/tsmcp/docs/INDEX.md: CONTRACT.md.
- ts/tsidentity/docs/TOOLS.md, ARCHITECTURE.md and INDEX.md: identity-contract.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1422] - 2026-10-30
Task #2979: tsidentity API example follows the root alias and canonical identity target; legacy identity activation remains unproven.

## [2026.10.30.1421] - 2026-10-30
Task #2979: tsidentity consumption uses one whole-repository module link and mandates canonical logging.

## [2026.10.30.1420] - 2026-10-30
Task #2979: tsidentity README resolves the current contract and labels legacy authority behavior without claiming parity.

## [2026.10.30.1334] - 2026-10-30
Task #2979 R2: tsidentity exposes CONTRACT.md and retains the explicit Python/TypeScript divergence record.

## [2026.10.30.1333] - 2026-10-30
Task #2979 R2: repair tsidentity link to the shared identity technical contract.

## [2026.10.26.1047] - 2026-10-26
tsidentity, tsmcp: restored tsconfig.json to the flat layout (rootDir ".", include *.ts and tests; tsmcp also examples) so the main build compiles tests into dist/tests again; the src-layout config matched no files and failed with TS18003. Test script confirmed as npm run build && node --test dist/tests/*.test.js in both. npm test: tsidentity 19 pass 0 fail, tsmcp 3 pass 0 fail. Task #2775.

## [2026.10.26.1042] - 2026-10-26
tsidentity, tsmcp: removed the duplicate compiled-test output. Archived test-dist/ and tsconfig.tests.json in both modules, and archived tsmcp/tests/translate.test.ts.held-axon-outage. The test script in both package.json files now runs the tests compiled by the main build: npm run build && node --test dist/tests/*.test.js (same form as tslogger). Operator #52327/#52368, task #2775.

## [2026.10.25.668] - 2026-10-25
#2710: Run freshly compiled identity tests outside published dist.

## [2026.10.25.666] - 2026-10-25
#2710: Add isolated strict identity test compilation to test-dist.

## [2026.10.25.665] - 2026-10-25
#2710: Compile identity tests against built public/internal APIs and canonical siblings.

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

## [2026.10.25.623] - 2026-10-25
Create dependency-first source layouts for the approved sibling-import migration, retaining all original files until parity (#2710).

## [2026.10.25.572] - 2026-10-25
chore(2708): Synchronize ts/tsidentity/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.569] - 2026-10-25
chore(2708): Synchronize tsidentity package metadata to documentation release 2026.10.25.568 (npm 2026.10.25-568). This entry records manifest custody, not another release or runtime activation.

## [2026.10.25.408] - 2026-10-25
docs(2708): Remove tsidentity ownership guidance to link individual families; specify the whole-repository bridge.

## [2026.10.24.301] - 2026-10-24
chore(tsidentity): Synchronize package-lock.json root and package metadata with npm version 2026.10.24-299 for canonical release 2026.10.24.299. Dependency versions and integrity records are unchanged; this is release metadata custody only.

## [2026.10.24.300] - 2026-10-24
chore(tsidentity): Synchronize package.json with release anchor 2026.10.24.299, preserving the exact identifier in canonicalVersion and using npm version 2026.10.24-299. This records manifest custody for the existing release.

## [2026.10.24.299] - 2026-10-24
docs(tsidentity): Finalize task 2625 R3 release metadata authority and document the npm-compatible date/build projection. This entry is the canonical release anchor; subsequent manifest synchronization entries record custody only. Existing behavior documentation covers the accepted Python-parity contract; consumer deployment remains outside this release.

## [2026.10.23.292] - 2026-10-23
tsidentity tests: restore the native readlink baseline after nested executable fixtures, alongside existing process, file and HTTP cleanup.

## [2026.10.23.291] - 2026-10-23
Archive the completed Desktop ancestry scratch probe after before/after execution proved the kernel-executable fix against the live parent process.

## [2026.10.23.290] - 2026-10-23
tsidentity documentation: keep kernel discovery and private credential boundaries readable.

## [2026.10.23.288] - 2026-10-23
tsidentity architecture: mirror Python's kernel-executable Desktop discovery boundary.

## [2026.10.23.285] - 2026-10-23
tsidentity: port kernel exe-symlink classification from Python; mutable argv no longer prevents Desktop discovery.

## [2026.10.23.284] - 2026-10-23
tsidentity: add Python-parity kernel-executable regression for rewritten argv, misleading command text and unreadable executable links.

## [2026.10.23.280] - 2026-10-23
Investigate Desktop attribution with a token-free temporary diagnostic using canonical ancestry reader functions against observed live PIDs (operator48453).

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

## [2026.10.23.251] - 2026-10-23
test(tsidentity): Preserve native HTTP transport failure evidence instead of losing it behind the resolver's fail-closed result.

## [2026.10.23.250] - 2026-10-23
test(tsidentity): Restore every nested mock to its real baseline between tests, including native fetch for the real HTTP probe.

## [2026.10.23.249] - 2026-10-23
test(tsidentity): Narrow the Node hook context to the individual tests it serves so strict mock typing compiles.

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

