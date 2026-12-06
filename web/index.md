# Web index

This directory is the unified DivergentCortex web environment: global entry/configuration, the Portal front page at `/`, the Overview page at `/overview` and complete project application areas. It consumes the canonical Foundation and template contracts. All areas share its frontend and FastAPI runtime; domain backends retain independent services and data stores.

Palimpsest and Synapse are integrated as application areas, registered under `areas` in `config/site.json`. An area's pages live in `pages/<area id>/` and its endpoints in `api/endpoints/<area id>/`. This directory is also the explicit `create-site` input for justified standalone sites. Generated sites own their copied application source and consume shared Foundation. The reusable template's eventual physical location is not decided by this index.

The [application-area contract](../../docs/ARCHITECTURE.md#application-areas) specifies standardized pages, assets, configuration, endpoints, tests, navigation, summaries and permissions. Global website code must explicitly assemble these contributions through existing Foundation interfaces. `area_registry.ts` assembles each configured area's pages and `area_routers.py` mounts its endpoints under `/api/<area id>`.

No package.json, core library or design system belongs here. Ordinary component use inherits complete Foundation styling and behavior without local CSS. General-purpose utilities come from the site's one canonical _modules bridge.

The frontend below describes the website-owned Vite entry and shared TypeScript Foundation factory. Generated-site fixtures prove the no-website Foundation build and two site roots' loading, success and failure states; they do not prove persistent runtime uptake. The [Sites guide](../README.md#creating-a-standalone-website-from-the-template) owns the explicit item 7 verification command.

## Site configuration and backend startup

`config/site.json` is the configuration home. `site_settings.py` is the sole Python reader, using canonical pyconfig and pypaths. Relative paths resolve against this website directory, never the working directory.

| Key | Baseline value | Purpose |
|---|---|---|
| site.name / site.context | Divergent Cortex / Foundation | Site identity |
| foundation.dir | ../foundation | The one Foundation-location setting |
| paths.site_root | .. | Enclosing project root, including _modules and logs |
| paths.runtime | .runtime | Site-owned runtime/cache anchor |
| paths.endpoints | api/endpoints | Website-selected endpoint directory |
| api.service_name | visage-foundation-backend | API identity and process title; launcher adds -launcher |
| api.host / api.port | 127.0.0.1 / 8710 | API listener |
| api.url | http://127.0.0.1:8710 | Configured API endpoint |
| api.cors_origins | http://127.0.0.1 and http://localhost | Allowed browser origins |
| frontend.host / frontend.port | 127.0.0.1 / 80 | Frontend listener settings |

Read current keys from site.json before editing. Credentials stay in pysecrets. Changing foundation.dir alone relocates the shared Foundation; a sibling foundation link is optional.

`run.py` bootstraps canonical modules, consumes resolved settings and runs the selected Foundation venv's uvicorn against `main:build_app` in factory mode. `main.py` owns the factory: logging and canonical process naming run inside it, followed by `create_app(AppSettings, discover_routers)`. Foundation receives settings and a callable; it never chooses the website or its endpoint location.

Start from any working directory:

```bash
PYTHONPATH=/home/savage-henry/projects/visage/sites/_modules/py python3 /home/savage-henry/projects/visage/sites/web/run.py
```

The python3 launcher needs canonical pyprocess's naming dependencies, including setproctitle; API dependencies live in Foundation's venv. Setup and focused checks are in [Backend index](../foundation/backend/index.md). Website creation arguments are in [Foundation index](../foundation/index.md).

## Backend ownership and runtime files

- `api/endpoints/*.py`: every website HTTP endpoint, including health.py. Each exports an APIRouter named router.
- `api/endpoints/<area id>/*.py`: an application area's endpoints, mounted under `/api/<area id>`.
- `sql/*.sql`: site tables, seed rows and views. No database connector or data route is built until the site adopts canonical pypostgres.
- `config/root/`: root-file payload installed by create-site without overwriting existing files. It carries .gitignore and logs/README.md.
- Root `logs/`: resolved only by site_settings.py from paths.site_root. API and process diagnostics share srv.api.log; launcher and process diagnostics share srv.launcher.log. Canonical pylogger adds date suffixes and lock sidecars, as disclosed by the inventory.
- `.runtime/`: the configured site runtime/cache anchor, ignored by git. Backend logs are at the project root, outside this directory.

The template ships no changelog. A registered site's own `<site_root>/docs/CHANGELOG.md` supplies its health version through canonical pyversion. A copy without that file reports unavailable. Foundation's Python package version is a different component identity.

The website factory supplies its resolved endpoint directory to Foundation's generic loader. It scans direct Python files in filename order, skips underscore-prefixed files, imports by file path and returns valid routers. The engine mounts only what the website supplies. Endpoint changes require an API restart; import failures stop startup. See [API index](api/index.md) for routes, errors and endpoint rules, and [SQL index](sql/index.md) for view columns.

Reusable FastAPI infrastructure belongs in Foundation; general utilities belong in Modules. SQL computes all derived data; response keys and values preserve view columns unchanged. No local connector, logger, configuration reader or path resolver substitutes for the shared owner. The status-cards SQL example remains, but GET /api/status/cards is unavailable pending pypostgres adoption.

## Backend verification

```bash
bash /home/savage-henry/projects/visage/sites/web/tests/run_site_tests.sh /home/savage-henry/projects/visage/sites/web /home/savage-henry/projects/visage/sites/foundation /home/savage-henry/projects/visage/sites/_modules/py -s
```

The suite starts two generated sites on fresh free ports against one Foundation, with only foundation.dir changed for the relocated copy. It checks endpoint ownership, one served health route, the OpenAPI route families (`/health`, `/api/client-log`, `/api/palimpsest/*`, `/api/synapse/*`), that each copy loads the site and Palimpsest area endpoint directories, site-specific versions, Decision 364 errors, logs and API/launcher comm and cmdline. Never stop or reuse another seat's listener. Fixture runtime uptake does not prove an existing daemon was restarted.

Read [Architecture](../../docs/ARCHITECTURE.md#foundation-web-baseline-and-module-imports) and [DESIGN.md](../../docs/DESIGN.md) before changing a site. The Glimpses reference feature remains specified, not built.

## Frontend parts (site.config.ts, pages/, features/, assets/)

### What this directory owns

- `site.config.ts`: the site name and the registered pages. The Foundation runtime loads the explicitly supplied module through `virtual:cortex-site` and builds the tab ribbon from `pages`.
- `pages/`: one directory per page, each exporting a default component that `site.config.ts` lazy-loads. An application area keeps all of its pages in `pages/<area id>/`.
- `features/`: components reused within this site only. A component other sites could use belongs in `foundation/frontend/`.
- `assets/`: this site's static files.

### What belongs here and what does not

Belongs: page composition, data bindings and genuinely site-specific content.

Does not belong: a shell, loader, card, table, token or any other foundation component recreated locally. Pages import them from `@/core/...`. No `package.json` and no local styling that restates a token.

### Dependencies and consumers

Imports react and foundation components only. The website Vite entry supplies its absolute configuration path to Foundation; the runtime reaches it as `virtual:cortex-site`. Pages import shared code through `@/*`.

### Rules

- The `foundation` link is read-only. A change that is reusable across sites is made in Visage.
- One loader: show `@/core/loading/Loader` for every loading state.
- Rule 0: a page spreads an API row straight into the props of a foundation component, and the keys are the SQL column names (`status_card_label`, `status_card_value`, `status_card_state`, `status_card_detail`). No renaming and no mapping function.
- No calculation in a page. Counts, totals, filters and status bands come from a view through the API.
- A new page: add `pages/<name>/<Name>Page.tsx` with a default export, then add `{ path, title, component: lazy(() => import(...)) }` to `pages` in `site.config.ts`.

### Example

`pages/overview/OverviewPage.tsx` reads `GET /api/status/cards` (not served until `pypostgres` is adopted, so the page shows its error notice) through the foundation `useApiRows` hook, shows the foundation `Loader` while it loads, and renders one `StatusCard` per row.

### Cinematic chart example

`pages/examples/CinematicExamplesPage.tsx` is registered at `/examples/charts` only when import.meta.env.DEV is true. It composes Foundation's Streamgraph, CalendarHeatmap, Sankey and CartesianChart, plus AttentionStrip, shared filters/date controls, an explicitly Contained selection section and the global Dialog. The [Foundation registry](../foundation/frontend/index.md#shared-component-registry) owns component contracts; its [cinematic verification section](../foundation/frontend/index.md#cinematic-depth-verification-and-activation) owns the runner, evidence and log inventory.

`chartFixtures.ts` supplies authored display observations, aligned stream tuples, calendar range/maximum and Sankey nodes/links. They are not live API fallbacks. ChartExampleControls demonstrates local dates and filters: Apply retains the inputs, Clear empties them, and neither transforms the fixture data. The date-section heading remains the authored October range. The Fixture state select switches all five plots to an explicit Unavailable state. Acknowledge changes local text only; it sends no operation. Chart marks and keyboard-observation buttons expose the selected raw observation; Inspect opens the existing Dialog, and dismissal restores its trigger focus.

The example is a disposable-browser reference, not production telemetry. W5/5053 records desktop/mobile state captures and four-width resting/a11y checks; both Raven PASS records retain independent-execution limits. Daily Breakdown remains governed by its separate fixture-only activation contract.

### Validate

```bash
cd /home/savage-henry/projects/visage/sites/foundation/frontend
npm run typecheck
npm run build -- --config /home/savage-henry/projects/visage/sites/web/vite.config.ts
npm run dev -- --config /home/savage-henry/projects/visage/sites/web/vite.config.ts
```

The website Vite entry reads `config/site.json` through canonical tsconfig, resolves against its own directory through tspaths, initializes `cfg.frontend.log` in the configured site-root logs directory and supplies resolved paths to Foundation's `createViteConfig.ts`. That TypeScript factory validates absolute paths through tsvalidate, invokes `siteTypecheck.ts` to generate and check `<paths.runtime>/tsconfig.site.json` against the selected Foundation and site profiles, and returns Vite configuration. Changing `foundation.dir` alone relocates both build and compiler inheritance; the site's `tsconfig.json` contains no separate Foundation location.

Once `pypostgres` is adopted and the route returns, `http://127.0.0.1/` shows one status card per row of `GET /api/status/cards`.
