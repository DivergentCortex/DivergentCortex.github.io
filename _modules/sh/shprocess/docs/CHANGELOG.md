# Shprocess Changelog

Changes to the `shprocess` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.30.1364] - 2026-10-30
Task #2979 R2: shprocess documentation exposes the intended shared technical contract through CONTRACT.md without adding an implementation or adoption claim.

## [2026.10.30.1363] - 2026-10-30
Task #2979 R2: archive the duplicated shprocess policy copy after preserving its intended technical responsibilities in process-contract.md. The docs-only Shell process family is not claimed implemented.

## [2026.10.25.426] - 2026-10-25
docs(2708): Correct shprocess ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shprocess): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shprocess` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
