# Pyversion Changelog

Changes to the `pyversion` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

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

## [2026.10.25.511] - 2026-10-25
test(1944 D): Exercise the real version CLI with launcher-provided PYTHONPATH and initialized file logging; stdout stays version-only.

## [2026.10.25.494] - 2026-10-25
refactor(1944 D): Group canonical logging and local version anchors explicitly after bootstrap.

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

## [2026.10.25.417] - 2026-10-25
docs(2708): Correct pyversion ownership linking without changing its sibling-parity rule.

## [2026.10.25.396] - 2026-10-25
refactor(1944): Remove redundant forward-annotation quoting from version pattern declarations.

## [2026.10.25.395] - 2026-10-25
refactor(1944): Sort pyversion public exports without changing the resolution API.

## [2026.10.25.394] - 2026-10-25
fix(1944): Add the missing interpreter declaration to the executable version CLI, preserving all resolution rules.

## [2026.10.25.393] - 2026-10-25
refactor(1944): Remove an unused lint exemption from pyversion's public re-export surface.

## [2026.10.25.338] - 2026-10-25
test(1944): Resolve version test anchors from add_module_path() instead of counting parents and changing sys.path.

## [2026.09.05.001] - 2026-09-05

### chore(pyversion): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pyversion` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: OWNERSHIP.md, __init__.py, __pycache__/, tests/, version.py

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
