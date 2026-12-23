# jsversion

The canonical JavaScript version reader. It reads, and never invents. When nothing can be read the
result is `found: false`, `version: null` and a reason; `getVersionString` returns the caller's
fallback, which is `null` unless supplied.

Two questions:

- **The project's version, from its changelog** (`YYYY.MM.DD.NNN`): `getProjectVersion`, `getVersionString`.
  Same resolution rules as `py/pyversion` and `ps/Get-ProjectVersion.ps1`: the caller's directory before
  this module's, the nearest enclosing project first, `docs/CHANGELOG.md` before `CHANGELOG.md`, and the
  bracketed, bare then loose heading formats tested per line. A change to these rules lands in all three.
- **A packaged component's version, from its manifest**: `readManifestVersion(dir)`,
  `parseManifestVersion(text)`. A VSIX or a plugin ZIP ships without its changelog and reports the version
  its `package.json` carries, which versioning-standards sets once at finalization from the changelog slot.
  The npm form (`2026.10.27-28`) is returned exactly as written.

## Loading

The project base contains one `_modules` symlink to the whole modules repository, and the project's one
`@modules/*` alias (or a project-relative path) reaches `_modules/js`:

```js
const jslogger = require("./_modules/js/jslogger");
const { readManifestVersion, getVersionString } = require("./_modules/js/jsversion");

jslogger.initLog("logs/service.log");
const manifest = readManifestVersion(__dirname);     // {found, version, source, reason}
const slot = getVersionString() || "UNKNOWN";        // the caller's project changelog
```

Initialize `jslogger` before calling: failures and refusals are logged at warning level and successes at
verbose. `jsversion` requires `../jslogger`, so a build that ships one ships the other.

## API

- `getProjectVersion(target, searchDepth = 6)` returns `{found, version, source, realSource, projectRoot,
  line, format, anchor, reason, probed}`. `target` is an optional changelog file or a directory to search
  up from; an explicit path that does not exist is refused (`PathNotFound`) rather than used as a hint.
  With no target the anchor is the calling file's directory, then this module's.
- `getVersionString(target, searchDepth, fallback)` returns the version string, or `fallback`.
- `readManifestVersion(dir)` returns `{found, version, source, reason}` for `dir/package.json`. `dir` is
  required and read exactly; there is no search.
- `parseManifestVersion(text)` returns `{found, version, reason}` for manifest text, for callers that hold
  the bytes (a file inside a zip) instead of a folder. Only the `version` field is read.

Reasons: `PathNotFound`, `NoCandidatePaths`, `NoVersionFound`, `ReadError`, `NoDirectory`,
`ManifestNotFound`, `ManifestNotJson`, `ManifestNotAnObject`, `ManifestHasNoVersion`.

Semantic-version headings (`## 1.2.3`) in a changelog are not matched, so a vendored dependency's changelog
is never reported as the project's. Run the tests with `node --test js/jsversion/tests` from the modules
repository root.
