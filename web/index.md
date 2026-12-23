# Web index

This directory is the unified DivergentCortex web environment: global entry/configuration, the Portal front page at `/` and complete project application areas. It consumes the canonical Foundation and template contracts. All areas share its frontend and FastAPI runtime; domain backends retain independent services and data stores.

Application areas are registered under `areas` in `config/site.json`. An area's pages live in `pages/<area id>/` and any endpoints in `api/endpoints/<area id>/`; the [Library](pages/library/README.md), Axon and Engram declare none, and Engram is served entirely from its [demonstration fixture](../docs/ARCHITECTURE.md#pages-and-data).

`site_settings.py` treats `endpoints` as optional so static-only areas load with `endpoints_dir=None`, and `area_routers.py` checks directories and mounts endpoint routers only for areas that declare `endpoints`. The showcase build does not start this backend. This directory is also the explicit `create-site` input for justified standalone sites. Generated sites own their copied application source and consume shared Foundation. The reusable template's eventual physical location is not decided by this index.

The [application areas](../docs/INDEX.md#application-areas) table maps what each area does and its entry point. Global website code must explicitly assemble these contributions through existing Foundation interfaces. `area_registry.ts` assembles each configured area's pages and `area_routers.py` mounts its endpoints under `/api/<area id>`.

No package.json, core library or design system belongs here. Ordinary component use inherits complete Foundation styling and behavior without local CSS. General-purpose utilities come from the site's one canonical _modules bridge.

The frontend below describes the website-owned Vite entry and shared TypeScript Foundation factory. Generated-site fixtures prove the no-website Foundation build and two site roots' loading, success and failure states; they do not prove persistent runtime uptake. The `$VISAGE_SITES` commands and backend test evidence below describe the Visage layout this source came from; the static showcase build here is in [Setup](../docs/SETUP.md).

## Site configuration and backend startup

`config/site.json` is the configuration home. `site_settings.py` is the sole Python reader, using canonical pyconfig, pypaths and pyvalidate. Relative paths resolve against this website directory, never the working directory.

| Key | Baseline value | Purpose |
|---|---|---|
| site.name / site.context | Divergent Cortex / Foundation | Site identity |
| foundation.dir | ../foundation | The one Foundation-location setting |
| paths.site_root | .. | Enclosing project root, including _modules and logs |
| paths.runtime | .runtime | Site-owned runtime/cache anchor |
| paths.endpoints | api/endpoints | Website-selected endpoint directory |
| paths.changelog | ../docs/CHANGELOG.md | Changelog the API reads its version from; without it `site_settings.py` uses `<site_root>/docs/CHANGELOG.md` |
| areas[].endpoints | `api/endpoints/<area id>` | Optional. An area with no API routes omits it and loads with `endpoints_dir=None` |
| api.service_name | visage-foundation-backend | API identity and process title; launcher adds -launcher |
| portal.doors[].href, pages[].href | `/synapse/`, `/synapse/?open=fleet` | In-app links, always the directory form with the trailing slash. A static host answers the form without it with a 301, so a crawler indexes a redirect; `ops/audit-pages.py` fails the build on one. `areas[].route_namespace` stays without the slash: each area's page path is built from it, `Runtime` matches that path with the current path from `usePath`, which strips trailing slashes, and `area_routers.py` mounts the area API under `/api/<route_namespace>` |

`site.json` is published with the repository and holds no local address. The addresses of the machine's own services live in `config/site.local.json`, which git ignores. `site_settings.py` (through `pyconfig.merge_config`) and `vite.config.ts` (through `tsconfig` `loadConfig` and `mergeConfig`) lay it over `site.json` when it exists: objects merge key by key and an `areas` entry merges into the entry with the same `id`. `create-site` does not copy it into a generated site. It carries the keys below; a checkout without it can build and serve the showcase, but not run the live API or dev server, which then name the missing setting.

| Key | Example | Purpose |
|---|---|---|
| api.host / api.port | 127.0.0.1 / 8710 | API listener |
| api.url | http://127.0.0.1:8710 | Configured API endpoint |
| api.cors_origins | http://127.0.0.1 and http://localhost | Allowed browser origins |
| frontend.host / frontend.port | 127.0.0.1 / 80 | Frontend listener settings |
| areas[].backend_url, grouped_backend_url | provider base URLs | Upstream provider routes for `palimpsest` and `synapse` |
| areas[].netdata_url | Netdata base URL | Telemetry live source on the `telemetry` area |
| areas[].mcp | claude_config, plugin_root | Where the `synapse` area finds MCP servers and plugin projects |
| areas[].reader_secret | a stored `<service>/<purpose>` name, never a value | Database reader for the `synapse` direct reads; without it they answer 503 |

Read current keys from site.json and site.local.json before editing. Credentials stay in pysecrets. Changing foundation.dir alone relocates the shared Foundation; a sibling foundation link is optional.

`run.py` bootstraps canonical modules, consumes resolved settings and runs the selected Foundation venv's uvicorn against `main:build_app` in factory mode. `main.py` owns the factory: logging and canonical process naming run inside it, followed by `create_app(AppSettings, discover_routers)`. Foundation receives settings and a callable; it never chooses the website or its endpoint location.

Start from any working directory:

```bash
PYTHONPATH=$VISAGE_SITES/_modules/py python3 $VISAGE_SITES/web/run.py
```

The python3 launcher needs canonical pyprocess's naming dependencies, including setproctitle; API dependencies live in Foundation's venv. Setup and focused checks are in [Backend index](../foundation/backend/index.md). Website creation arguments are in [Foundation index](../foundation/index.md).

## Backend ownership and runtime files

- `api/endpoints/*.py`: every website HTTP endpoint, including health.py. Each exports an APIRouter named router.
- `api/endpoints/<area id>/*.py`: an application area's endpoints, mounted under `/api/<area id>`.
- `sql/*.sql`: site tables, seed rows and views; no route reads them. The API's database reads are the three Synapse direct reads through canonical pypostgres ([API index](api/index.md#site-response-envelope-contract)).
- `config/root/`: root-file payload installed by create-site without overwriting existing files. It carries .gitignore and logs/README.md.
- Root `logs/`: resolved only by site_settings.py from paths.site_root. API and process diagnostics share srv.api.log; launcher and process diagnostics share srv.launcher.log. Canonical pylogger adds date suffixes and lock sidecars, as disclosed by the inventory.
- `.runtime/`: the configured site runtime/cache anchor, ignored by git. Backend logs are at the project root, outside this directory.

The template ships no changelog. A registered site's own `<site_root>/docs/CHANGELOG.md` supplies its health version through canonical pyversion, unless `paths.changelog` is set. This `site.json` sets it to `../docs/CHANGELOG.md`, resolving against `web/` to this repository's changelog. Foundation's Python package version is a different component identity.

The website factory supplies its resolved endpoint directory to Foundation's generic loader. It scans direct Python files in filename order, skips underscore-prefixed files, imports by file path and returns valid routers. The engine mounts only what the website supplies. Endpoint changes require an API restart; import failures stop startup. See [API index](api/index.md) for routes, errors and endpoint rules, and [SQL index](sql/index.md) for view columns.

Reusable FastAPI infrastructure belongs in Foundation; general utilities belong in Modules. SQL computes all derived data; response keys and values preserve view columns unchanged. No local connector, logger, configuration reader or path resolver substitutes for the shared owner. The status-cards SQL example remains; GET /api/status/cards has no route.

## Backend verification

```bash
bash $VISAGE_SITES/web/tests/run_site_tests.sh $VISAGE_SITES/web $VISAGE_SITES/foundation $VISAGE_SITES/_modules/py -s
```

The suite starts two generated sites on fresh free ports against one Foundation, with only foundation.dir changed for the relocated copy. Each generated site gets its own api, frontend and area provider addresses because create-site copies no `site.local.json`; the unit suite pins the overlay merge in `web/tests/unit/test_site_settings_overlay.py` and static-only areas in `web/tests/unit/test_areas.py`. The live suite checks endpoint ownership, one served health route, the OpenAPI route families (`/health`, `/api/client-log`, `/api/palimpsest/*`, `/api/synapse/*`, `/api/telemetry/*`), that each copy loads the site and Palimpsest area endpoint directories, site-specific versions, Decision 364 errors, logs and API/launcher comm and cmdline. Never stop or reuse another seat's listener. Fixture runtime uptake does not prove an existing daemon was restarted.

Read [Architecture](../docs/ARCHITECTURE.md#pages-and-data) and [DESIGN.md](../docs/DESIGN.md) before changing a site. The Glimpses reference feature remains specified, not built.

## Frontend parts (site.config.ts, pages/, features/, assets/)

### What this directory owns

- `site.config.ts`: the site name and the registered pages. The Foundation runtime loads the explicitly supplied module through `virtual:cortex-site` and builds the shell sidebar from `pages` and the top-bar doors from `doors`.
- `pages/`: one directory per page, each exporting a default component that `site.config.ts` lazy-loads. An application area keeps all of its pages in `pages/<area id>/`.
- `features/`: components reused within this site only. A component other sites could use belongs in `foundation/frontend/`.
- `assets/`: this site's static files.

### What belongs here and what does not

Belongs: page composition, data bindings and genuinely site-specific content.

Does not belong: a shell, loader, card, table, token or any other foundation component recreated locally. Pages import them from `@/core/...`. No `package.json` and no local styling that restates a token.

### Dependencies and consumers

Imports react and foundation components only. The website Vite entry supplies its absolute configuration path to Foundation; the runtime reaches it as `virtual:cortex-site`. Pages import shared code through `@/*`.

### Rules

- Make reusable changes in Visage Foundation, then synchronize verified public-safe changes into this repository's `foundation/frontend/` copy ([Architecture](../docs/ARCHITECTURE.md#pages-and-data)).
- One loader: show `@/core/loading/Loader` for every loading state.
- Rule 0: a page spreads an API row straight into the props of a foundation component, and the keys are the SQL column names (`status_card_label`, `status_card_value`, `status_card_state`, `status_card_detail`). No renaming and no mapping function.
- No calculation in a page. Counts, totals, filters and status bands come from a view through the API.
- A new page: add `pages/<name>/<Name>Page.tsx` with a default export, then add `{ path, title, component: lazy(() => import(...)) }` to `pages` in `site.config.ts`.

### Cinematic chart example

The chart and component example pages (`/examples`, `/examples/charts`) are not part of this site; they were removed with `web/pages/examples/`. The [Foundation registry](../foundation/frontend/index.md#shared-component-registry) owns component contracts; its [cinematic verification section](../foundation/frontend/index.md#cinematic-depth-verification-and-activation) owns the runner, evidence and log inventory.

`chartFixtures.ts` supplies authored display observations, aligned stream tuples, calendar range/maximum and Sankey nodes/links. They are not live API fallbacks. ChartExampleControls demonstrates local dates and filters: Apply retains the inputs, Clear empties them, and neither transforms the fixture data. The date-section heading remains the authored October range. The Fixture state select switches all five plots to an explicit Unavailable state. Acknowledge changes local text only; it sends no operation. Chart marks and keyboard-observation buttons expose the selected raw observation; Inspect opens the existing Dialog, and dismissal restores its trigger focus.

The example is a disposable-browser reference, not production telemetry. W5/5053 records desktop/mobile state captures and four-width resting/a11y checks; both Raven PASS records retain independent-execution limits. Daily Breakdown remains governed by its separate fixture-only activation contract.

### Validate

```bash
cd $VISAGE_SITES/foundation/frontend
npm run typecheck
npm run build -- --config $VISAGE_SITES/web/vite.config.ts
npm run dev -- --config $VISAGE_SITES/web/vite.config.ts
```

The website Vite entry reads `config/site.json` through canonical tsconfig, resolves against its own directory through tspaths, initializes `cfg.frontend.log` in the configured site-root logs directory and supplies resolved paths to Foundation's `createViteConfig.ts`. That TypeScript factory validates absolute paths through tsvalidate, invokes `siteTypecheck.ts` to generate and check `<paths.runtime>/tsconfig.site.json` against the selected Foundation and site profiles, and returns Vite configuration. Changing `foundation.dir` alone relocates both build and compiler inheritance; the site's `tsconfig.json` contains no separate Foundation location.
