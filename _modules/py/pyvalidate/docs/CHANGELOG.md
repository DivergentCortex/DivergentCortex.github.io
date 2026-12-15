# Pyvalidate Changelog

Changes to the `pyvalidate` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.31.1437] - 2026-10-31
Task 2987 (Muninn findings 5-6): py/pyvalidate gains http_url(value), exported from pyvalidate. It returns the trimmed value only when it is an absolute http or https URL with a host and a well-formed authority; javascript:, data:, file:, ftp:, scheme-relative, relative and host-less values raise ValueError without echoing the value, and non-strings raise TypeError. Consumers that store or render user-supplied URLs call it instead of parsing locally. Covered by py/pyvalidate/tests/test_urls.py.

## [2026.10.30.1427] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair, part 2. The retired doctrine references now point to live contract bindings, and each target resolves on disk.
- py/pyerrors/docs/INDEX.md: CONTRACT.md.
- py/pyconfig/docs/INDEX.md and ARCHITECTURE.md: CONTRACT.md and config-contract.md.
- py/pyvalidate/docs/INDEX.md: CONTRACT.md as the shared validation technical contract.
- ts/tsmcp/docs/INDEX.md: CONTRACT.md.
- ts/tsidentity/docs/TOOLS.md, ARCHITECTURE.md and INDEX.md: identity-contract.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1419] - 2026-10-30
Task #2979: pyvalidate README resolves its renamed CONTRACT.md binding; technical APIs and validation/error behavior unchanged.

## [2026.10.30.1320] - 2026-10-30
Task #2979 R2: pyvalidate exposes CONTRACT.md as its canonical technical-contract link.

## [2026.10.30.1319] - 2026-10-30
Task #2979 R2: repair pyvalidate binding to validation-contract.md.

## [2026.10.26.1029] - 2026-10-26
#2705 anti-slop sweep: import the explicit invalid-input cast used by required-path tests.

## [2026.10.26.1028] - 2026-10-26
#2705 anti-slop sweep: replace required-path invalid-input type suppression with an explicit cast; runtime rejection coverage stays unchanged.

## [2026.10.26.884] - 2026-10-26
#2731 R1 documentation finalization: verify the nine-export contract against source and doctrine, and record builder test evidence separately from the Ravens' unassessed independent execution. pyvalidate is source-distributed with no release manifest; consumers include pydb #2705 and Visage #2715, whose adoption is not established by this release.

## [2026.10.26.818] - 2026-10-26
#2731 Huginn1: Pin both sides of the ASCII printable/delete boundaries in regression tests.

## [2026.10.26.813] - 2026-10-26
#2731 Huginn1: Consume the named ASCII boundaries at the normalization predicate.

## [2026.10.26.812] - 2026-10-26
#2731 Huginn1: Name the ASCII printable and delete boundaries without changing normalization behavior.

## [2026.10.26.795] - 2026-10-26
#2731: Index implementation modules and all persistent validation regression suites.

## [2026.10.26.794] - 2026-10-26
#2731: Document validation responsibilities, primitive contracts, path limitations and downstream activation ownership.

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

## [2026.10.25.416] - 2026-10-25
docs(2708): Correct pyvalidate ownership consumption to the whole-repository link.

## [2026.09.26.003] - 2026-09-26
### docs(pyvalidate): Clarify documentation-only status and direct implementation boundary

What changed:
- Added explicit Implementation Status section to docs/README.md stating pyvalidate is currently a doctrinal specification awaiting an operator-approved public API contract.
- Formalized rule prohibiting consumer projects from building local wrapper layers or adapters.

Why:
- Align with operator clarification that canonical families are the direct implementation boundary and pyvalidate is not a wrapper.


## [2026.09.26.002] - 2026-09-26
### docs(pyvalidate): Complete canonical documentation suite and loading contracts

What changed:
- Created docs/README.md detailing functional scope, assertion requirements, and the two-step pypaths loading contract.
- Created docs/ARCHITECTURE.md covering boundary principles, failure modes, and type coercion strategy.
- Created docs/INDEX.md mapping files across the family.
- Linked root README.md and CHANGELOG.md to canonical documents.

Why:
- Fulfill Operator Directives 21996, 21998, and 22004 for canonical Python module standardization.


## [2026.09.05.001] - 2026-09-05

### chore(pyvalidate): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pyvalidate` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
