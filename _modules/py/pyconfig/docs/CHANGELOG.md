# Pyconfig Changelog

Changes to the `pyconfig` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.09.1877] - docs: reconcile Python family references with implementation
docs: reconcile Python family references with implementation

pyconfig ARCHITECTURE now states get_runtime_context returns a fresh mutable dictionary; its README limits JS parity to jsconfig's four exports and states shconfig's SH-prefixed precedence. pydates README and ARCHITECTURE distinguish the persisted local readable string from the timezone-aware in-memory intermediate and document source_type accurately for successful inputs. pylogger README and ARCHITECTURE now describe init_log's loose .archives/YYYYMMDD rotation instead of the daily ZIP that only cleanup_logs uses, fix the size-rotation path, replace the log-and-rethrow example with an owning boundary, and scope parity claims; INDEX maps cleanup.py and archive.py to their real outputs. pyprocess README documents the wait_for admission deadline and marks shprocess contract-only.

## [2026.10.30.1427] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair, part 2. The retired doctrine references now point to live contract bindings, and each target resolves on disk.
- py/pyerrors/docs/INDEX.md: CONTRACT.md.
- py/pyconfig/docs/INDEX.md and ARCHITECTURE.md: CONTRACT.md and config-contract.md.
- py/pyvalidate/docs/INDEX.md: CONTRACT.md as the shared validation technical contract.
- ts/tsmcp/docs/INDEX.md: CONTRACT.md.
- ts/tsidentity/docs/TOOLS.md, ARCHITECTURE.md and INDEX.md: identity-contract.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1314] - 2026-10-30
Task #2979 R2: pyconfig exposes the canonical technical contract as CONTRACT.md, not a competing policy copy.

## [2026.10.30.1313] - 2026-10-30
Task #2979 R2: repair pyconfig's relative link to config-contract.md after the canonical contract rename.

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

## [2026.10.25.411] - 2026-10-25
docs(2708): Correct pyconfig ownership consumption to the whole-repository link.

## [2026.10.25.324] - 2026-10-25
test(1944): Load config regression dependencies through pypaths instead of parent counting and direct sys.path mutation; remove the obsolete import exemption.

## [2026.09.26.004] - 2026-09-26
### chore(pyconfig): Normalize the config export declaration

What changed:
- Sorted the static pyconfig public export declaration.

Why:
- A deterministic export surface keeps static analysis and direct consumer imports consistent.


## [2026.09.26.003] - 2026-09-26
### docs(pyconfig): Complete canonical documentation suite and loading contracts

What changed:
- Created docs/README.md detailing API signatures, parameter types, error behavior, and the two-step pypaths loading contract.
- Created docs/ARCHITECTURE.md covering precedence, deep merging strategy, and runtime context snapshots.
- Created docs/INDEX.md mapping files across the family.
- Linked root README.md and DOCTRINE.md to canonical documents.

Why:
- Fulfill Operator Directives 21996, 21998, and 22004 for canonical Python module standardization.


## [2026.09.26.002] - 2026-09-26
### fix(pyconfig): Restore the package export surface

What changed:
- Replaced invalid cross-package relative imports in pyconfig/__init__.py with explicit re-exports from pyconfig.config.
- Restored import compatibility for the public configuration helpers.

Why:
- The prior file referenced nonexistent pyconfig child packages, preventing pytest collection and any normal import of pyconfig.


## [2026.09.05.001] - 2026-09-05

### chore(pyconfig): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pyconfig` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, __init__.py, __pycache__/, config.py, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
