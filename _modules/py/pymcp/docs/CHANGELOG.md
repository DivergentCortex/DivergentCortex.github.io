# Pymcp Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.30.1430] - 2026-10-30
Task #2979: pymcp API reference names and links its shared technical contract; signature conversion semantics unchanged.

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1326] - 2026-10-30
Task #2979 R2: pymcp exposes CONTRACT.md with registry APIs and explicit sanitization gap.

## [2026.10.30.1325] - 2026-10-30
Task #2979 R2: repair pymcp binding to mcp-contract.md.

## [2026.10.25.539] - 2026-10-25
docs(2708 rework): Collapse the pymcp consumption example to one entry-point add_module_path() call and retain explicit logger initialization before operations.

## [2026.10.25.507] - 2026-10-25
test(1944 G): Prove both actual stdio server surfaces advertise the canonical changelog version.

## [2026.10.25.506] - 2026-10-25
test(1944 G): Import the canonical version reader for the real SDK initialization assertion.

## [2026.10.25.504] - 2026-10-25
test(1944 E): Remove repeated bootstrap from imported MCP fixture support; the test launcher supplies the module root.

## [2026.10.25.493] - 2026-10-25
refactor(1944 G): Remove the stale duplicate process-title import after startup wiring.

## [2026.10.25.492] - 2026-10-25
fix(1944 G): Advertise the changelog version in MCP initialization, refusing an unavailable version rather than inventing one.

## [2026.10.25.490] - 2026-10-25
fix(1944 G): Wire the MCP example startup to the canonical version reader and existing named example root.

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

## [2026.10.25.419] - 2026-10-25
docs(2708): Correct pymcp ownership consumption while retaining its shared-contract note.

## [2026.10.25.407] - 2026-10-25
docs(2708): Replace pymcp README's per-family linking instruction with the whole-repository link and canonical launcher import root.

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

## [2026.10.25.351] - 2026-10-25
refactor(1944): Complete the Registry constructor return annotation.

## [2026.10.23.188] - 2026-10-23
docs(mcp): Promote pymcp and tsmcp as an active capability family, linking their shared contract and usage while retaining server-owned controls (task 2608).

## [2026.10.22.158] - 2026-10-22
docs(pymcp): Explain the SDK's observed compatibility-call warning and initialize family history for the verified canonical MCP implementation. Source and real stdio proof are quoted on task 2607 W2.

