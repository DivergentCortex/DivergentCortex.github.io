# Language Consumption Rules

How fleet projects consume the canonical portable modules. Covers every language
root here: `py/`, `ts/`, `js/`, `sh/`, `ps/`.

## The Rule

Every project has one `_modules` symlink in its base directory, pointing directly
to the whole canonical modules repository:

```bash
ln -s ~/projects/modules _modules
```

All languages and families are available immediately through that link.
`_modules` is never a directory containing selected language or family links.
Plugins use the same whole-repository link. No module link belongs in a consumer
folder or at an alternate site-tree location. Imports and aliases use paths
beneath the project-base `_modules` link.

## Packaging

`cortex-plugins/package-plugins.sh` copies a plugin into staging with `rsync -aLm`,
then zips that staged tree. Its `-L` option recursively dereferences the whole
`_modules` target, not just the families imported by the plugin. The ZIP contains
ordinary files under `_modules/`, including every language tree, family, test,
example and repository document that survives the active exclusions. There is
no import scan or family-selection step.

By default, exclusions remove hidden entries except the explicitly included
plugin manifest and MCP registration. They also remove dependencies named
`node_modules` or `venv`, transcripts, bytecode caches, logs, composed config,
packaged output, ZIPs, bytecode, log files and workspace files. Component flags can exclude docs,
skills, agents, commands or hooks. Root-skill plugins have additional document
exclusions. The include-all flag clears the default exclusions; explicitly
requested component exclusions still apply. Dangling links are excluded. Source
folders are not changed.

Source evidence: `cortex-plugins/package-plugins.sh` lines 103-107 define component
flags, 129-174 define plugin inclusion/exclusion rules, 192-207 define root-skill
exclusions, 242-270 select exclusions and dereference links, and 287-292 zip the
staged plugin. This describes the script, not a verified release ZIP.

## Runtime Imports

Never hardcode this repository's absolute path in a runtime import. The packager
materializes links but does not rewrite imports. Use the project-relative bridge
so imports also resolve in the packaged artifact.

## Rules

- Link the entire repository once, not individual languages, families or files.
- Author every change in canonical `modules/`. Never edit through a consumer's
  link to suit that consumer; every linked project sees the same source.
- Import and call exported module APIs directly. Do not add local wrappers,
  adapters or reimplementations that alter module behavior. Build a missing
  shared capability at its canonical source.
- Each family carries its own `OWNERSHIP.md`. Packaging preserves it unless an
  explicit packaging exclusion removes it.

## Per-Language Mechanics

### Python

The launcher places `_modules/py` on `PYTHONPATH`, making `pypaths` importable.
This belongs in the launcher environment, not a `sys.path` edit in code.
Every entry point bootstraps once:

```python
from pypaths import add_module_path
add_module_path()

from pyconfig import get_env, require_env
```

`add_module_path()` prepends the shared `py/` root, resolved from pypaths' real
location, to `sys.path` idempotently. Its optional family argument checks that
`<module_root>/<family>/__init__.py` exists before adding the same root. Importing
`pypaths` alone does not bootstrap. Each file then imports families by bare name
and calls their exports directly. No other code changes `sys.path`.

### TypeScript

Declare one `@modules/*` alias to `_modules/ts/*` in tsconfig and the bundler
configuration. Import families through that alias, for example
`@modules/tslogger`. `tspaths` does not bootstrap imports.

### JavaScript

Use one `@modules/*` alias to `_modules/js/*`. Imports resolve through the
project-base link, never this repository's absolute path.

Unbundled CommonJS applications initialize the canonical runtime alias once
through `jspaths.registerModuleAlias(projectRoot)` before importing alias names.
For a project-root entry:

```javascript
const paths = require("./_modules/js/jspaths");
const { initLog } = require("./_modules/js/jslogger");
initLog(paths.joinPath(__dirname, "logs", "srv.startup.log"));
paths.registerModuleAlias(__dirname);
const { readEnv } = require("@modules/jsconfig");
```

Those initial bridge imports acquire the bootstrap and its logger; they do
not authorize application-local resolvers or general direct-relative bypasses.
All later application family imports use native require through the alias.
One root is registered per process, and repeated registration reuses it.
The [jspaths API](../../js/jspaths/README.md#commonjs-alias-bootstrap) defines
the return value, errors, internal Node API/runtime boundary, subpaths and
materialized-package behavior. This is a CommonJS mechanism, not an ESM loader.

### Shell

Source families through the project root anchor, for example
`source "<root>/_modules/sh/shlogger/logger.sh"`.

`sh/sh_logger.sh` and `sh/sh_cleanup.sh` remain thin shims sourcing canonical
`shlogger/` implementations. Those paths are an external compatibility contract.
New work does not add more shims.

### PowerShell

Import modules through the project root anchor, for example
`Import-Module (Join-Path $ProjectRoot '_modules/ps/DivergentCortex.Witness')`.

`py/pyversion` and `ps/Get-ProjectVersion.ps1` share resolution rules and must
remain behaviourally identical. Change both when changing those rules.

## Notes For Agents

- Keep language indexes in sync with active families.
- Keep family technical-contract links pointed at their canonical documents;
  `cortex-toolbox:module-standards` owns fleet consumption policy and
  `cortex-toolbox:logging-standards` governs every logging integration.
- Treat active families as locked standards, not optional helpers.
- If the project has no `_modules` link, add the whole-repository link. Do not
  write a local helper or import through an absolute home path.
