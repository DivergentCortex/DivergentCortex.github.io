# Documentation index

[Local showcase setup](SETUP.md) covers the build, server, and reboot commands.


## Showcase

- [README](../README.md): what the public demo shows and how to open it.
- [Architecture](ARCHITECTURE.md): site boundaries, data, publishing and remaining public cleanup.
- [Configuration](CONFIGURATION.md): local data, fixtures and privacy requirements.
- [Visitor walkthroughs](VISITOR_WALKTHROUGHS.md): what a visitor can try on each page.
- [Demo data plan](DEMO_DATA_PLAN.md): the demonstration fleet scenario and its directives. A plan, not a statement of what is built.
- [Design](DESIGN.md): the site's design contract, covering Foundation ownership, typography and light, shell, controls, data and sample states, accessibility and rendered verification.
- [Changelog](CHANGELOG.md): project history, including the original area handoff changelogs and old-screen inventory. This is the file the reboot and the site read for the current slot. A local checkout can also hold a separate root `CHANGELOG.md`, which Git ignores; it is not a link to this file and new entries do not belong in it.

## Visage and Foundation handoff

- [Card information](CARD_INFO.md): the card-help contract retained for review.
- [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md): a census of which cards, wells, tables, dialogs, buttons and charts come from Foundation and which the page builds, recorded at `cc37619`. Its findings describe the showcase at that revision and predate later Foundation synchronizations. Route reusable gaps to Visage Foundation under [Architecture](ARCHITECTURE.md).
- [Foundation harness mapping](FOUNDATION_HARNESS_MAPPING.md): historical migration assessment, including the per-element harness mapping, gap list and source comparison. Use [Architecture](ARCHITECTURE.md) for current ownership.
- The #3667 Foundation drift map was retired into `.archive/` after the conformance report superseded its census; it remains in Git history.

[Architecture](ARCHITECTURE.md) defines Visage as upstream and this showcase as downstream. [Card information](CARD_INFO.md) carries the maintained card-help direction.

Synapse status values come from the source data, and formula wording lives in page help configuration; the rules are in [Design](DESIGN.md) and [Configuration](CONFIGURATION.md).

## Value states

