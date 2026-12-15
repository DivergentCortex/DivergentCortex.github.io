# Shconfig Changelog

Changes to the `shconfig` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.30.1355] - 2026-10-30
Task #2979 R2: shconfig exposes one canonical CONTRACT.md link including its preserved Bash runtime constraint, eliminating the independently drifting policy copy.

## [2026.10.30.1354] - 2026-10-30
Task #2979 R2: archive the duplicate shconfig policy copy after preserving its unique Bash compatibility note in config-contract.md; Axon verified .archive/.archive_2026-10-30_171109_493.zip before retiring the source.

## [2026.10.25.424] - 2026-10-25
docs(2708): Correct shconfig ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shconfig): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shconfig` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, config.sh, index.sh, runtime.sh, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
