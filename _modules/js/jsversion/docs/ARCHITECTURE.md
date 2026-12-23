# jsversion Architecture

## Role

`jsversion` is the canonical JavaScript version reader. It reads a project
version from a changelog or a packaged component's `package.json` and never
invents one. It requires the sibling `jslogger`; failures and refusals are
logged there.

## Components

- `version.js`: anchor selection, changelog search, format tiers, manifest
  parsing and the public result records.
- `index.js`: CommonJS entry re-exporting `version.js`.
- `tests/version.test.js` and `tests/fixtures/`: resolution and manifest cases.

## Changelog Resolution

`getProjectVersion(target, searchDepth)` accepts an optional changelog file or a
directory to search up from. An explicit missing path is refused with
`PathNotFound` rather than used as a hint. With no target the anchor is the
calling file's directory, then this module's directory. The search probes
`docs/CHANGELOG.md` before `CHANGELOG.md` and matches bracketed, bare then loose
heading formats per line. Semantic-version headings are not matched. The result
carries `found`, `version`, `source`, `realSource`, `projectRoot`, `line`,
`format`, `anchor`, `reason` and `probed`.

The resolution rules match `py/pyversion` and `ps/Get-ProjectVersion.ps1`; a
change to those rules lands in all three.

## Manifest Resolution

`readManifestVersion(dir)` reads exactly `dir/package.json` with no search and
returns `{found, version, source, reason}`. `parseManifestVersion(text)` does the
same for manifest text a caller already holds. Only the `version` field is read.
Reasons include `PathNotFound`, `NoCandidatePaths`, `NoVersionFound`,
`ReadError`, `NoDirectory`, `ManifestNotFound`, `ManifestNotJson`,
`ManifestNotAnObject` and `ManifestHasNoVersion`.

## Activation

Consumers initialize canonical `jslogger` first. Source tests do not establish
uptake by a running consumer.