[Design](DESIGN.md#ledger-and-value-states) describes how the showcase applies the Visage Foundation value-state treatments.

## Repository, release and CI files

| File | What it does | Callers |
| --- | --- | --- |
| [`README.md`](../README.md) | Front door: products, prerequisites, quickstart, verification commands, license. | Readers |
| [`SECURITY.md`](../SECURITY.md), [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md), [`LICENSE`](../LICENSE) | Private reporting policy, contribution rules, conduct code, MIT license. | GitHub community profile |
| [`.github/CODEOWNERS`](../.github/CODEOWNERS), [`pull_request_template.md`](../.github/pull_request_template.md), [`ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE), [`dependabot.yml`](../.github/dependabot.yml) | Review ownership, PR and issue templates, dependency updates. | GitHub |
| [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) | Builds and audits source on push or PR; publishes successful main builds to Pages. | GitHub Actions |
| [`ops/check-demo-data.py`](../ops/check-demo-data.py) | Fails the public build when demo data has an empty name field, an empty Palimpsest column or a Telemetry reading the capture does not hold that the gap list does not name, or when the gap list names a gap that no longer exists. | `ops/build-pages.sh` |
| [`ops/demo-data-gaps.json`](../ops/demo-data-gaps.json) | The areas the demo data check reads (`areas`), those also checked for empty columns (`empty_columns_in`), the name fields and the known gaps with their reasons. | `ops/check-demo-data.py` |
| [`ops/build-showcase.sh`](../ops/build-showcase.sh) | Builds the local showcase into `.runtime/showcase/site` through `project_paths.sh` and `shlogger`, then installs the entry pages and the Library tools (it passes `--tools` to the installer). | Developer; see [Setup](SETUP.md) |
| [`ops/build-pages.sh`](../ops/build-pages.sh) | Checks flow scenarios and demo data, builds disposable public output under `.runtime/pages-site/` through `project_paths.sh` and `shlogger`, installs the entry pages and Library tools, and runs the scrub, analytics and audit steps. | GitHub Actions, developer |
| [`ops/scrub-pages.py`](../ops/scrub-pages.py) | Removes private labels and project tokens from generated public output. | `ops/build-pages.sh` |
| [`ops/install-analytics.py`](../ops/install-analytics.py) | Adds the Cloudflare Web Analytics beacon (`ops/cloudflare-web-analytics.html`) and the Google Analytics tag (`ops/google-analytics.html`) to every generated or copied HTML page; framed Library embeds load them only in the top window. | `ops/build-pages.sh` |
| [`ops/audit-pages.py`](../ops/audit-pages.py) | Required-route, publication-page, staged Library tool route and download file, restricted-term, JSON, HTML-reference, CSS-asset, metadata, structured-data, robots/sitemap and analytics-tag audit of public output; also rejects a trailing-slashless `href` or local address in `web/config/site.json` and a trailing-slashless directory link in generated HTML. | `ops/build-pages.sh` |
| [`.pre-commit-config.yaml`](../.pre-commit-config.yaml) | Local pre-commit hooks. | Contributors |

## Site configuration and build files

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`web/config/site.json`](../web/config/site.json) | Published website configuration: site name and context, `foundation.dir`, paths, `api.service_name`, `portal.doors`, `areas` and `pages`. Door and page `href` values use the trailing-slash directory form; `areas[].route_namespace` has no slash; `areas[].endpoints` is absent for a static-only area; `paths.changelog` names the version source; no local address is present. | Keys `site`, `foundation`, `paths`, `api`, `portal`, `areas`, `pages`, `home`, `home_door` | `web/site.config.ts`, `web/area_registry.ts`, `web/pages/portal/doors.ts`, `web/site_settings.py`, `web/vite.config.ts`, `web/vite.showcase.config.mts`, `ops/audit-pages.py` |
| `web/config/site.local.json` | Untracked machine-local overlay carrying the addresses the published file omits: `api.host`, `api.port`, `api.url`, `api.cors_origins`, `frontend.host`, `frontend.port`, and per-area `backend_url`, `grouped_backend_url`, `netdata_url` and `mcp` paths. Objects merge by key and an `areas` entry merges into the entry with the same `id`. | Keys over `site.json`; gitignored and never copied by `create-site` | `web/site_settings.py` (`pyconfig.merge_config`), `web/vite.config.ts` (`tsconfig` `loadConfig` and `mergeConfig`) |
| [`web/site_settings.py`](../web/site_settings.py) | Sole Python reader of the site configuration: merges `site.local.json` over `site.json`, resolves relative paths against `web/` and names the possible files when a setting is missing. | `load_settings` | `web/run.py`, `web/main.py`, `web/area_routers.py`, `web/tests/` fixtures and suites |
| [`web/area_routers.py`](../web/area_routers.py) | Rejects a duplicate area id or namespace, then mounts the site's endpoint modules plus those of each area that declares `endpoints`; static-only areas are logged and mount nothing. | `discover_routers` | `web/main.py`, `web/tests/unit/test_areas.py` |
| [`web/main.py`](../web/main.py) | Site API factory on Foundation: loads settings, supplies router discovery and opens an area's database reader when it names `reader_secret`. | `build_app` | uvicorn, started by `web/run.py`; `web/tests/e2e/test_site_e2e.py` |
| [`web/run.py`](../web/run.py) | Starts the site API under the configured Foundation's uvicorn. Endpoints and errors are in the [API index](../web/api/index.md). | `main` | Developer; `web/tests/` live-site suite |
| [`web/vite.config.ts`](../web/vite.config.ts) | Website Vite entry for dev and generated sites: reads the overlay through `tsconfig`, initializes `cfg.frontend.log`, passes host, port and `api.url` to Foundation's `createViteConfig.ts` (which proxies `/api` and `/health`) and adds `/api/client-log` and `/upstream/{palimpsest,synapse,telemetry}` proxies. | Default async config | `npm run dev -- --config`, `npm run build -- --config`, `web/tests/e2e/test_frontend_e2e.py` |
| [`web/vite.showcase.config.mts`](../web/vite.showcase.config.mts) | Showcase Vite configuration: calls Foundation's factory with `web/site.config.ts`, sets `VITE_SHOWCASE` and the Library defines, adds `showcaseVersionManifest` (`version.json`), and adds the `showcase-prerender` plugin. Its `buildApp` hook compiles the `client` and `ssr` environments, collects per-route assets, prerenders every route with `prerenderShowcaseRoute` inside `withShowcaseFetch` (fixture reads from repository files for `127.0.0.1`; failures log target, path and error code through `tslogger` to the `cfg.frontend` log under `logs/`; 404 for a missing file, 500 for another read error), checks each result with `assertRouteStyled` and writes `.runtime/showcase/ssr/prerendered.json`. | Default async config | `ops/build-showcase.sh`, `ops/build-pages.sh`, `reboot.json` |
| [`web/routeAssets.ts`](../web/routeAssets.ts) | `collectShowcaseRouteAssets` builds `headLinksByRoute` and `linkedStylesByRoute` from the Vite client `RolldownOutput`: `STATIC_ROUTE_MODULES` maps the portal, the Library index, the six product routes and Engram's seven subroutes, and `routeModules()` adds `/library/<id>` for each item in `library.json` `products`, `articles` and `publications`; the chunk walk collects each route's stylesheets and `modulepreload` scripts with the build's woff2 font preloads. `assertRouteStyled` fails the build when prerendered markup uses a class whose stylesheet the route does not link. | `collectShowcaseRouteAssets`, `assertRouteStyled`, `ClientOutput` | `web/vite.showcase.config.mts` |
| [`web/features/ssr/prerenderShowcase.ts`](../web/features/ssr/prerenderShowcase.ts) | Server render entry: `prerenderShowcaseRoute(path)` creates a `QueryClient` (`retry: false`, `staleTime: Infinity`), seeds the workspace routes (`/axon`, `/myelindrite`, `/telemetry`, `/synapse`, `/palimpsest`, `/engram` and its subroutes) with `fetchQuery`, fails when any seeded query is not `success` with data, and renders through `prerenderRoute`, returning dehydrated query state for seeded routes. | `prerenderShowcaseRoute`, `PrerenderResult` | `web/vite.showcase.config.mts` (compiled to `.runtime/showcase/ssr/prerender.mjs`) |
| [`foundation/frontend/index.html`](../foundation/frontend/index.html) | Vite entry document for the showcase build: the head assets and `#root` shell the showcase installer replaces per route. | n/a | Vite build (`web/vite.showcase.config.mts`) |
| [`foundation/frontend/src/main.tsx`](../foundation/frontend/src/main.tsx) | Browser entry: compares `data-route` and the query-view guard, parses `__CORTEX_QUERY_STATE__`, resets hydrated query timestamps, then `hydrateRoot` with `onRecoverableError` logging through `@modules/tslogger/browser` when the prerendered markup matches, or clears the root and mounts fresh with `createRoot`. | module side effect | `foundation/frontend/index.html` |
| [`foundation/frontend/src/App.tsx`](../foundation/frontend/src/App.tsx) | Root component passing dehydrated query state to `Runtime`. | `App` | `main.tsx` |
| [`foundation/tools/scaffold.py`](../foundation/tools/scaffold.py) | `create-site` template copy: writes `site.name` and `foundation.dir`, installs `config/root/` payload files, links `_modules`, and excludes runtime, cache, build, compiled and `site.local.json` files. | `scaffold` | `foundation/tools/cli.py`, `foundation/tools/tests/test_create_site_e2e.py` |
| [`project_paths.js`](../project_paths.js) | Node path interface loaded by `jspaths` `loadProjectPaths`: defines `PROJECT_ROOT`, `LOGS`, `RUNTIME`, `WEB` and `FOUNDATION` from the script's own location. | Module exports | `ops/install-showcase-entrypoints.mjs`, `ops/install-library-entrypoints.mjs` |
| [`project_paths.sh`](../project_paths.sh) | Bash path interface loaded by `shpaths` `load_project_paths`: defines the same five anchors. | Sourced variables | `ops/build-showcase.sh`, `ops/build-pages.sh`, `reboot.sh` |
| [`_modules/js/`](../_modules/js/INDEX.md) | Vendored canonical JavaScript families used by the build and reboot: `jslogger` (CMTrace logger), `jspaths` (path helpers and `loadProjectPaths`), `jsversion` (manifest version reader), `jsdates` and `jserrors` (used by `jslogger`). | `index.js` per family | `project_paths.js`, `ops/install-showcase-entrypoints.mjs`, `ops/install-library-entrypoints.mjs`, `ops/reboot/read_manifest_version.cjs`, Foundation test drivers |
| [`_modules/sh/`](../_modules/sh/INDEX.md) | Vendored canonical Bash families sourced by the build and reboot: `shpaths` (`paths.sh`, `load_project_paths`), `shlogger` (`logger.sh`, CMTrace logger), `shconfig` (`config.sh`, declaration loading) and `shdates` (`dates.sh`). | Family `.sh` entry files | `ops/build-showcase.sh`, `ops/build-pages.sh`, `reboot.sh`, `ops/reboot/site_server.sh` |
| [`_modules/ts/`](../_modules/ts/INDEX.md) | Vendored canonical TypeScript families for the frontend, including `tslogger` (browser and SSR logging) and `tsconfig`. | `INDEX.md` per family | `foundation/frontend/src/main.tsx`, `web/vite.showcase.config.mts`, Foundation frontend test drivers |

## Local rebuild, reboot and logs

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`reboot.sh`](../reboot.sh) | Checks declared builds against the last successful build, rebuilds stale ones into staging, swaps the output, restarts the local site server, probes the site and announces the outcome; writes `logs/divergentcortex.reboot_YYYYMMDD.log`. | `reboot.sh` | Operator; see [Setup](SETUP.md#legacy-reboot-workflow) |
| [`reboot.json`](../reboot.json) | Deployment declaration: one `showcase` build (`foundation/frontend`, outputs, `config_files` including the Library tool and builder sources, `post_swap` calling `ops/install-showcase-entrypoints.mjs ... --tools`), static server on port 8000 and readiness probes. | JSON keys | `reboot.sh`, `ops/reboot/reboot_paths.sh` |
| [`ops/reboot/`](../ops/reboot/) | Reboot modules: `reboot_paths.sh` (declaration and paths), `reboot_versions.sh` (changelog slot via `pyversion`, manifest version via `read_manifest_version.cjs`, Git SHA), `reboot_build.sh` (freshness, staging, swap, rollback), `reboot_units.sh`, `reboot_server.sh`, `reboot_health.sh` and `reboot_announce.sh`; also `read_manifest_version.cjs`, `buildInputs.ts`, `site_server.sh` and `tests/contract.sh`. | Sourced by `reboot.sh` | `reboot.sh`; `site_server.sh` is started by the user service |
| [`logs/README.md`](../logs/README.md) | Log files the repository writes, their writers, how to read a reboot run, and known gaps. The only tracked file under `logs/`. | n/a | Operators, developers |
| [`ops/systemd/divergentcortex-site.service`](../ops/systemd/divergentcortex-site.service) | User service that starts the local demonstration server at boot through `ops/reboot/site_server.sh`. | `systemctl --user enable --now` | [Setup](SETUP.md#local-hostname) |
| [`ops/routing/divergentcortex-demo.conf`](../ops/routing/divergentcortex-demo.conf) | Apache route forwarding `http://divergentcortex.demo/` to the demo server on 127.0.0.1:8000. | Local service router include | [Setup](SETUP.md#local-hostname) |

## Website tests

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`run_site_tests.sh`](../web/tests/run_site_tests.sh) | Runs the unit suite and `e2e/test_site_e2e.py` on the Foundation virtual environment's pytest. | Web, Foundation and modules `py` directories, then pytest arguments | Developer; see [Web index](../web/index.md#backend-verification) |
| [`conftest.py`](../web/tests/conftest.py) | Shared settings, test-log, app and two-site fixtures. | `real_settings`, `app_settings`, `area_settings`, `area_app`, `live_sites` | pytest suites |
| [`unit/test_areas.py`](../web/tests/unit/test_areas.py) | Area registration, static-only area assembly and Palimpsest and Synapse relay transport. | pytest | `run_site_tests.sh` |
| [`unit/test_site_settings_overlay.py`](../web/tests/unit/test_site_settings_overlay.py) | The `site.local.json` merge over `site.json`. | pytest | `run_site_tests.sh` |
| [`unit/`](../web/tests/unit) `test_client_log.py`, `test_synapse_*.py`, `test_zeek_bandwidth.py`, `test_usage_daily.py`, `test_chart_failures.py` | Browser log ingestion, Synapse reads and relays, Zeek bandwidth accounting, chart transport and chart-runner failure paths. | pytest | `run_site_tests.sh` |
| [`e2e/test_site_e2e.py`](../web/tests/e2e/test_site_e2e.py) | The site reads `site.json`, owns its endpoints and runs on Foundation, checked on two generated sites. | pytest | `run_site_tests.sh` |
| [`run_chart_e2e.sh`](../web/tests/run_chart_e2e.sh) | Opt-in runner for `test_chart_e2e.py`, `test_areas_e2e.py` and `test_frontend_e2e.py`. Its `cinematic` mode names `test_cinematic_e2e.py`, which is not in this repository. | Web, Foundation, modules and evidence directories, then mode | Developer |
| [`fixtures/`](../web/tests/fixtures) | Generated-site, V7, chart and frontend fixtures. | Imported modules | `conftest.py` and the suites |

## Portal

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`PortalPage.tsx`](../web/pages/portal/PortalPage.tsx) | Default export for `/`. | `PortalPage` | The portal page entry |
| [`Portal.tsx`](../web/pages/portal/Portal.tsx) | Revolving doorways and, when `VITE_SHOWCASE` is set, the side panels (with an **Engineering article** button) and the overview card. | `Portal` | `PortalPage.tsx` |
| [`DepthView.tsx`](../web/pages/portal/DepthView.tsx) | Foundation `Dialog` for a door's engineering depth object. The portal does not mount it. | `DepthView` | No importer |
| [`DepthSection.tsx`](../web/pages/portal/DepthSection.tsx) | One expandable architecture or engineering item inside `DepthView`. | `DepthSection` | `DepthView.tsx` |
| [`depthTypes.ts`](../web/pages/portal/depthTypes.ts) | Types for the depth object `DepthView` takes. | `DepthItem`, `DepthLink`, `ProductDepth` | `DepthView.tsx`, `DepthSection.tsx` |
| [`doors.ts`](../web/pages/portal/doors.ts) | Reads `portal` in `web/config/site.json`; throws when `portal.doors` is empty. | `doors`, `tagline`, `title`, `PortalDoor` | `Portal.tsx`, `web/site.config.ts`, `web/pages/library/doorIdentity.tsx` |
| [`showcase.json`](../web/pages/portal/showcase.json) | Overview (title, text, one piece per product with its link; the title and pieces are not rendered) and per-door side-panel copy: purpose, fit, scenarios, capabilities and what to try, with a tour link on Synapse. The `library` entry also sets `capabilities_label`, `try_label` and `demo_label`. | Top-level keys `overview` and one per door id | `Portal.tsx` |
| [`Portal.css`](../web/pages/portal/Portal.css) | Portal-only styling. Its `.portal__depth*` rules style `DepthView`, which is not mounted. | n/a | `Portal.tsx` |
| [`index.html`](../index.html) | Generated portal entry document: prerendered portal markup, per-route stylesheet, font and modulepreload links, and its title, description, canonical, social preview and JSON-LD metadata. | n/a | Static host |
| [`synapse/`, `myelindrite/`, `palimpsest/`, `telemetry/`, `axon/`, `engram/` `index.html`](../synapse/index.html) | Generated entry document for each product route (Engram has one per route) and the Library pages, each with prerendered markup, per-route stylesheet, font and modulepreload links, and its own title, description, canonical, social preview and JSON-LD metadata. | n/a | Static host |

## Library

Public engineering articles at `/library/` and `/library/<id>/`; the [area guide](../web/pages/library/README.md) and [Architecture](ARCHITECTURE.md#library) describe it.

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`registration.tsx`](../web/pages/library/registration.tsx) | Area registration, one route for the index and one per entry, and the area summary. | `registerLibrary` | `web/area_registry.ts` |
| [`LibraryPage.tsx`](../web/pages/library/LibraryPage.tsx) | Index and article reader; sets the document title. | Default export | `registration.tsx` |
| [`EcosystemDiagram.tsx`](../web/pages/library/EcosystemDiagram.tsx) | Rail of system cards from the operator down, each with its statement; peers share one titled card. | `EcosystemDiagram` | `LibraryPage.tsx` |
| [`doorIdentity.tsx`](../web/pages/library/doorIdentity.tsx) | A product card's title mark and accent in its portal door light. | `doorIdentity` | `LibraryPage.tsx`, `EcosystemDiagram.tsx` |
| [`library.json`](../web/pages/library/library.json) | Title, description, author, `diagram`, `products[]` (each with a diagram `statement`), `articles[]` and `publications[]`. | Top-level keys | `registration.tsx`, `LibraryPage.tsx`, `PublicationArticle.tsx`, `EcosystemDiagram.tsx`, `web/routeAssets.ts`, `ops/install-library-entrypoints.mjs`, `ops/library-publication.mjs`, `ops/install-showcase-entrypoints.mjs` |
| [`ops/install-library-entrypoints.mjs`](../ops/install-library-entrypoints.mjs) | Library route metadata, the reference models and publications the build passes to React, the staged Library tools (Synapse chart, Flow Storm builder seeded from the deployment pipeline example, Mind Storm, downloads), the check that each publication's `/library/` embed and download file exists under the destination, and `robots.txt` contents. | `libraryPages`, `libraryReferences`, `libraryPublications`, `installLibraryTools`, `ensureShowcaseBuildLog`, `discoveryFiles` | `ops/install-showcase-entrypoints.mjs`, `web/vite.showcase.config.mts` |
| [`FlowStormFigure.tsx`](../web/pages/library/FlowStormFigure.tsx) | Mounts a Flow Storm chart in React and loads the engine once on first use. | `FlowStormFigure`, `loadEngine` | `workspace/LibraryWorkspace.tsx` |
| [`workspace/LibraryWorkspace.tsx`](../web/pages/library/workspace/LibraryWorkspace.tsx) | Workflow tabs and scenario playback over one config, and the folded technical reference. | `LibraryWorkspace`, `LibraryReference`, `openReference` | `LibraryPage.tsx`, `PublicationArticle.tsx` |
| [`workspace/flowReference.js`](../web/pages/library/workspace/flowReference.js) (types in `flowReference.d.ts`) | Reads a Flow Storm config as the reference model: overview, stages of ordered steps, decision outcomes, engineering-decision notes and scenarios. | `referenceModel`, `titleOf` | `workspace/LibraryWorkspace.tsx`, `ops/install-library-entrypoints.mjs`, `ops/library-publication.mjs` |
| [`workspace/FlowReference.tsx`](../web/pages/library/workspace/FlowReference.tsx) | Draws the reference model with Foundation `Card`, `Pill` and `SectionHeader`. | `FlowReference`, `FlowStage` | `workspace/LibraryWorkspace.tsx`, `PublicationArticle.tsx` |
| [`workspace/LibraryWorkspace.css`](../web/pages/library/workspace/LibraryWorkspace.css) | Layout of the workspace, the reference and publication prose. | Stylesheet | `workspace/LibraryWorkspace.tsx`, `workspace/FlowReference.tsx` |
| [`workspace/chartPanel.ts`](../web/pages/library/workspace/chartPanel.ts) | Adds domain and product text to a selected chart step and lights parallel branches during playback. | `appendContext`, `markParallel`, `clearStepNote` | `workspace/LibraryWorkspace.tsx` |
| [`workspace/focusConfig.ts`](../web/pages/library/workspace/focusConfig.ts) | Narrows a config to one workflow's domains. | `focusConfig` | `workspace/LibraryWorkspace.tsx` |
| [`flow-storm/`](../web/pages/library/flow-storm/) | Copy of the Flow Storm engine, its schema and types; `configs/` holds the Library's flow configs. | `window.FlowStorm` | `FlowStormFigure.tsx`, `workspace/LibraryWorkspace.tsx`, `ops/install-library-entrypoints.mjs`, `ops/library-publication.mjs` |
| [`synapse-flow.html`](../web/pages/library/synapse-flow.html) | Standalone Synapse chart page, installed at `/library/synapse/flow.html`. | Page | `ops/install-library-entrypoints.mjs` |
| [`coverage/synapse.md`](../web/pages/library/coverage/synapse.md) | Where each section of the former Synapse article lives in its config. | Document | Readers |
| [`ops/check-flow-scenarios.mjs`](../ops/check-flow-scenarios.mjs) | Fails the public build when a scenario step has no edge from the step before it. | Script | `ops/build-pages.sh` |
| [`PublicationArticle.tsx`](../web/pages/library/PublicationArticle.tsx) | A technology page or engineering article from `__LIBRARY_PUBLICATION__`: header, demonstration, sections, related pages. | `PublicationArticle`, `publications`, `Publication` | `LibraryPage.tsx` |
| [`ops/library-publication.mjs`](../ops/library-publication.mjs) | Resolves `library.json` `publications[]` from their sources (Mindmap docs, Flow Storm configs, product details, schemas) to prose sections or a flow stage; markdown renderer. | `publicationPages`, `renderMarkdown`, `docSection`, `leadText` | `ops/install-library-entrypoints.mjs` |
| [`ops/sync-mindmap.sh`](../ops/sync-mindmap.sh) | Copies the Mindmap docs, Flow Storm builder and Mind Storm files into `web/pages/library/mindmap/`. | Script | Run by hand after a Mindmap change |
| [`mindmap/`](../web/pages/library/mindmap/) | Copy of the Mindmap docs and pages the technology pages are built from. | Files | `ops/library-publication.mjs`, `ops/install-library-entrypoints.mjs` |
| [`ops/install-showcase-entrypoints.mjs`](../ops/install-showcase-entrypoints.mjs) | Writes each route's entry document from the Vite client entry head assets, the route's prerendered markup and `headLinks`, and metadata from `showcase-metadata.json` and `library.json`; adds per-route stylesheet, font and modulepreload links, the `<noscript>` dialog hide and the dehydrated query state. Rejects unknown flags with exit status 2 and initializes the showcase build log once per process; the `--tools` option also stages the Library tools (`installLibraryTools`) before adding their metadata. Takes an optional source entry and destination. | Script | `ops/build-showcase.sh`, `ops/build-pages.sh`, `reboot.json` `post_swap` |

## Synapse Watch and Fleet code

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`SynapseWorkspace.tsx`](../web/pages/synapse/SynapseWorkspace.tsx) | Watch page: project scope buttons with served group counts, and the Fleet modal's scope and opening agent. | `SynapseWorkspace` | Area registry |
| [`boards/FleetBoard.tsx`](../web/pages/synapse/boards/FleetBoard.tsx) | Fleet roster cards under their project headings, selection, showcase command preview (no command is sent) and missing-response states. | `FleetBoard` | `SynapseWorkspace.tsx` |
| [`boards/FleetToolbar.tsx`](../web/pages/synapse/boards/FleetToolbar.tsx) | Activity radio group with arrow-key movement, Select all, All projects and Pause motion. | `FleetToolbar` | `boards/FleetBoard.tsx` |
| [`boards/fleetFilter.ts`](../web/pages/synapse/boards/fleetFilter.ts) | Filter and scope types, and the radio values and labels. | `fleetFilters`, `FleetFilter`, `FleetScope` | `boards/FleetBoard.tsx`, `boards/FleetToolbar.tsx`, `SynapseWorkspace.tsx` |
| [`data/rosterViews.ts`](../web/pages/synapse/data/rosterViews.ts) | Roster readers keyed by request parameters, and per-agent token, readiness and detail records keyed by `agent_id`. Accepts `roster_views` and `agent_details` slices when a capture supplies them. | `rosterViewKey`, `readRosterViews`, `readOnlineRoster`, `readRosterByProject`, `readWorkingByProject`, `readAgentDetails` | `SynapseWorkspace.tsx`, `boards/FleetBoard.tsx`, `boards/ProjectLanes.tsx`, `data/activeProjects.ts`, `data/fleetDetail.ts`, `tasks/readers/agentRosterReader.ts` |
| [`boards/FleetAgentDetail.tsx`](../web/pages/synapse/boards/FleetAgentDetail.tsx) | One seat's identity, liveness, current work, version, tokens and owned tasks, naming each unserved read. | `FleetAgentDetail` | `boards/FleetBoard.tsx` |
| [`boards/ProjectLanes.tsx`](../web/pages/synapse/boards/ProjectLanes.tsx) | One lane per served active project with its working agents and messages. | `ProjectLanes` | `SynapseWorkspace.tsx` |
| [`boards/PlexusProjectCard.tsx`](../web/pages/synapse/boards/PlexusProjectCard.tsx) | Project card with a control per served activity group. Not rendered by the page. | `PlexusProjectCard` | No importer |
| [`data/activeProjects.ts`](../web/pages/synapse/data/activeProjects.ts) | Served active projects with their roster group counts and a colour token. | `readActiveProjects`, `ProjectRow` | `SynapseWorkspace.tsx`; types in `boards/ProjectLanes.tsx`, `boards/PlexusProjectCard.tsx` |
| [`data/fleetDetail.ts`](../web/pages/synapse/data/fleetDetail.ts) | One seat's captured roster row and its token, readiness and task records from `post_api`. | `readSeatRow`, `readSeatDetail` | `boards/FleetAgentDetail.tsx` |
| [`data/messageViews.ts`](../web/pages/synapse/data/messageViews.ts) | Message responses keyed by request parameters, and the hand-off copy projection. | `messageViewKey`, `readMessageViews`, `readCopyProjection` | `SynapseWorkspace.tsx`, `boards/ProjectLanes.tsx`, `threads/` |
| [`data/threadTopics.ts`](../web/pages/synapse/data/threadTopics.ts) | Captured topic responses, unchanged. | `readThreadTopics` | `SynapseWorkspace.tsx`, `threads/RespondDialog.tsx`; types in `threads/RespondForm.tsx` |
| [`config/agents.json`](../web/pages/synapse/config/agents.json) | Agent captures. Watch and Fleet read it through `data/rosterViews.ts` and `data/fleetDetail.ts`; the [area guide](../web/pages/synapse/config/README.md) describes the file layout. | Top-level keys | `showcaseTransport.ts` |

## Synapse threads and Respond

Paths in the Callers column are under `web/pages/synapse/`. Showcase actions change page state or the clipboard; nothing is sent.

| File | What it does | Callers |
|---|---|---|
| [`threads/ThreadsPanel.tsx`](../web/pages/synapse/threads/ThreadsPanel.tsx) | Watch thread card with filters, help and hand-off bar | `SynapseWorkspace.tsx` |
| [`threads/ThreadMessages.tsx`](../web/pages/synapse/threads/ThreadMessages.tsx) | Message rows with staging, Respond, edit, rename and delete | `threads/ThreadsPanel.tsx`; its types elsewhere |
| [`threads/ThreadControls.tsx`](../web/pages/synapse/threads/ThreadControls.tsx) | Filter and order choices; "to you" is disabled | `threads/ThreadsPanel.tsx`; its types elsewhere |
| [`threads/ThreadHandoffBar.tsx`](../web/pages/synapse/threads/ThreadHandoffBar.tsx) | Copy unsent, selected or last N, mark read and reset | `threads/ThreadsPanel.tsx` |
| [`threads/RespondDialog.tsx`](../web/pages/synapse/threads/RespondDialog.tsx) | Reply and Steer dialog | `SynapseWorkspace.tsx` |
| [`threads/RespondForm.tsx`](../web/pages/synapse/threads/RespondForm.tsx) | Destination, correlation, kind, topic and message fields | `threads/RespondDialog.tsx` |
| [`threads/RespondResult.tsx`](../web/pages/synapse/threads/RespondResult.tsx) | The prepared payload with a copy control | `threads/RespondDialog.tsx` |
| [`threads/respondDraft.ts`](../web/pages/synapse/threads/respondDraft.ts) | Draft defaults, relinking and blocking reasons | `threads/RespondForm.tsx`; types in `RespondDialog` and `useRespondDialog` |
| [`threads/respondPayload.ts`](../web/pages/synapse/threads/respondPayload.ts) | Post payload shape and `@system` addressing | `threads/RespondForm.tsx`, `threads/respondDraft.ts`; types in `RespondDialog` and `RespondResult` |
| [`threads/useRespondDialog.ts`](../web/pages/synapse/threads/useRespondDialog.ts) | Dialog open state, return focus and kept draft | `SynapseWorkspace.tsx`; types in `RespondDialog` |
| [`threads/useThreadSelection.ts`](../web/pages/synapse/threads/useThreadSelection.ts) | Filter, order, topic and hand-off selection state | `SynapseWorkspace.tsx`; types in `ThreadsPanel` and `ThreadHandoffBar` |

## Synapse pop-out pieces and checks

| File | What it does | Callers |
|---|---|---|
| [`boards/PerformanceBoard.tsx`](../web/pages/synapse/boards/PerformanceBoard.tsx) | Fleet summary cards from the scoreboard-summary view and the scoreboard leaderboard | `SynapseWorkspace.tsx` |
| [`boards/SystemBoard.tsx`](../web/pages/synapse/boards/SystemBoard.tsx) | Service rows without service controls | `SynapseWorkspace.tsx` |
| [`tasks/EfficiencyHelp.tsx`](../web/pages/synapse/tasks/EfficiencyHelp.tsx) | Efficiency help in the Foundation source dialog | `tasks/TaskEfficiencyView.tsx` |
| [`popouts/readers/fleetDecisionsReader.ts`](../web/pages/synapse/popouts/readers/fleetDecisionsReader.ts) | Captured decisions response | `popouts/RoadmapView.tsx` |

## Synapse guided tour

The tour exists only in the showcase build (`import.meta.env.VITE_SHOWCASE`). The Walkthrough button in the Watch tray, or a `tour` query parameter, opens the intro dialog; its Start button plays the tour automatically and its manual button leaves each click to the visitor. On a local host, `author` in the address adds the [timing recorder](../web/pages/synapse/README.md#recording-timings); `tests/tourTiming.test.mjs` pins the timing lookups, the recorded-click split, the stored-profile shape and one distinct profile key per step. The tour layer is page-local and changes no Foundation component. Paths are under `web/pages/synapse/`. [`config/walkthrough.json`](../web/pages/synapse/config/walkthrough.json) holds the intro, every step's copy, the context and identity readings, the terminal example and the `pacing` values (`preview_ms` 3000, `transition_ms` 550, typing per character, reading minimum, base, per-character and maximum, pointer and retry milliseconds). [`config/walkthrough-timing.json`](../web/pages/synapse/config/walkthrough-timing.json) holds recorded durations per step at 1x, keyed by the step's `selector` and `title`; it ships empty. A step named there plays the durations it records (its typing budget, action waits and pointer rests), divided by the playback speed; every value it does not record uses the formula. The format is in the [page guide](../web/pages/synapse/README.md#walkthrough-timing-profile). Each time the tour enters a new application view (a page, the Fleet agent detail or a modal) it shows that view undimmed for `preview_ms`, animates the spotlight and callout in over `transition_ms`, and only then starts typing and reading timers. Back and Next skip the preview. The tour tells the overnight scenario: its `stories` array holds 33 beats from 17:02 to 07:15 in clock order, and the tour opens from the intro question straight into the 17:02 beat (no generic orientation segment runs before it). Each beat carries `clock` (the scenario time shown beside the step count), `rows` (the storyboard times it covers), a `selector`, and `title`, `before`, `why` and `after` copy. Optional fields: `project` (whose Threads the beat reads; default `stories_project_path`), `page` (`fleet`, `tasks` or `settings`: the beat opens that view and works in it), `task` (the task the Tasks view opens on, #3140 at 17:16), `act` (the highlighted control must be clicked, by the visitor or by autoplay, before the beat moves on), `revise` (the 17:44 beat records a specification revision, then shows the saved text) and `example` (an illustrative record panel beside the step where the demo holds no screen: 17:46 provider capacity, 23:52 Doctor and Mentor, 02:15 Verity Vulture). The 01:21 beat opens the Huginn and Muninn verdicts in the task ledger, and the 06:38 beat drives the Fleet Compact control for the Axon maestro. The guided Fleet segment (security specialist context, identity, the `skill_id` security skill and the `whisper_note` private note) runs once, after the beat at index `fleet_segment_after`, from the `orientation`, `context_readings`, `identity_readings` and `terminal_example` blocks. `labels` carries the Next and `Finish tour` controls.

| File | What it does | Callers |
|---|---|---|
| `controls/WalkthroughCallout.tsx` | Composes one step: spotlight, step panel with the what-it-is and why-it-matters lines, tour controls, terminal pop-out and, while authoring, the recorder panel | `SynapseWorkspace.tsx` |
| `controls/ShowcaseWalkthrough.tsx` | Earlier step card with Previous, Play, Next and Exit tour; its stylesheet is still imported by `SynapseWorkspace.tsx` | No importer |
| `controls/TourSpotlight.tsx` | Dims the page except the highlighted controls, rings each in its reading colour, pulses a halo (`synapse-tour-scrim__pulse`) on the control about to be clicked and draws the pointer on it | `controls/WalkthroughCallout.tsx` |
| `controls/TourTransport.tsx` | Always-visible Back, Play or Pause, advance, Slower and Faster (0.5x to 2x in 0.25 steps) and Exit | `controls/WalkthroughCallout.tsx` |
| `controls/TourTerminal.tsx` | Kitty-style terminal pop-out for the Context step, from `terminal_example` | `controls/WalkthroughCallout.tsx` |
| `controls/GuideText.tsx` | Types step text out character by character; reduced-motion and screen-reader readers get it whole | `controls/WalkthroughCallout.tsx` |
| `controls/useTourPresentationPhase.ts` | `useTourPresentationPhase({viewKey, speed, skipToken})`: returns `phase` (`preview`, `entering`, `presented`) and `skipPreview`; resets to `preview` when the view key changes; speed changes rescale the remaining preview; reduced motion skips `entering` | `controls/WalkthroughCallout.tsx`, `controls/GuideText.tsx` |
| `controls/useTourAnchors.ts` | Finds the real target controls, marks them, and measures their boxes and the dialog offset; scrolls a control to the middle of the view when another element (a sticky table header) covers its centre | `controls/WalkthroughCallout.tsx` |
| `controls/useTourAutoplay.ts` | Autoplay: waits the step's next recorded action duration, or typing plus reading dwell when that action has no recording; rests the pointer; performs the real action; repeats. Holds the step's unplayed recorded actions as a queue, refilled for a new step, a replay or a new recording. A trusted click or key press outside the playback controls pauses; pauses after 12 failed looks for a control | `SynapseWorkspace.tsx` |
| `controls/tourPlayback.ts` | `planTourStep`: picks the control to press or text to enter for the current step | `controls/useTourAutoplay.ts` |
| `controls/tourTiming.ts` | `RecordedStep` and `RecordedAction` types, `stepKey` (a step's `selector` and `title` joined as its profile key), the `actionTiming` and `characterPace` lookups that choose a recorded value or the formula, `recordedAction` (splits a timed click into wait and pointer rest) and `isRecordedSteps` (stored-data shape check) | `controls/tourPacing.ts`, `controls/useTourAutoplay.ts`, `controls/WalkthroughCallout.tsx`, `controls/useTimingRecorder.ts`, `controls/tourTimingStore.ts`, `SynapseWorkspace.tsx`, `tests/tourTiming.test.mjs` |
| `controls/tourPacing.ts` | Preview and transition durations, typing, dwell (`base_ms` + characters x `per_character_ms`, bounded by `minimum_ms` and `maximum_ms`), pointer and retry durations, divided by the playback speed (transition is not scaled). A step's browser recording, otherwise its entry in `config/walkthrough-timing.json`, replaces its typing pace and its action wait and pointer rest; a step with neither uses the formula | `controls/useTourAutoplay.ts`, `controls/GuideText.tsx`, `controls/WalkthroughCallout.tsx`, `controls/useTourPresentationPhase.ts`, `controls/useTimingRecorder.ts` |
| `controls/tourTimingStore.ts` | The authoring switch (local host and `?author`); loads, saves, discards and exports the browser's timings, which playback reads ahead of the shipped profile; sends an authoring visit's log records to the console in the showcase build | `controls/tourPacing.ts`, `controls/useTimingRecorder.ts`, `SynapseWorkspace.tsx` |
| `controls/useTimingRecorder.ts` | Times each click the author makes on an enabled control under a step; pause, resume, stop, retake, save, discard and export | `SynapseWorkspace.tsx` |
| `controls/TimingRecorderPanel.tsx` | The recorder panel shown inside the tour layer while authoring. Use and export steps are in the [page guide](../web/pages/synapse/README.md#recording-timings) | `SynapseWorkspace.tsx` |
| `controls/tourCopy.ts` | Chooses the words a step shows: introduction, opened state or result | `controls/WalkthroughCallout.tsx` |
| `controls/tourOutline.ts` | `TOUR_STEP_COUNT` (story beats plus the Fleet segment, 42 steps) and `tourStepNumber`, the visitor's position counted from one | `SynapseWorkspace.tsx` |
| `controls/tourPlacement.ts` | Chooses the side of the target where the step panel fits and the edge the controls use | `controls/WalkthroughCallout.tsx` |
| `controls/useStoryReplay.ts` | `useStoryReplay(clock, touring)`: while touring, sets the replay point (`setReplayCursor`) to the thread message id that `config/story-replay.json` records for the step's scenario clock, so Threads and Tasks show only what had happened by then; releases the point when the tour ends | `SynapseWorkspace.tsx` |
| `config/story-replay.json` | Scenario clock label (such as `17:22`) to the thread message id used as the replay point for that step | `controls/useStoryReplay.ts` |
| `controls/useReplayClock.ts` | `useReplayClock(running)`: in the showcase build, steps the replay cursor through `config/replay-clock.json` beats and invalidates the `api-response` queries after each step; restarts at the first beat on every mount and releases the cursor after the last | `SynapseWorkspace.tsx` |
| `config/replay-clock.json` | `interval_ms` (4000) and `beats`, 24 thread message ids in time order, all existing fixture rows | `controls/useReplayClock.ts` |
| `config/walkthrough-timing.json` | Per-step recorded durations at 1x, keyed by a step's `selector` and `title`; empty by default, so every step uses the pacing formula. Format in the [page guide](../web/pages/synapse/README.md#walkthrough-timing-profile) | `controls/tourPacing.ts` |
| `foundation/frontend/src/core/runtime/showcaseReplay.ts` | The replay point: `setReplayCursor`, `replayCursor`, `rememberMessageTimes`, `replayTime`, `statusAsOf`. Withholds rows after the point; invents none | `controls/useReplayClock.ts`, `controls/useStoryReplay.ts`, `showcaseTransport.ts` |
| `controls/tourTypes.ts` | `TourCue` (with `clock`, `rows`, `project`, `page`, `task`, `act`, `revise`, `example`), `TourStepText`, `TourLegendEntry`, `TerminalExample` and `TourRect` types | The other `controls/tour*` files |
| `controls/*.css` | `ShowcaseWalkthrough`, `WalkthroughCallout`, `TourSpotlight`, `TourTransport`, `TimingRecorderPanel` and `GuideText` styles | The matching components |

## Application areas

`web/area_registry.ts` calls each area's registration for the areas listed in `web/config/site.json`.

| Area (`web/pages/<id>/`) | What it does | Entry point |
| --- | --- | --- |
| `palimpsest` | Usage, quotas, forensics, archive, pipeline and system boards over projected fixtures (see [Palimpsest code](#palimpsest-code)). | `registerPalimpsest` (`registration.ts`), `PalimpsestWorkspace.tsx` |
| `synapse` | Watch page and its Fleet, Tasks and other pop-outs. | `registerSynapse` (`registration.ts`), `SynapseWorkspace.tsx` |
| `myelindrite` | Launch preview over example launcher data. | `registerMyelinDrite` (`registration.ts`), `MyelinDriteWorkspace.tsx` |
| `axon` | Governed-operations figures and ledger over `config/axon.json`. | `registerAxon` (`registration.ts`), `AxonWorkspace.tsx` |
| `telemetry` | Overview, CPU, GPU, thermals, network, processes and model lab boards (`areas/`), selected by `?area=`. The showcase reads `config/showcase.json` and shows a fixed 15 minute snapshot. | `registerTelemetry` (`registration.ts`), `TelemetryWorkspace.tsx` |
| `engram` | Knowledge overview, library, knowledge, relationships, processing, audit, search and settings pages over `config/engram.json`; see [Engram code](#engram-code). | `registerEngram` (`registration.ts`), `EngramWorkspace.tsx` |
| `library` | Engineering articles; see [Library](#library). | `registerLibrary` (`registration.tsx`), `LibraryPage.tsx` |

## Telemetry code

Paths are under `web/pages/telemetry/`. [Architecture](ARCHITECTURE.md#telemetry) describes the two data branches and the refresh behavior.

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| `registration.ts` | Area registration and its one route. | `registerTelemetry` | `web/area_registry.ts` |
| `TelemetryWorkspace.tsx` | Shell, area and range selection, area loader, failure notice and dialogs. | `TelemetryWorkspace` | `registration.ts` |
| `TelemetrySummary.tsx` | GPU temperature and VRAM summary table. | `TelemetrySummary` | `registration.ts` |
| `pages.ts` | Sidebar entry per area. | `telemetryPages` | `TelemetryWorkspace.tsx` |
| `areas/OverviewArea.tsx` | CPU, VRAM, RAM, disk and network history cards. | `OverviewArea` | `TelemetryWorkspace.tsx` |
| `areas/CpuArea.tsx` | Utilization, per-core bars, load, scheduler and idle states. | `CpuArea` | `TelemetryWorkspace.tsx` |
| `areas/GpuArea.tsx` | Engine, thermal, power and VRAM history; a reduced set for AMD. | `GpuArea` | `TelemetryWorkspace.tsx` |
| `areas/ThermalsArea.tsx` | Sensors, voltages, fans and fan history. | `ThermalsArea` | `TelemetryWorkspace.tsx` |
| `areas/NetworkArea.tsx` | Traffic and interface cards; outside the showcase, preferred routes, bandwidth by scope and diagnostics. | `NetworkArea` | `TelemetryWorkspace.tsx` |
| `areas/ProcessesArea.tsx` | Top processes by CPU and RAM. | `ProcessesArea` | `TelemetryWorkspace.tsx` |
| `areas/LabArea.tsx` | Model runtimes, llama-server and on-disk models. | `LabArea` | `TelemetryWorkspace.tsx` |
| `controls/HeaderReadouts.tsx` | Machine readings above every area except Network. | `HeaderReadouts` | `TelemetryWorkspace.tsx` |
| `controls/OverviewReadouts.tsx` | A shorter readings strip. Not rendered by the page. | `OverviewReadouts` | No importer |
| `controls/HistoryCard.tsx` | One history chart card with its detail or destination action. | `HistoryCard` | Overview, CPU and GPU areas |
| `controls/TrendChart.tsx` | Time series lines; a loader without a result, unavailable without samples. | `TrendChart` | `HistoryCard`, Network and Thermals areas, `ZeekBandwidth`, `RowsDialog` |
| `controls/BarsChart.tsx` | Ranked or per-item bars. | `BarsChart` | CPU and Processes areas, `RowsDialog` |
| `controls/NetworkApplications.tsx` | Open sockets by application, with a per-application dialog. | `NetworkApplications` | `NetworkArea` |
| `controls/ZeekBandwidth.tsx` | Bandwidth by destination and sampled open flows. | `ZeekBandwidth` | `NetworkArea` |
| `popouts/HelpDialog.tsx` | Card help from `help.config.json` in the Foundation source dialog. | `HelpDialog` | `TelemetryWorkspace.tsx` |
| `popouts/RowsDialog.tsx`, `RowsDialog.css` | A card's expanded history, figures and tables. | `RowsDialog`, `servedTable` | `TelemetryWorkspace.tsx`; `LabArea` uses `servedTable` |
| `data/useTelemetryData.ts` | Chooses the reader; the live reader polls Netdata and holds results through a refresh. | `useTelemetryData` | `TelemetryWorkspace.tsx`, `TelemetrySummary.tsx` |
| `data/useShowcaseTelemetryData.ts` | Reads the showcase capture. | `useShowcaseTelemetryData` | `useTelemetryData.ts` |
| `data/useHeldFailures.ts` | Keeps a polled read's last failure while it refetches; the second hook also logs it. | `useHeldFailures`, `useLoggedFailure` | `useTelemetryData.ts`; `NetworkApplications` and `ZeekBandwidth` use `useLoggedFailure` |
| `data/netdata.ts` | Static route definitions and Netdata response adapter. | `NETDATA_ROUTES`, `telemetryEnvelope` | `useTelemetryData.ts`, `netdataInventory.ts`; types in `HelpDialog` |
| `data/netdataInventory.ts` | Route and device definitions from the chart inventory. | `telemetryRoutes`, `gpuDevices`, `networkDevices` | `useTelemetryData.ts` |
| `data/netdataProcesses.ts` | Top ten rows from Netdata's process table. | `rankedProcesses` | `netdata.ts` |
| `data/routes.ts` | Route names and the routes each area reads. | `ROUTES`, `AREA_ROUTES`, `HEADER_ROUTES` | `TelemetryWorkspace.tsx`; types in the data files and `HelpDialog` |
| `data/served.ts` | Row access and value formatting. | `rowsOf`, `firstRow`, `text`, `stateOf` | Areas, controls, dialogs, summary |
| `data/types.ts` | Envelope, row and dialog types. | Types | The files above |
| `format/labels.ts` | Screen labels for served names. | `fieldLabel` | CPU, Network and Lab areas, `TrendChart`, `RowsDialog` |
| `charts/chartTokens.ts` | Chart colors from Foundation tokens. | `chartTokens`, `paletteColor`, `stateColor`, `fade` | `TrendChart`, `BarsChart` |

The site API side is `web/api/endpoints/telemetry/routing.py` (`GET /api/telemetry/routing`); the socket and Zeek routes are in [the API index](../web/api/index.md#host-socket-inventory).

## Engram code

Paths are under `web/pages/engram/`. [Architecture](ARCHITECTURE.md#pages-and-data) describes the data path. The pages have no API of their own: every read and write resolves in the browser against the fixture.

| File | What it does | Callers |
| --- | --- | --- |
| `registration.ts` | `registerEngram`: eight immersive routes and the area summary (`ServiceStatus`). | `web/area_registry.ts` |
| `routes.ts` | `engramPages`: route id, path, title and lazy page component. | `registration.ts`, `EngramWorkspace.tsx` |
| `EngramWorkspace.tsx` | `SiteShell` with the Engram page tray and service status; renders the page for the current path. | `registration.ts` |
| `index.html` | Legacy HTML template not read by the current build; Engram entry documents are generated by `ops/install-showcase-entrypoints.mjs` from the Vite entry assets and prerendered route markup. | none |
| `data/showcase.ts` | `readEngramShowcase` and `sendEngramShowcase`: simulated server over the fixture, with session-only writes. | `web/area_registry.ts` |
| `config/engram.json` | The demonstration fixture. | `data/showcase.ts`, through `config/paths.json` |
| `pages/OverviewPage.tsx` | Audit, retrieval problem, processing and integration summary. | `routes.ts` |
| `pages/LibraryPage.tsx` | Collections, documents, import and reindex. | `routes.ts` |
| `pages/KnowledgePage.tsx` | Entities, Ask and source assertions views. | `routes.ts` |
| `pages/RelationshipsPage.tsx` | The relationship browser. | `routes.ts` |
| `pages/ProcessingPage.tsx` | Pipeline state, stages, workers, providers, retries and failures. | `routes.ts` |
| `pages/AuditPage.tsx` | Knowledge audit findings and measures. | `routes.ts` |
| `pages/SearchPage.tsx` | Passage search. | `routes.ts` |
| `pages/SettingsPage.tsx` | Extraction model, judges, runtime and prompt settings. | `routes.ts` |
| `features/library/api.ts` | Response types and `request`, which maps `/api/` to `/api/engram/` on the showcase transport. | The Engram pages and features |
| `features/library/WorkspaceParts.tsx` | Shared page frame, collection picker, pagers, status and query states, service status. | The Engram pages and features, `registration.ts`, `EngramWorkspace.tsx` |
| `features/library/DocumentDialog.tsx` | One document's passages. | Library, Knowledge and Search pages; knowledge features |
| `features/library/ExtractionDetails.tsx` | A document's extraction status and detail. | `pages/LibraryPage.tsx` |
| `features/library/ReindexControl.tsx` | Starts, follows and cancels a reindex. | `pages/LibraryPage.tsx` |
| `features/library/RunProgress.tsx` | Index run progress and its documents. | Library and Processing pages |
| `features/library/EmbeddingUsage.tsx` | A run's embedding requests. | `RunProgress.tsx` |
| `features/knowledge/EntityExplorer.tsx`, `entityKind.ts` | Entity list, profile and kind marks. | `pages/KnowledgePage.tsx` |
| `features/knowledge/AskPanel.tsx` | Ask knowledge query and results. | `pages/KnowledgePage.tsx` |
| `features/knowledge/ItemDetail.tsx` | A knowledge item's detail and provenance. | `EntityExplorer`, `AskPanel`, `RelationshipBrowser` |
| `features/knowledge/RelationshipBrowser.tsx` | Relationship list, filters and lifecycle. | `pages/RelationshipsPage.tsx` |
| `features/knowledge/KnowledgeQuality.tsx` | Audit quality cards and integration figures. | `pages/OverviewPage.tsx` |
| `features/knowledge/EvidenceFigures.tsx` | Audit read, its help text and evidence figures. | Overview and Knowledge pages |
| `features/knowledge/RetrievalFeedback.tsx` | Retrieval quality cards and problem queue. | `pages/OverviewPage.tsx`, `KnowledgeQuality.tsx` |
| `features/knowledge/parts.tsx` | Count and list formatting, query state, card help and empty list. | The Engram pages and features |
| `features/processing/PipelineSummary.tsx` | Processing summary card. | `pages/OverviewPage.tsx` |
| `features/processing/PipelineState.tsx`, `StageAttention.tsx`, `ActiveWork.tsx`, `ProviderPanel.tsx`, `ModelUsagePanel.tsx`, `RetryQueue.tsx`, `FailureLog.tsx` | The Processing page's panels. | `pages/ProcessingPage.tsx`; `PipelineSummary.tsx` uses `PipelineState` and `ModelUsagePanel` |
| `features/processing/WorkItemTable.tsx` | Paged work item table. | `pages/ProcessingPage.tsx` |
| `features/processing/ProcessingDiagnostics.tsx`, `display.tsx`, `api.ts` | Work and provider records, served-value readouts and response types. | The processing panels |
| `features/settings/ExtractionModelSection.tsx`, `JudgesSection.tsx`, `RuntimeSection.tsx`, `PromptSection.tsx`, `ProviderAvailability.tsx` | The Settings page's sections. | `pages/SettingsPage.tsx` |
| `features/settings/ModelFields.tsx`, `LocalModelFields.tsx` | Model and local model form fields. | `ExtractionModelSection`, `JudgesSection` |
| `features/settings/parts.tsx`, `useSettingsSave.ts`, `api.ts` | Save bar, origin and help marks, the save hook and settings types. | The settings sections |

## Palimpsest code

Paths are under `web/pages/palimpsest/`.

| File | What it does | Callers |
| --- | --- | --- |
| `boards/UsageBoard.tsx`, `QuotasBoard.tsx`, `ForensicsBoard.tsx`, `ArchiveBoard.tsx`, `PipelineBoard.tsx`, `SystemBoard.tsx` | The six board areas. | `PalimpsestWorkspace.tsx` |
| `controls/ForensicsFindings.tsx`, `ForensicsReads.tsx`, `ForensicsTable.tsx`, `ForensicsChart.tsx` | The Forensics board's newest finding, table and chart reads, and their cards. | `boards/ForensicsBoard.tsx` |
| `controls/forensicsSpecs.ts`, `forensicsColumns.ts`, `forensicsContext.ts` | Forensics cell text and state ink, the full table dialog, the served columns of each table and the context the reads share. | The Forensics board and controls |
| `data/useForensics.ts` | `useForensics`: the Forensics selectors, read while that area is open. | `PalimpsestWorkspace.tsx` |
| `boards/system/SystemAlerts.tsx`, `SystemLights.tsx`, `SystemServices.tsx`, `SystemLog.tsx`, `SystemDialogs.tsx`, `systemFace.ts` | The System board's alerts, status lights, service, source and collector groups, service log and record dialog. | `boards/SystemBoard.tsx` |
| `data/useServiceActions.ts` | `useServiceActions`: acknowledge and resolve change page state only; restart and stop confirm and change nothing. `useServiceLog`: the last 20 source-file changes or engine runs. | `boards/SystemBoard.tsx`, `boards/system/SystemLog.tsx` |

The served `config/forensics.json` feeds the Forensics board and reads the other boards make, such as `cap-forensics-weekly`.

## Area configuration

- Telemetry (`web/pages/telemetry/config/`): `help.config.json`, `page-text.json` and the `showcase.json` capture.
- Engram (`web/pages/engram/config/`): the `engram.json` fixture, read by `data/showcase.ts`.
- Palimpsest (`web/pages/palimpsest/config/`): `help.config.json`, `page-text.json`, `showcase-range.json`, the projected fixtures beside them in `config/` and `build-showcase-fixtures.py` with its `public-vocabulary.json` and `illustrative-values.json`, the public-safety projection run by hand with a captures directory and an output directory. `data/showcase.ts` (`readPalimpsestShowcase`, registered with `showcaseTransport.ts` by `web/area_registry.ts`) answers the page's reads from the fixtures.
- [Synapse](../web/pages/synapse/config/README.md): captured responses and page configuration. See also [configuration](CONFIGURATION.md#synapse-response-files).
- [MyelinDrite](../web/pages/myelindrite/config/README.md): panel help, `config/launcher.json` and the `config/sessions.json` fixture.
- Axon (`web/pages/axon/`): `AxonWorkspace.tsx` composes the Visage Axon page (headline, outcome, provider, tool, governance and script figures, and the operation ledger) from the `data/useAxonView.ts` and `data/useAxonLedger.ts` readers; `AxonSummary.tsx` is the summary table; `registration.ts` registers the area. In the showcase build both readers resolve against `config/axon.json` through `showcaseTransport.ts`; the path is `pages.axon.post_api` in `config/paths.json`. Called from the showcase area registry and the `axon/index.html` entry. The page [README](../web/pages/axon/README.md) describes the views.

## Synapse Tasks surface

The entry point is [`boards/TaskBoard.tsx`](../web/pages/synapse/boards/TaskBoard.tsx), rendered by `SynapseWorkspace` as the Tasks pop-out. It holds the view, list request, selection and open task, steps between listed tasks with the left and right arrows, and in the showcase build opens the New task dialog. While tasks are ticked a bar shows the count and **Clear selection**; it offers no bulk actions. Paths below are under `web/pages/synapse/`.

| Component | What it does | Callers |
|---|---|---|
| `tasks/TaskFilters.tsx` | Status choice, search, tick shown, served lane and attention totals and the captured page line | `TaskBoard` |
| `tasks/TaskListRow.tsx` | One list row: select box, status, project, owner, activity and context tags | `TaskBoard` |
| `tasks/TaskEfficiencyView.tsx` | Served agent performance rows with a help dialog; a row's agent chip requests that project's task list | `TaskBoard` |
| `tasks/TaskRevisionDialog.tsx` | Adds a requirement to the task's current revision through the session-only `/api/synapse/tasks/demo-revision` route | `TaskDetailView` |
| `tasks/TaskStatusChange.tsx` | Operator status override dialog posting to `/api/synapse/tasks/<id>/status/override`. Not rendered by the page | No importer |
| `tasks/TaskCreateDialog.tsx` | New task dialog: project, title, lane, priority, assignee and specification; posts to the transport-only `/api/synapse/tasks/demo-create` route and refreshes the task list queries. The task exists in browser session state until reload | `TaskBoard` |
| `tasks/TaskDetailView.tsx` | One task's header, panels and ledger | `TaskBoard` |
| `tasks/TaskDetailHeader.tsx` | Back, identity flags, title and previous or next task | `TaskDetailView` |
| `tasks/TaskAccountability.tsx` | Builder, owner, review, documentation, sync, resolution and ownership transfers | `TaskDetailView` |
| `tasks/TaskStatusHistory.tsx` | Served status transitions | `TaskDetailView` |
| `tasks/TaskSpecification.tsx` | Specification text and fields; revising it is a session-only action | `TaskDetailView` |
| `tasks/TaskDetails.tsx` | Served task fields; lane and milestone editing is session-only | `TaskDetailView` |
| `tasks/TaskLedger.tsx` | Ledger entries by type selection, and reviews | `TaskDetailView` |
| `tasks/taskPresentation.ts` | Labels, status wording and glyphs, ledger type names | `TaskBoard`, `TaskDetailHeader`, `TaskFilters`, `TaskLedger`, `TaskListRow`, `TaskStatusHistory`, `TaskStatusChange` |
| `tasks/types.ts` | Task request, response and row types | `TaskBoard`, the `tasks/` components and readers, `popouts/RequestsView.tsx`, `data/rosterViews.ts`, `data/fleetDetail.ts` |
| `controls/RadioGroup.tsx` | Re-exports Foundation `SegmentedButtons` as `RadioGroup` | `TaskBoard`, `popouts/RequestsView.tsx` |

Each reader in `tasks/readers/` returns captured data from `web/pages/synapse/config/`; the [configuration guide](../web/pages/synapse/config/README.md) lists the route files.

| Reader | Returns | Callers |
|---|---|---|
| `taskListReader.ts` | `tasks.list`, or the `tasks.list_views` response keyed by the request; null when none is supplied | `TaskBoard` |
| `taskDetailReader.ts` | `tasks.detail` for a task ID, or null | `TaskBoard` |
| `taskLedgerReader.ts` | The detail's `ledger_bundle.ledger`, or its `ledger_views` entry for a type | `TaskDetailView`; `TaskLedger` uses its all-entries key |
| `taskAttentionReader.ts` | `tasks.attention` | `TaskFilters` |
| `taskFilterOptionsReader.ts` | `tasks.filter_options` | `TaskFilters` |
| `taskMatrixReader.ts` | `tasks.matrix`, or null | `TaskFilters` |
| `taskLanesReader.ts` | `tasks.lanes` | `TaskDetails` |
| `agentPerformanceReader.ts` | `agents.performance` | `TaskEfficiencyView` |
| `agentRosterReader.ts` | Seats in the roster view for the task's project | `TaskBoard` |

[`web/tsconfig.json`](../web/tsconfig.json) configures the site typecheck; run `npm --prefix foundation/frontend run typecheck`.

## Synapse styles

Synapse inherits styling from Foundation tokens in [`theme/tokens.css`](../foundation/frontend/src/core/theme/tokens.css) and page-local CSS modules under `web/pages/synapse/`. [Design](DESIGN.md) lists token values.

## Synapse demo fleet data generators

The Node scripts below wrote the Synapse demo captures from authored story facts. They and their source batches now live outside this checkout, in `~/projects/DivergentCortex-captures/`, and no page reads from them; paths in the rows are relative to that folder, and the files they write are the served files under `web/pages/synapse/config/`. Run `build-messages.mjs`, `build-thread.mjs`, `build-projects.mjs`, `build-demo-agents.mjs` and `build-supporting-routes.mjs` in that order; each regenerates its served JSON, so hand edits to the served files do not survive.

| File | What it does |
|---|---|
| `build-supporting-routes.mjs` | Writes `web/pages/synapse/config/{fleet,research,telemetry,sessions}.json`. `research.json` carries 5 story-sourced dossiers (threat-analysis DET-77031 #41137 and WS-FIN-021 #41579, axon #3104 #41047 and #3108 #41062, office-2026 #3148 #41487), each citing thread messages; myelindrite has none, the operator having ruled out an invented record (96319). `telemetry.json` holds illustrative readings consistent with the 5-online, 7-seat fleet (Postgres 14 of 100 connections, event bus 3 percent full with 6 listeners, module integrity 0 of 12 diverged); delivery latency stays null. `sessions.json` carries status, phase, recap summary, recaps and agent records for sessions 12, 14, 15, 16, 17, 18 and 21. `fleet.json` also carries service transport and `memory_mb`, the daemon status, and three event records pointing at thread messages: the #3126 approval alert (#41122, #41650), the #3125 1.18M-token burn episode (#41345, #41346) and the #3121 released file lock (#41168, #41178). The fleet clock (`health.server_time`, `summary.as_of`, terminal-inventory `sampled_at`, `done_24h` window end) comes from `messages[0]`, the newest thread message (2026-12-03 07:15:00); the script asserts the thread is newest-first. `done_24h` counts resolved tasks completed in the 24 hours before that clock. `tool_activity_state`, `tool_activity_label` and `tool_activity_value_state` are derived here, so a regenerate keeps them. `terminal_frame_samples` and `tool_call_samples` stay null. It also writes the served `advisor.json`: the 12 Synapse capabilities on `agents[0]`, the #3126 pilot hold as AdvisorMessage #41122 on the primary attention view, `recipient_id` normalized to a string or null, and the #41648 attachment `vlan-10.40.12-sweep-0712.csv` (48 workstations and 2 servers on VLAN 10.40.12.0/23). The 12 Roadmap decisions in `fleet.json` carry story-authored rationale and consequences; rationale stays null for #41036 and #41073, which no story explains. `showcaseTransport.ts` (`foundation/frontend/src/core/runtime/`) routes the advisor attachment and attention reads to these captures |
| `build-demo-agents.mjs` | Writes `web/pages/synapse/config/agents.json` for the 7-seat roster across the 4 projects of `projects.json` (it takes the output path as its argument and the response contract from the served file or the directory named by `SYNAPSE_DEMO_CONTRACT_DIR`; the staged copy is `captures/demo/served/agents.json`, identical to the served one). Every seat is fictional; no original fleet agent id appears in the roster, captures or lookups. Claude, Gemini and Grok rows carry 31 fields; Codex rows carry 33, adding `model` (from `seat-observations.json`) and `codex_controls` (`eligible`, `reason`, `reload_eligible`, `reload_reason`, derived from the seat's online state). Also derived: roster presence (a seat absent from `online-seats.json` reads offline), `last_activity_tool`, `rework_submissions`, `tasks_reviewed`, `active_work_seconds`, `avg_review_iterations`, `avg_completion_time`, `first_pass_band` and `no_task_band`. `running_version` and `diverged_count` stay null |
| `build-tasks.mjs` | Assembles `captures/demo/tasks.json` from the batches in `captures/demo/tasks/*.json`; exits non-zero when its consistency checks fail. Derives ledgers (including `ledger_views.H` for #3112 from Handoff H1, handoff 731, thread #41613), `review_executor_ids` (#3140 lists huginn), surfaced task notes, and the per-project `efficiency-summary` from the served reviews and authored timestamps. Run it before `build-served-tasks.mjs` |
| `build-served-tasks.mjs` | Wraps `captures/demo/tasks.json` in the served layout and writes `captures/demo/served/tasks.json`; reads `messages.json` to resolve thread-message references. The page capture `web/pages/synapse/config/tasks.json` carries the 66 tasks |
| `online-seats.json` | The 5 online seats; the stood-down axon-maestro seat (06:55:20, thread #41633) and office-2026 powershell-7-expert seat (04:08:14, #41532) are not listed |
| `seat-observations.json` | Per-seat terminal movement ages read by the fleet and agents builders |

Fields with no authored basis stay null or empty rather than filled with sample values (operator 85435, decision 464).

## Foundation components

Files are under `foundation/frontend/src/core/components/`; each is imported by its own path. Callers names the areas under `web/pages/` and the Foundation files that import it. "Foundation" means other files under `core/`; "none" means no importer.

| File | What it does | Callers |
|---|---|---|
| `ActionMenu.tsx` | Labeled menu of actions and action groups | synapse |
| `ActivityStrip.tsx` | One bar per time slot, tall when there was activity | `AgentCard`, examples |
| `AgentCard.tsx` | Compact agent card with terminal, tool and context readings | synapse |
| `AttachmentField.tsx` | Staged screenshot picker for a composer | synapse |
| `AttentionStrip.tsx` | Alert strip with message and action slots | examples |
| `BatchActionBar.tsx` | One primary action and quieter siblings over many rows, each with its count | examples |
| `BrandMark.tsx` | The Divergent Cortex door mark, decorative. Without `light` it fills the container's height; with a door light (`threshold`, `frost`, `verdant`, `sodium`, `nebula`) it is a tinted 26px inline mark | `AppShell`, `SiteShell`, portal, library (`doorIdentity.tsx`, the only `light` caller) |
| `Breakdown.tsx` | Titled list of the parts of a total | palimpsest |
| `Button.tsx` | The button; with `href` it renders a link with the button face | Foundation, areas, `web/features/`, test pages |
| `CardButtons.tsx` | Help and open buttons for cards and section headings | Foundation, engram, palimpsest, synapse, telemetry |
| `CheckboxFilterMenu.tsx` | Multi-select checkbox menu with All and None actions | palimpsest |
| `ChipFilterBar.tsx` | Multi-select chips in a well | examples, palimpsest |
| `ChoiceTile.tsx` | Large pressable choice keys, their artwork, sets and groups | engram, myelindrite, synapse |
| `CodeSurface.tsx` | Code and terminal surfaces | `TerminalStream`, engram |
| `ColumnHeading.tsx` | Raised label in a column header | `MessageRow`, engram, synapse |
| `Composer.tsx` | Mode switch, targets, inputs and one send button | examples |
| `ConnectionCard.tsx` | Two served statements and the connection between them | engram |
| `ContentState.tsx` | Loading, empty, error, unavailable, stale and unknown states | Foundation charts, engram, examples, library, palimpsest, synapse, telemetry |
| `DataCard.tsx` | Data card with help and open controls | palimpsest, synapse, telemetry |
| `DataCardRows.tsx` | Rows, stats, notes, example mark and chart slot inside a `DataCard` | engram, palimpsest, synapse, telemetry |
| `DataSurfaces.tsx` | Icon badge, pills, table, feed and table skeleton | Foundation, area summaries, engram, examples, library, synapse |
| `Dialog.tsx` | Dialog, its heading and close key; optional `portal` (default true; false keeps a standard dialog inline for server prerendering) | Foundation, axon, engram, examples, myelindrite, palimpsest, portal, synapse, telemetry |
| `ErrorBoundary.tsx` | Keeps one panel's render failure inside the panel | engram, synapse |
| `ErrorNotice.tsx` | The failure surface: what failed and why | Foundation, engram, overview, examples, test pages |
| `FigureCard.tsx` | A figure with its label, and the grid that holds a set of them | axon, engram |
| `FiguresDialog.tsx` | Key in a chart panel's head that opens the figures behind the chart | axon |
| `FormControls.tsx` | Input, textarea, select (label resolved only for a controlled `value`), toggle, checkbox, radio group, combobox, input group, action toolbar | Foundation, axon, engram, examples, library, myelindrite, palimpsest, synapse, telemetry |
| `FormattedText.tsx` | Served text with its paragraphs and lists | `DataSurfaces`, engram, synapse |
| `HelpDisclosure.tsx` | Expandable help text | Foundation charts |
| `IconTip.tsx` | Icon-only well with the wording as its tooltip and name | none |
| `IdentityLabel.tsx` | Static identity strip with optional project or provider color | synapse |
| `InfoButton.tsx` | Labeled information button | `MetricTile`, engram, synapse |
| `IntroLoopVideo.tsx` | Background film that plays an intro and then loops | none |
| `LimitGauge.tsx` | Served percentage as a dial gauge, and a row of them | palimpsest |
| `MessageDialog.tsx` | Dialog layout for a message | synapse |
| `MessageEditor.tsx` | Message text editor | `MessageRow`, synapse |
| `MessageRow.tsx` | Message row, column header, inline editor and confirm | examples, synapse |
| `Meter.tsx` | Served percentage track and a parts-of-one share bar | `AgentCard`, `Breakdown`, engram, palimpsest, synapse |
| `MetricTile.tsx` | Labeled metric with note, help and open controls | none |
| `OverviewModal.tsx` | Grouped card grid with drill-down, its cards and fact wells | axon, examples, palimpsest, synapse, telemetry |
| `PageHeader.tsx` | Page title, description and actions | axon, library, palimpsest, synapse, telemetry |
| `PickList.tsx` | Scrolling list with one current row | palimpsest |
| `Pressable.tsx` | Button semantics for a card, row or chip | `AgentCard`, myelindrite, synapse |
| `ProjectMark.tsx` | Project color and swatch | Foundation, synapse |
| `ProviderName.tsx` | Name in its provider's color beside the provider mark | Foundation, myelindrite, palimpsest, synapse |
| `ProviderQuotaCard.tsx` | One provider quota bucket on a `Card` | palimpsest |
| `RecessedWell.tsx` | The inset readout, with tones and served value states | Foundation, axon, engram, library, myelindrite, palimpsest, portal, synapse, telemetry |
| `RecordBlock.tsx` | Labeled block of a record in a well | engram, palimpsest, synapse |
| `SectionHeader.tsx` | Section title with help and actions | `Page`, axon, engram, library, synapse, telemetry |
| `SegmentedButtons.tsx` | Segmented single choice | engram, palimpsest, synapse, telemetry |
| `SelectBox.tsx` | Tri-state box and its mark | Foundation, examples, synapse |
| `SelectionList.tsx` | The items an action will go to | none |
| `ServedTable.tsx` | One-grid table over served rows; `fill` scrolls within its section | axon, palimpsest, telemetry |
| `SettingCell.tsx` | One setting with its value and control, and a titled group of them | engram, synapse |
| `SnapshotStamp.tsx` | Served capture time and age | none |
| `SourceDialog.tsx` | What a card shows and where it comes from | axon, engram, myelindrite, palimpsest, synapse, telemetry |
| `StateMark.tsx` | Served state as one animated icon | `ProviderQuotaCard` |
| `StateValue.tsx` | Number in its served state's color, and the state readers | Foundation, engram, palimpsest, synapse, telemetry |
| `SummaryReading.tsx` | One value of a summary card: loading, unavailable, not reported or served | myelindrite, palimpsest, synapse, telemetry |
| `StatusCard.tsx`, `StatusCardGrid.tsx` | Status cards named by their view columns, and their grid | overview, examples |
| `StatusGlyph.tsx` | Status as glyph, color and word | examples |
| `Surface.tsx` | `Card` and `Well` | Foundation, engram, examples, library, palimpsest, portal, synapse |
| `TerminalStream.tsx`, `useTerminalStream.ts` | Append-only terminal and its reader position | none outside the pair |
| `TextAction.tsx` | Text-styled button. Rejected by the operator as a page control; a page does not add it | `BatchActionBar`, `MessageRow`, examples |
| `Thumbnails.tsx` | Row of small removable images | none |
| `Tooltip.tsx` | Tooltip and the chart tooltip surface | Foundation, synapse |
| `UnservedNotice.tsx` | Names a missing, wrong-scope or wrong-meaning read | palimpsest, synapse |
| `useEscapeLayer.ts` | Escape steps back one layer | none |
| `VerdictCard.tsx` | A served verdict with its figures and one action | engram |
| `icons.ts`, [`icons/`](../foundation/frontend/src/core/components/icons/README.md) | Shared Lucide exports and the Divergent Cortex icon set | examples; `RecessedWell`, `IconTip` |
| `DataBoard.css`, `MetricList.css`, `Row.css`, `TaskBoard.css`, `Lanes.css`, `Fleet.css`, `Respond.css`, `Popouts.css`, `Launcher.css` | Stylesheets with no component file of their own | `core/foundation.css`; `Lanes.css` also `SynapseWorkspace.tsx` |

## Foundation layout files

Files are under `foundation/frontend/src/core/layout/`.

| File | What it does | Callers |
|---|---|---|
| `AppShell.tsx` | Site shell: brand, project doors, strip, page sidebar. Links render through `directoryHref`; a door's `href` is matched with its trailing slash removed; a `redirect` page links straight to its target. The sidebar lists the current door's pages and the pages under no door, never a `bare` page | `core/runtime/Runtime.tsx` |
| `app-shell.js` | The shell markup as a custom element for static mockups | none |
| `SiteShell.tsx` | Shell for an area page: door bar, site sidebar, page tray; door, page and Portal links render through `directoryHref` | axon, engram, myelindrite, palimpsest, synapse, telemetry |
| `ArrivalVeil.tsx` | Finishes a portal crossing in the door's light | `AppShell` |
| `Backdrop.tsx`, `useBackdropFilm.ts`, `backdropFilm.js`, `backdropFilm.d.ts` | The shared scene and its film lifecycle | `AppShell`, `SiteShell`, portal |
| `BalancedCardGrid.tsx`, `balancedColumns.ts` | Card grid that chooses its own column count; `flow="column"` sets `data-flow="column"` and skips grid track variables and spans for a column-flow strip. `balancedColumns.ts` exports `columnsForWeights`, `spansForWeights`, `buildBalancedPreStyle` (pre-hydration container-query variables and spans shared with `FactStrip`) and `useBalancedColumns` | `ChoiceTile`, `FactStrip`, engram, library, myelindrite, palimpsest, synapse, telemetry |
| `EngineeringArticle.css` | Article composition styles: chapters and paired topic cards | library |
| `FactStrip.tsx` | Balanced row of small fact tiles; uses `buildBalancedPreStyle` and `useBalancedColumns` so pre-hydration columns and spans match hydration; compact container rules scoped away from `wide` and `roomy` | axon, engram, myelindrite, palimpsest, synapse, telemetry |
| `Hero.tsx` | A page's opening scene with title, description, actions and optional media | `Workspace.tsx` |
| `ListDetail.tsx` | List beside the chosen item's detail | palimpsest |
| `Page.tsx`, `Page.css` | `Page`, `PageSection`; `cortex-page-row` with `data-flex` `tile`, `main`, `aside`, `rail` or `strip`; `data-fit` | axon, library, palimpsest, telemetry |
| `PageToolbar.tsx` | Sticky page control bar | `WorkspaceFrame`, engram, palimpsest |
| `Workspace.tsx` | `Workspace`, `WorkspaceSection`, `ControlRow`, `Field` | Foundation charts, engram, examples, library (`ControlRow`), overview, `web/features/`, test pages |
| `WorkspaceFrame.tsx` | Full-height workspace column (`fit` for a one-viewport dashboard) and `StatusStrip` | axon, engram, library, myelindrite, palimpsest, telemetry |

## Foundation runtime files

Files are under `foundation/frontend/src/core/runtime/`.

| File | What it does | Entry point | Callers |
|---|---|---|---|
| [`navigation.ts`](../foundation/frontend/src/core/runtime/navigation.ts) | `directoryHref` gives a site path without a file extension its trailing slash, keeping a query or fragment after it and leaving a path naming a file or a non-site value unchanged. `navigate` and `replace` push or replace that form in browser history; `usePath` returns the current pathname with trailing slashes removed (or `/`); `ServerPathContext` carries the prerender route path so nested `usePath()` calls resolve on the server. | `directoryHref`, `navigate`, `replace`, `usePath`, `ServerPathContext` | `layout/AppShell.tsx`, `layout/SiteShell.tsx`, `Runtime.tsx`, `web/features/areas/AreaSummary.tsx` |
| [`prerender.tsx`](../foundation/frontend/src/core/runtime/prerender.tsx) | Server render entry: `prerenderRoute(path, client?)` renders `Runtime` through React DOM static `prerender` with a 60 s settle timeout, inlines settled boundaries (`progressiveChunkSize` raised to the maximum) and throws on a render failure or leftover deferred-boundary placeholder. | `prerenderRoute` | `web/features/ssr/prerenderShowcase.ts` |
| [`Runtime.tsx`](../foundation/frontend/src/core/runtime/Runtime.tsx) | Bootstrap: sets up TanStack Query (browser client `staleTime` 30 s, `retry` 1) and the site config context, provides `ServerPathContext` when a prerender passes `path`, matches `usePath()` to a page path, follows a `redirect` entry with `replace`, renders the page in `AppShell` and applies the site name as title only when the document has none. | `Runtime` | `src/App.tsx`, `core/runtime/prerender.tsx` |
| [`siteConfig.ts`](../foundation/frontend/src/core/runtime/siteConfig.ts) | `SiteConfig`, `SitePage` (`component`, `bare`, `group`, `immersive`, `redirect`) and `SiteDoor` types, `SiteConfigContext` and `useSiteConfig`; `virtual:cortex-site` resolves to a `SiteConfig`. | `SiteConfig`, `SitePage`, `SiteDoor`, `SiteConfigContext`, `useSiteConfig` | `Runtime.tsx`, `layout/AppShell.tsx`, `siteModule.d.ts`, `web/site.config.ts`, `web/features/areas/registration.ts` |
| [`showcaseTransport.ts`](../foundation/frontend/src/core/runtime/showcaseTransport.ts) | Showcase-build responder for `/api/synapse/*`, `/upstream/synapse/*` and Axon reads from the configured route files and `config/paths.json`, and for the prefixes `web/area_registry.ts` registers with `registerShowcaseTransport` (`/upstream/palimpsest/`, `/api/engram/`); holds session-only writes (relief, MCP reconnect, task creation and revision, settings, skills, messages, thread posts and edits, advisor message) in browser memory and applies the replay clock. | `readShowcaseResponse`, `writeShowcaseResponse`, `registerShowcaseTransport`, `registerShowcaseSkills` | `useApiRows.ts`, `web/area_registry.ts` (registration), `web/pages/engram/features/library/api.ts` |
| [`showcaseReplay.ts`](../foundation/frontend/src/core/runtime/showcaseReplay.ts) | Replay point: `setReplayCursor`, `replayCursor`, `rememberMessageTimes`, `replayTime` and `statusAsOf` withhold rows after the point and report a task's recorded status at it. | `setReplayCursor`, `replayCursor`, `rememberMessageTimes`, `replayTime`, `statusAsOf` | `showcaseTransport.ts`, `web/pages/synapse/controls/useReplayClock.ts`, `useStoryReplay.ts` |
| [`useApiRows.ts`](../foundation/frontend/src/core/runtime/useApiRows.ts) | API transport over TanStack Query: `fetchResponse`, `sendJson`, `sendFile`, `sendForm`, `useLiveResponse`, `useRefreshResponse`, `useApiResponse` and `useApiRows`; routes to `showcaseTransport` under `VITE_SHOWCASE`, sends live reads with `cache: 'no-store'` and turns served error envelopes into `ApiResponseError`. | `fetchResponse`, `sendJson`, `sendFile`, `sendForm`, `useLiveResponse`, `useRefreshResponse`, `useApiResponse`, `useApiRows`, `ApiResponseError` | `useAttachments.ts`, `core/charts/shared/ChartPanel.tsx`, `web/tests/pages/Health.page.tsx`, and pages across `web/pages/` |
| [`useHeldFailures.ts`](../foundation/frontend/src/core/runtime/useHeldFailures.ts) | Keeps a polling read's last error while it refetches (`useHeldFailures`) and logs that failure through `@modules/tslogger/browser` when its message changes (`useLoggedFailure`). | `useHeldFailures`, `useLoggedFailure` | `web/pages/telemetry/controls/NetworkApplications.tsx`, `ZeekBandwidth.tsx` |
| [`useElementWidth.ts`](../foundation/frontend/src/core/runtime/useElementWidth.ts) | Returns `[setElement, width]` for the element's current inline size through a `ResizeObserver`. | `useElementWidth` | `web/pages/telemetry/controls/TrendChart.tsx` |
| [`useAttachments.ts`](../foundation/frontend/src/core/runtime/useAttachments.ts) | Staged screenshot state for one composer: picker, paste and drop feed `add`; limits come from `/api/synapse/attachment-limits`; an optional `draftKey` persists files in IndexedDB. | `useAttachments`, `Attachments`, `AttachmentLimits`, `StagedAttachment` | `web/pages/synapse/threads/RespondDialog.tsx`, `DirectMessageDialog.tsx`; types in `core/components/AttachmentField.tsx`, `RespondForm.tsx`, `RespondResult.tsx` |
| [`attachmentDraftStore.ts`](../foundation/frontend/src/core/runtime/attachmentDraftStore.ts) | IndexedDB store `cortex.attachments.drafts` (object store `drafts`): `readDraftAttachments`, `writeDraftAttachments` and `deleteDraftAttachments`; logs failures through the browser logger and returns empty on read failure. | `readDraftAttachments`, `writeDraftAttachments`, `deleteDraftAttachments` | `useAttachments.ts` |
| [`modalHistory.ts`](../foundation/frontend/src/core/runtime/modalHistory.ts) | One browser history entry per open modal layer; restores a view from history state on refresh, dismisses the top layer on Back (`dismissTopModal`) and keeps a refusing layer's entry. | `useModalHistory`, `readModalView`, `dismissTopModal`, `ModalView` | `core/components/Dialog.tsx`, `OverviewModal.tsx`, `web/pages/synapse/SynapseWorkspace.tsx`, `boards/FleetBoard.tsx`, `TaskBoard.tsx`, `SettingsBoard.tsx`, `web/pages/palimpsest/popouts/DetailModal.tsx` |
| [`copyText.ts`](../foundation/frontend/src/core/runtime/copyText.ts) | `copyText` writes to the clipboard, falling back to a focused textarea inside the open dialog, logs the attempt and returns whether it succeeded. | `copyText` | `web/pages/synapse/threads/ThreadHandoffBar.tsx`, `web/pages/palimpsest/boards/ArchiveBoard.tsx` |
| [`format.ts`](../foundation/frontend/src/core/runtime/format.ts) | Display formatting without changing served values: `formatValue` (`not reported` for null), `formatCount` (thousands separators for numbers) and `formatDuration` (ISO or seconds with units). | `formatValue`, `formatCount`, `formatDuration` | `core/components/SourceDialog.tsx` (`formatValue`); pages keep their own formatters |
| [`identityColor.ts`](../foundation/frontend/src/core/runtime/identityColor.ts) | Identity colours from Foundation tokens for project and provider names, with neutral fallbacks. | `projectColor`, `providerColor` | none |
| [`apiRequests.ts`](../foundation/frontend/src/core/runtime/apiRequests.ts) | Builds the path, method and lifecycle of a named request from the `api.json` catalog resolved as `virtual:cortex-api`. No page imports it. | `apiRequest`, `apiRequestBase`, `apiRequestMethod`, `apiHasRequest`, `apiRoutePrefix`, `apiPathInRoute` | `siteModule.d.ts` imports its `ApiRequestCatalog` type |
| `siteModule.d.ts` | Ambient declaration for `virtual:cortex-site`, resolved by the site's Vite entry to a `SiteConfig`. | `virtual:cortex-site` | `Runtime.tsx` |

## Foundation hooks, format, data and chart files

Paths are under `foundation/frontend/src/core/`.

| File | What it does | Callers |
|---|---|---|
| `hooks/useModalLayer.ts` | Modal layer behavior for a panel | `components/SourceDialog.tsx`, palimpsest `popouts/DetailModal.tsx` |
| `hooks/useReducedMotion.ts` | The visitor's reduced-motion preference | `layout/Backdrop.tsx`, `components/IntroLoopVideo.tsx` |
| `hooks/useIntroLoop.ts` | Intro-then-loop film state | `components/IntroLoopVideo.tsx` |
| `hooks/useEscapeLayer.ts` | Escape steps back one layer | none |
| `format/timestamp.ts` | Stored timestamp wording | `components/DataSurfaces.tsx`, engram, palimpsest |
| `format/labels.ts` | Display labels for served names | `charts/shared/`, palimpsest, telemetry |
| `format/missing.ts` | The not-reported wording | `format/age.ts`, `labels.ts`, `timestamp.ts`, `components/RecessedWell.tsx`, palimpsest |
| `format/age.ts` | Age wording | `components/SnapshotStamp.tsx`, palimpsest |
| `format/displayUnits.ts` | Display units for chart values | `charts/shared/chartLabels.ts` |
| `format/noun.ts` | A count with its noun | palimpsest |
| `data/captureSource.ts` | Reader for captured route files | `runtime/showcaseTransport.ts` |
| `charts/cartesian/CartesianChart.tsx` | Line, area and bar chart | axon, engram, palimpsest |
| `charts/calendar-heatmap/`, `charts/sankey/` | Calendar heatmap and Sankey diagram | palimpsest `charts/SpecChart.tsx` |
| `charts/area-trend-drill/`, `metric-drill/`, `ranked-bar-drill/`, `ring-gauge-drill/`, `rose-drill/`, `row-detail-drill/` | Charts with a drill-down | `web/tests/pages/` |
| `charts/stacked-bar-drill/`, `charts/streamgraph/` | Stacked bar drill-down and streamgraph | No page imports them |
| `charts/shared/` | Chart canvas, data, drill, option builders and theme shared by the charts | The chart files above |

## Preserved originals

The retired handoff sources are in the local `.archive/` directory and in Git history. The archive is ignored by Git and is not included in a fresh checkout. The historical Palimpsest screen inventory and area changelogs are in [CHANGELOG.md](CHANGELOG.md#historical-design-handoffs). The originals are retained as records, not evidence that unfinished work is complete.
