# Foundation index

Visage owns the shared platform. This repository contains a downstream snapshot for the public showcase. Develop and verify shared changes in Visage before synchronizing them into this copy.


[ARCHITECTURE.md](../docs/ARCHITECTURE.md) establishes Foundation and templates as the primary product; the central portal is a deployment of them. The base-site template contract is distinct from the deployed `web/` environment. Shared components supply complete canonical visual defaults without application CSS. The [application-area target contract](../docs/ARCHITECTURE.md) specifies how project areas will compose within one frontend and FastAPI runtime; it does not claim that integration is built. Standalone scaffolding below remains supported.

## Ownership and built surface

- `backend/`: the `visage_foundation` FastAPI engine, supplied AppSettings, generic endpoint loader and error handlers. Built under #2833 R5; see [Backend index](backend/index.md).
- `frontend/`: the one Vite/React/TypeScript package and Cortex Core. Its current built inventory and #2834 frontend boundary contract are in [Frontend index](frontend/index.md).
- `tools/` and `visage.sh`: explicit-argument scaffolding. The shell launcher uses canonical shpaths; the Python CLI configures the caller's selected template.

Foundation owns reusable website functionality. General-purpose utilities belong to Cortex Modules; website configuration, entries, pages, SQL and HTTP endpoints belong to the website. Read [Architecture](../docs/ARCHITECTURE.md#design-and-handoff-material) and [DESIGN.md](../docs/DESIGN.md) before changing it.

## Boundary and dependencies

Foundation never locates, discovers or depends on a website directory (operators #53371 and #53374). A website reads `web/config/site.json` and supplies site-specific values to Foundation's interfaces. The one location setting is `foundation.dir`, resolved against the website directory. It may select a sibling Foundation link or shared infrastructure elsewhere.

The backend consumes canonical pypaths, pyconfig, pylogger, pyversion and pyprocess through the website root's one `_modules` bridge. The shell tool also requires that bridge for shpaths. There is no local replacement logger, configuration reader or path utility. PostgreSQL access comes from canonical pypostgres, cleared for service adoption (#2705), and the backend has not adopted it yet; browser logging comes from the `@modules/tslogger/browser` entry, which needs the site's client-log route before a frontend calls it.

Site-owned runtime files stay outside shared Foundation. Backend settings resolve flat root `logs/`; `srv.api.log` and `srv.launcher.log` are canonical targets, with pylogger-owned dates and locks disclosed in the installed inventory. Frontend `web/vite.config.ts` resolves `paths.runtime` for Vite cache and the generated site compiler profile; `cfg.frontend.log` lives in the same flat site-root logs directory. Built under #2834 R4: the TypeScript factory validates supplied paths through tsvalidate, uses tspaths for path operations and generates compiler inheritance from the same resolved `foundation.dir`. No site compiler edit accompanies relocation. The [Web index](../web/index.md#backend-verification) gives the backend site suite and the [Frontend index](frontend/index.md#validate) the frontend checks, including the no-website Foundation typecheck.

## Create a website

This command scaffolds files; it does not start API/browser validation. It accepts every source and destination explicitly, without source-root discovery:

```bash
MODULES_ROOT=/home/savage-henry/projects/visage/sites/_modules PYTHONPATH=/home/savage-henry/projects/visage/sites/_modules/py bash /home/savage-henry/projects/visage/sites/foundation/visage.sh create-site /absolute/new-site/web --template /home/savage-henry/projects/visage/sites/web --foundation-dir /home/savage-henry/projects/visage/sites/foundation --modules /home/savage-henry/projects/visage/sites/_modules --name "My Site"
```

The target argument is the new website source directory, conventionally `<site_root>/web`, not the enclosing site root. It must not exist. The supplied template's `paths.site_root` determines where root payload files and the module link are installed.

| Argument or environment | Required | Meaning |
|---|---|---|
| `create-site <target>` | Yes | New website directory; existing targets are refused |
| `--template <path>` | Yes | Explicit website template directory to copy |
| `--foundation-dir <value>` | Yes | Written verbatim to foundation.dir; relative to the new website directory or absolute |
| `--modules <path>` | Yes | Canonical module bridge target for the generated root's _modules link |
| `--name <name>` | Yes | Written to site.name in config/site.json |
| `MODULES_ROOT` | Yes for visage.sh | Existing module bridge used to source canonical shpaths |
| `PYTHONPATH` | Yes for visage.sh | The bridge's py directory, used to bootstrap canonical modules |
| `PY_TEMP_WORKSPACE` | No | Canonical pyconfig setting for the temporary creation-evidence parent |

The tool copies the selected template, excluding runtime state, caches, node_modules, builds, compiled files and the untracked local overlay `site.local.json`. A generated site therefore never inherits the template machine's listener or provider addresses. It writes only site.name and foundation.dir in site.json. Files under `config/root/` are installed at the resolved site root without overwriting existing files: the baseline carries `.gitignore` and `logs/README.md`. The tool creates a missing `_modules` link; it does not create a Foundation link or ship a changelog.

Implementation: `tools/cli.py` parses arguments, initializes logging and owns terminal failure diagnostics; `tools/scaffold.py` performs creation and propagates operational failures; `tools/site_paths.py` resolves explicit locations. The shell runs the Foundation backend venv's Python.

Exit 0 means scaffolding completed; operational failure returns 1; missing CLI arguments return 2. The CLI reports its canonical creation log in a temporary evidence directory, target `logs/tool.createsite.log` (pylogger adds its date). Failed targets remain for diagnosis and are not overwritten by retry.

## Start and validate

Start the generated site's API through its own launcher:

```bash
PYTHONPATH=/absolute/new-site/_modules/py python3 /absolute/new-site/web/run.py
```

The launcher interpreter must provide pyprocess process-naming dependencies, including setproctitle. Foundation's venv must have the backend dependencies installed. API settings come from the copy's `config/site.json` with its optional `config/site.local.json` laid over it; because `create-site` copies neither the template's local overlay nor its listener addresses, a generated site defines its own `api`, `frontend` and provider addresses there (keys in the [Web index](../web/index.md#site-configuration-and-backend-startup)). See [Backend index](backend/index.md) for setup, backend/site suites and runtime receipts.

Run the scaffolding regression suite with explicit locations:

```bash
bash /home/savage-henry/projects/visage/sites/foundation/tools/tests/run_tool_tests.sh /home/savage-henry/projects/visage/sites/foundation /home/savage-henry/projects/visage/sites/_modules/py /tmp/visage-create-site-proof /home/savage-henry/projects/visage/sites/_modules
```

Tool tests cover copied configuration, relocation values, existing-target refusal, root-payload preservation and one CLI failure diagnostic. Website tests separately start two generated copies on fresh free ports, checking health, errors, versions, endpoint ownership, logs and API/launcher names.

Never stop or reuse another seat's listener. A shared Foundation change is verified against representative consumers before release; fresh fixture uptake does not establish adoption by persistent services.
