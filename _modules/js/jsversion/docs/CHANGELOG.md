# Jsversion Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.27.1127] - 2026-10-27
js/jsversion: the canonical JavaScript version reader, built for local-commit task #2867 (versioning-standards: JavaScript had no reader).

- js/jsversion/version.js: getProjectVersion and getVersionString read the changelog slot with the resolution rules of py/pyversion and ps/Get-ProjectVersion.ps1 (caller before module directory, nearest project first, docs/CHANGELOG.md before CHANGELOG.md, bracketed then bare then loose headings per line, 1 to 6 digit sequence, semantic version headings never matched, an explicit missing path refused). readManifestVersion and parseManifestVersion read a packaged component's package.json version as written, for components that ship without a changelog (a VSIX, a plugin ZIP). Nothing is invented: a failure returns found false, version null and a reason; getVersionString returns the caller's fallback.
- js/jsversion/index.js, package.json, README.md, OWNERSHIP.md, and js/INDEX.md lists the family.
- js/jsversion/tests/version.test.js: 12 tests (tiers, order, depth, refusal, caller anchoring through a fixture consumer, manifest parsing and reading). All pass.
Consumers affected: none yet; local-commit adopts it next.

