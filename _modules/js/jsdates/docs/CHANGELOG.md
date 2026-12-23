# Jsdates Changelog

Changes to the `jsdates` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2203] - jsdates docs describe the shared behavior
### jsdates docs describe the shared behavior

- The jsdates README, architecture and index describe the pydates-equal API, the new components and `npm test`; the duplicate family-root README is archived.
- jslogger cleanup tests pass Date objects when reading today's date.

## [2026.12.13.2202] - jsdates mirrors pydates, with job and reset clocks and tests
### jsdates mirrors pydates, with job and reset clocks and tests

- jsdates reads numbers as epoch seconds, accepts the pydates grammar and range, and adds index.js, the job clock and the reset clock. normalizeDate, parseDate, ingestDate, startOfLocalWeek, spanDays and fmtIsoShort are removed.
- jsdates has tests over the fixtures every language runs; jslogger gains an `npm test` script, its browser test works on Node 22 and its cleanup tests pass Date objects.
- tsdates and pydates docs describe the shared range and exports.

## [2026.11.03.1623] - 2026-11-03
Task #3145 correction under #60127: archive the empty candidate-copy and added dates-test directories after per-file preservation, leaving no added canonical files. Source/package/docs restore proof is clean except the two authorized reference-cleanup files and append-only changelogs.

## [2026.11.03.1606] - 2026-11-03
Task #3145 correction under #60127: preserve the newly ported dates test in the Axon archive rather than adding files to protected canonical dates.

## [2026.11.03.1605] - 2026-11-03
Task #3145 correction under #60127: archive the new dates package manifest, restoring the original manifest-free family.

## [2026.11.03.1604] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved dates index entry; canonical dates.js remains unchanged as the original entry.

## [2026.11.03.1583] - 2026-11-03
Task #3145: provide a dependency-free npm test entry for canonical jsdates.

## [2026.11.03.1581] - 2026-11-03
Task #3145: port nested dates smoke assertions into canonical node:test regressions with explicit restored Los Angeles timezone and no console output.

## [2026.11.03.1580] - 2026-11-03
Task #3145: preserve the nested dates CommonJS entry at canonical js/jsdates/index.js without changing dates.js behavior.

## [2026.10.25.410] - 2026-10-25
docs(2708): Correct jsdates ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(jsdates): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `jsdates` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: dates.js

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `js/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
