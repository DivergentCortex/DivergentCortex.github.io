# Shvalidate Changelog

Changes to the `shvalidate` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.30.1366] - 2026-10-30
Task #2979 R2: shvalidate exposes its intended technical contract via CONTRACT.md, retaining the docs-only status and single authority.

## [2026.10.30.1365] - 2026-10-30
Task #2979 R2: archive duplicated shvalidate policy after preserving responsibilities and explicit implementation limits in validation-contract.md; no validation runtime is claimed.

## [2026.10.25.425] - 2026-10-25
docs(2708): Correct shvalidate ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shvalidate): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shvalidate` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
