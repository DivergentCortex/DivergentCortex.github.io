# JavaScript module index

Importable JavaScript families at the root of the modules repository. Consume them through the
project's single `_modules` link and one `@modules/*` alias onto `_modules/js`.

| Family | Entry | Notes |
|---|---|---|
| `jslogger` | `jslogger/index.js` (CommonJS) | CMTrace logger; `logger.js`, `cleanup.js`, `archive.js`, `redaction.js`, `sanitize.js`, `client-log.js` and `error-recording.js`. The one canonical JavaScript logger. With no `initLog`, the default target writes only to `CMLOG_PATH`; otherwise the record is dropped and stderr names the caller once (no fallback file). `browser.js` is a separate browser script. |
| `jsdates` | `jsdates/index.js` (CommonJS) | Dates, job clock and reset clock, mirroring `pydates`; `dates.js` alone carries the ingestion helpers. |
| `jsversion` | `jsversion/index.js` (CommonJS) | The one canonical JavaScript version reader. `getProjectVersion` and `getVersionString` read the changelog slot (same rules as `pyversion` and `Get-ProjectVersion.ps1`); `readManifestVersion` and `parseManifestVersion` read a packaged component's `package.json`. Never invents a version. Requires `../jslogger`. |
| `jsprocess` | `jsprocess/index.js` (CommonJS) | The one canonical JavaScript process family, matching `py/pyprocess`. `runCommand` (no shell, explicit environment, deadline, combined output limit, no retries, fixed error messages, process-group kill) and `waitFor`. POSIX only. |
| `jspaths` | `jspaths/index.js` (CommonJS) | Matches `py/pypaths`: normalize, join, resolve, real and contained paths, relative names, path lists, existence, `ensureDirectory`, module and script roots, project roots, plus `expandHome` and `registerModuleAlias(projectRoot)` for the [canonical CommonJS bootstrap](jspaths/README.md#commonjs-alias-bootstrap). `loadProjectPaths` is its own entry, `jspaths/load-project-paths.js`. See the [API](jspaths/docs/README.md). |
| `jsconfig` | `jsconfig/index.js` (CommonJS) | `readEnv`, `requireEnv`, `getEnvInteger`, `coerceInteger`. Initial env/integer surface; see [API](jsconfig/docs/README.md). |
| `jsvalidate` | `jsvalidate/index.js` (CommonJS) | `requirePositiveInteger` accepts only positive safe integers without coercion; `validateMessageSchema` validates shallow declared message fields/enums and projects values; see [API](jsvalidate/docs/README.md) and [schema contract](jsvalidate/docs/SCHEMA.md). |
| `jserrors` | `jserrors/index.js` (CommonJS) | Closed error codes, classification and diagnostic reports matching `pyerrors`; loads no logger, framework or credential backend. See [README](jserrors/README.md). |

Config and validation live at the canonical root for local-commit.
The nested Witness tree is not a production dependency of either
family. Module source tests do not establish installed-extension activation.
