# Frontend index

The foundation frontend: the one Vite, React and TypeScript package for every site. It renders what the API serves. SQL calculates, the API transports, this package renders.


Foundation supplies complete canonical appearance, layout, states, accessibility and interactions through component defaults; ordinary applications provide content, data and supported options without local CSS. Missing reusable capabilities are extended here from first use. One website composes project page registrations into this shared runtime through `web/area_registry.ts` ([application areas](../../docs/INDEX.md#application-areas)); the inventory below describes existing code.

Every current `components/` and `layout/` file is mapped in the documentation index under [Foundation components](../../docs/INDEX.md#foundation-components).

## What this directory owns

- The only `package.json` and lockfile in the tree.
- `createViteConfig.ts`, the TypeScript factory that validates supplied absolute paths, typechecks the site and builds Vite's configuration. It uses canonical tspaths, tsvalidate and tslogger exports; Foundation has no `vite.config` of its own and never selects a site.
- Cortex Core in `src/core/`: tokens, the shell, the loader, the status card and the runtime that boots a site.

## What belongs here and what does not

Belongs: reusable website frontend functionality: controls, components, hooks, browser functions, charts, CSS, themes, animations, layouts, web utilities and the runtime that boots a site.

Does not belong: general-purpose TypeScript or JavaScript utilities (those are Cortex Modules `ts/`, imported as `@modules/*`), and a site's pages, features, assets, SQL or routes. Browser-specific gaps in a Cortex Module are fixed in Cortex Modules, not worked around here. Ownership and the proposed `hooks/` and `utilities/` layout are in [Architecture](../../docs/ARCHITECTURE.md#design-and-handoff-material) (Operator #51839 and #51872). A site's own parts live in its `web/`. No second `package.json`, lockfile or `node_modules` may exist anywhere else under `sites/`.

## Layout

```text
index.html                 Vite entry document.
package.json               Package manifest. Version is YYYY.M.D-NNN.
createViteConfig.ts        environment.cortex factory: validation, typecheck, aliases, dedupe, proxy, virtual:cortex-site.
siteTypecheck.ts           Generates a compiler profile from supplied site and Foundation configs.
tsconfig.json              This src only.
tsconfig.node.json         TypeScript factory and siteTypecheck.ts.
eslint.config.js           Token, boundary and no-console rules; applies from whichever directory eslint runs in.
src/main.tsx, App.tsx      Wiring only.
src/core/theme/            tokens.css (the only file with raw colour values) and base.css.
src/core/layout/           AppShell and SiteShell navigation, page and workspace frames, balanced grids, backdrop.
src/core/loading/          Loader: the one spinner and the one skeleton.
src/core/components/       Button, FormControls, StatusCard, StatusCardGrid, ErrorNotice, DataSurfaces, icons; Dialog, Tooltip, HelpDisclosure, ContentState.
src/core/charts/shared/    ChartCanvas, ChartPanel, DrillModal, useDrill, token theme/tooltip and stackedBars, bars, areaLine builders.
src/core/charts/stacked-bar-drill/  StackedBarDrillChart public harness and configured drill levels; index.md owns its contract.
src/core/runtime/          Runtime (bootstrap), navigation, useApiRows, SiteConfig types, the virtual:cortex-site declaration.
```

## Dependencies and consumers

Depends on react, react-dom and @tanstack/react-query, and on the backend whose origin the site passes as `apiUrl`, through the dev proxy for `/api` and `/health`.

Consumed by every site's `web/` through the `@/*` alias. The runtime imports the module id `virtual:cortex-site`, which the site's Vite entry resolves to its own config file, and registers that config's pages in the shell.

## Boundary invariant

Foundation never discovers, scans, imports or depends on `web/`; `web/` is portable source that locates Foundation through one setting in `web/config/` (operator #53371 and #53374). Built for the frontend in task #2834: `createViteConfig.ts` receives absolute paths from the website's own entry. Foundation frontend source and config contain no `web/` literal, `@site` alias or site-root variable; this index names them only to explain the boundary. The one location setting is `foundation.dir` in `web/config/site.json`, read by `web/vite.config.ts`. See [Architecture](../../docs/ARCHITECTURE.md#pages-and-data).

## Site contract

- The site's own Vite entry (`web/vite.config.ts`) reads `web/config/site.json` through canonical tsconfig, resolves paths against its own directory through tspaths and loads `<foundation.dir>/frontend/createViteConfig.ts` with `environment.cortex`: `siteConfigFile`, `siteTsconfigFile`, `runtimeDir`, `allowedDirs`, `modulesDir`, `host`, `port`, `apiUrl`. The factory validates paths through tsvalidate, invokes `siteTypecheck.ts` and returns the Vite configuration. Config-time compiled module imports use the existing project-relative `_modules` bridge, as permitted by Decision 365; browser imports retain the configured aliases.
- Aliases: `@/*` is `src/*`; `@modules/*` is the `modulesDir` the site passes. The site's config module is reached only as `virtual:cortex-site`, resolved by the factory's plugin to `siteConfigFile`. Browser code uses the `@modules/tslogger/browser` entry.
- Vite's root is this directory, so `resolve.dedupe` pulls react, react-dom and react-query from this package for site files too. `server.fs.allow` is this directory, the site's `allowedDirs` and `modulesDir`, plus their real paths; the site root as a whole is not opened.
- `tsconfig.json` covers Foundation `src` only and names no site. The site's `tsconfig.json` declares site files and overrides without extending a hardcoded Foundation location. `siteTypecheck.ts` writes `<paths.runtime>/tsconfig.site.json` extending the selected Foundation and site profiles, with aliases resolved against their owners. Vite startup/build runs that check; relocation follows `foundation.dir`.
- Dev server host and port come from `frontend.host` and `frontend.port`, and `/api` and `/health` proxy to `api.url`, all in `site.json`. A second site sets its own ports there.
- The Vite cache is `<paths.runtime>/vite`, so sites never share `node_modules/.vite` or re-optimize each other. It holds a generated `deps/package.json`, which is not a manifest: a manifest check under `sites/` must skip `.runtime/`.
- The list endpoints serve an envelope `{ rows, returned, available, complete }`. `useApiRows` returns it unchanged and a page reads `rows` from it.

## Rules

- Pages do not restate Foundation. A reusable change is made in this repository's Foundation, validated against its consumers, then promoted to Visage.
- One loader. Every loading state renders `core/loading/Loader`. A site never writes its own spinner or skeleton.
- Rule 0. The API keys are the SQL column names and props, types and bindings keep them unchanged. `StatusCard` takes `status_card_label`, `status_card_value`, `status_card_state` and `status_card_detail`. No mapping layer, no case conversion.
- No calculation in a component. Counts, sums, groups, filters and status bands arrive from SQL views. `status_card_state` maps straight to a class and a token.
- Raw colour values live in `src/core/theme/tokens.css` only. Components read `var(--cortex-*)`.
- No logger, logger wrapper or console helper in `src`.

## Validate

```bash
cd $VISAGE_SITES/foundation/frontend
npm install
npm run typecheck                                  # Foundation src and config tooling; needs no site
npm run lint                                       # this src
npm run dev -- --config /absolute/path/to/web/vite.config.ts
npm run build -- --config /absolute/path/to/web/vite.config.ts
./node_modules/.bin/tsc --noEmit -p /absolute/path/to/web/.runtime/tsconfig.site.json
```

The last command uses the compiler profile generated by the site's Vite entry; use the configured `paths.runtime` if it differs from `.runtime`. `dev` and `build` need a site: Foundation alone has nothing to render, so the config path is always passed. Open the site's `frontend.host:frontend.port` with its backend running. The Overview status-card request currently shows its error state because the data endpoint is not served pending pypostgres adoption. This is not a populated dashboard. The browser console must be checked separately.


## Shared component registry

All imports below start at `@/core/`. The dev-only `/examples` page is the running reference; it is absent from production builds.

| Import | Contract |
| --- | --- |
| `layout/AppShell` | Existing siteName/pages/activePath/onNavigate contract, plus optional context and systemTray slots. Header and page links remain mounted; only the workspace scrolls. |
| `layout/Workspace` | Workspace requires title/children; description and dataDense (default false) are optional. dataDense stacks the data layout at tablet widths. WorkspaceSection requires title/children; wide defaults false and surface defaults to `panel` (the raised card; `contained` is its older name), and `atmospheric` draws no card. ControlRow children and Field label/children with optional htmlFor compose controls without local CSS. |
| `components/AttentionStrip` | Required children and actions slots; a role=alert strip with an explicit Critical label and severity glyph. Consumers supply message and controls; no command or acknowledgement is dispatched internally. |
| `charts/streamgraph/Streamgraph` | Required rows: StreamPoint[] ([local_date: string, total_tokens: number, exact_model: string]) and accessible label. Upstream supplies aligned tuples; no gap filling. Direct band labels, legend and shared tooltip use tokens. Optional onSelect(row, origin) handles mark or keyboard-observation selection. |
| `charts/calendar-heatmap/CalendarHeatmap` | Required rows: CalendarPoint[] ([date: string, intensity: number, observation?: number]), range: [string, string], maximum: number and accessible label. Intensity uses tuple index 1; optional `observationDimension` selects index `'1'` (default) or `'2'` for tooltip and observation text. Supplied maximum bounds the intensity key; omitted dates remain missing, distinct from zero. Optional onSelect(row, origin) and drill. |
| `charts/sankey/Sankey` | Required node `rows`, `links` and accessible `label`. Optional `columns` names the served node key and link keys as `{ node, category, series, value }`; without it, keys default to node `name` and link `source`, `target`, `value` (legacy node tooltips also use `value`). Connectivity and values are supplied; nodes are not draggable. Optional `onSelect(node, origin)` and `drill`; links have shared tooltips and a separate text disclosure. |
| `charts/cartesian/CartesianChart` | Required rows, literal ChartColumns, units, accessible label and plot: areaLine or bars; optional onSelect(row, origin). Reuses the same builders as query-backed charts, preserving raw observations and supplied rank order. Static wrappers do not fetch or configure drill levels; the consumer owns selection/detail composition. |
| [Shared chart observations](src/core/charts/shared/index.md) | The chart-specific icon opens a bounded sample overlay. Keyboard selection and Escape dismissal use the shared control. |
| `components/SourceDialog` | Source and field dialog. Requires title, shows, read, fields, served, filters, freshness, caveats, notReported and onClose. Optional `loading` defaults to false. When true, undefined served fields show loading and the table body has `aria-busy`. Null remains null. Optional request, sqlView, formula, foot, tag and label overrides. Synapse card help consumes it. |
| `components/Button` | Variants primary (default), secondary, consequential, destructive, quiet, ghost; accent frost or verdant; size small, medium, large; compact, iconOnly, pulse, pending; native button props. With `href` it renders a link with the same face and no pending state. Pending uses Loader, is busy and cannot be activated twice. |
| `components/FormControls` | Input native props; Textarea native props plus toolbar; Select label/options plus Radix root props; Toggle label plus Radix Switch props. Labels and aria-describedby belong to the consuming form. |
| `components/StatusCard` | The unchanged SQL-named status_card fields; StatusCardSkeleton reserves card geometry and uses Loader. |
| `components/DataSurfaces` | IconBadge icon/tone/children; MetricPill tone/children; Table caption/children; TableSkeleton label; Feed native ordered-list props; FeedItem meta/tone/children. Slots never rename fields or compute values. |
| `components/RecessedWell` | The inline metadata well (`.cortex-metric-pill` with a `.cortex-tone--*` tone). Props: tone (quiet, violet, frost, sodium, ok, warning, critical; default quiet), utilityIcon, statusIcon (takes precedence), iconSize (default 14), tooltip, title, tipPos (above or below), role, dataLabel, ariaLabel, onClick, stacked, iconOnly, className, style, children. With onClick it renders a `button`; otherwise a `span` (tabIndex 0 when a tooltip is set). A tooltip renders a `role="tooltip"` span (`cortex-metric-pill__tip cortex-tooltip`) linked by aria-describedby. Data attributes: `data-has-tip`, `data-tip-pos` (below only), `data-stacked`, `data-icon-only`, `data-label`. Imports `DataSurfaces.css` and `Tooltip.css` itself, so a consumer needs no extra stylesheet. |
| `components/IconTip` | Icon-only RecessedWell: required tip (the wording the icon stands for, rendered as the native `title`, `role="img"` and `aria-label`; no `role="tooltip"` span is rendered); optional tone (default quiet), utility (default `agent`) and status (takes precedence over utility). Icons come from `components/icons/VisageIcons`; size 16. |
| `components/Dialog` | Dialog: open/onClose/title/children, optional description and returnFocus ref. Radix owns containment and Escape; Close/backdrop dismiss and restore origin focus. |
| `components/Tooltip` | Tooltip: text and one trigger element; spacing reads space-xs. tooltipSurface(lines) supplies chart vendors safe DOM text with the same global appearance. |
| `components/HelpDisclosure` | text; local expanded state and aria-expanded/aria-controls on the shared Button. |
| `components/ContentState` | status: loading, empty, error, unavailable, stale or unknown; optional detail/onRetry. Reuses Loader, ErrorNotice and Button. |
| `charts/stacked-bar-drill` | StackedBarDrillChart: title/units/source, literal columns, series, selectionKeys and levels; optional filters/help. The [public contract](src/core/charts/stacked-bar-drill/index.md) owns defaults, level scope, navigation and recovery provenance. |
| `charts/area-trend-drill` | AreaTrendDrillChart: stacked categorical area, legend, day selection and optional raw-coordinate alternative actions. The [public contract](src/core/charts/area-trend-drill/index.md) defines columns, series and configured drill levels. Built under #3184 R0. |
| `charts/ranked-bar-drill` | RankedBarDrillChart: horizontal bars in supplied order, right-side values and configured drill levels with explicit units per level. The [public contract](src/core/charts/ranked-bar-drill/index.md) defines cost-to-token detail configuration. Built under #3184 R0. |
| `charts/rose-drill` | RoseDrillChart: area-scaled composition over supplied count rows, with raw-value branches and existing drill levels. The [public contract](src/core/charts/rose-drill/index.md) defines scope and empty behavior. Built under #3185 R0. |
| `charts/ring-gauge-drill` | RingGaugeDrillChart: supplied percentage rows and required raw-category gaugeSlots; missing progress remains distinct from zero. The [public contract](src/core/charts/ring-gauge-drill/index.md) defines slot validation and literal-status selection. Built under #3185 R0. |
| `charts/metric-drill` | MetricDrillChart: exactly one aggregate row, literal metric columns and independent level chains, rendered through Table/MetricPill/Button. The [public contract](src/core/charts/metric-drill/index.md) defines cardinality and units. Built under #3185 R0. |
| `charts/row-detail-drill` | RowDetailDrillChart: supplied ranked bars open current-cache row fields with separate units and coverage values, without another request. Built under #3185 R0; #3192 R0 retains category identity and resolves refreshed rows, with unavailable/stale feedback. The [public contract](src/core/charts/row-detail-drill/index.md) owns exact behavior and regression proof. |
| `charts/shared` | Family internals: ChartDrill/ChartDrillModal share one session, raw-value branches, metric actions and numeric detail; ChartMetrics composes supplied fields and chartOptions dispatches geometry. Built under #3192 R0, ChartDrill composes WorkspaceSection; ChartObservations owns the disclosure shared by ChartCanvas and Sankey; ChartPanel supplies current cached rows/error to the detail overlay. Under #3186 R0, the theme supplies pie/gauge paint and chartLabels owns display-only missing labels. See the [shared chart contract](src/core/charts/shared/index.md) for exact ownership and verification limits. |
| `components/icons` (`icons.ts`) | Shared Lucide exports for site pages, resolved from the foundation's single installation. |
| `components/icons/VisageIcons` | Divergent Cortex icon set; its [README](src/core/components/icons/README.md) owns the artwork and colour rules. Exports `StatusIcon` (status of type `StatusKey`: working, reviewing, idle, stalled, attention, queued, starting, offline, paused, completed, rework, blocked; optional duration shown in `cv-time`; size default 16), `UtilityIcon` (name, size default 16, optional title) and `ProviderIcon` (provider name with aliases such as anthropic to claude; optional `withBadge`; size default 16). Glyph markup is an inline string map that mirrors the SVG files in `status/` (24), `utility/` (34) and `providers/` (16). Colours are `var(--cortex-*, <token hex>)`; the 12 non-seat provider marks and the `#b2b7c6` unknown-provider fallback are literal donor colours with no token. The module imports `visage-icons.css` itself (`cv-icon`, `cv-status`, `cv-provider`, `cv-provider-badge`, `cv-time`, allowed by the eslint whitelist), so a consumer needs no extra stylesheet. Consumers today: RecessedWell and IconTip. Built under #3718 R0. |
| `loading/Loader` | spinner, skeleton, inline, page and button variants; label. The sole spinner/skeleton implementation, with reduced-motion support. |
| `components/BrandMark` | Decorative mark, not a control. Optional `light` (threshold, frost, verdant, sodium, nebula) draws a project's mark at doorway size in that door light; without it the container sets the height. Callers: AppShell, SiteShell, the portal and the Library's `doorIdentity.tsx` (the only `light` caller). |
| `layout/Page` | `Page` (native main props) and `PageSection` (required title; optional meta, onInfo, actions). Layout attributes are in `Page.css`; in a `cortex-page-row`, `data-flex="rail"` is a 22rem side column that does not grow and shrinks on a narrow page (the Library's system diagram). |

The shell slots are also optional properties of SiteConfig and are passed through Runtime. Keep global context there, not page-local actions. A site's pages consume Lucide through the shared icon exports rather than requiring another package installation.

### Design and verification

Tailwind v4 is integrated into the existing Vite build; tokens.css remains the single value owner. The shadcn-style primitives use Radix behavior and Cortex styling. No second design system is installed. `npm run lint` enforces token class vocabulary, no arbitrary Tailwind values, Core import boundaries and no console logging.

DESIGN.md wins where Flight Deck differs: square resting panels instead of rounded gradient cards; Control Edge for interactive boundaries; Bloom active navigation; canonical sodium hover; no seat-specific palette. Health bands, when needed by a consuming application, arrive through its SQL/API contract.

Browser logging uses canonical `@modules/tslogger/browser`. In current site source, `web/site.config.ts` calls `initBrowserLog({ endpoint: '/api/client-log' })`, and `web/api/endpoints/client_log.py` implements the receiving route. See the [API index](../../web/api/index.md) for validation and level gating. Source presence does not establish that the running frontend or API loaded these versions. No private browser logger or transport is substituted here.

Run the lint, typecheck and explicit-site build commands above. Verify Overview and /examples at 375, 768, 1024 and 1440 pixels. The examples controls are local demonstrations, and card/table requests target the status-card endpoint, which is currently unavailable pending pypostgres adoption. Fixture/browser verification does not establish a live domain integration.

### Daily Breakdown verification and activation

Built under #3171 R2 (revision 4396), with Huginn verdict 2324 and Muninn verdict 2325 PASS. The four-level chain is proven in a disposable consumer against the declared fixture contract. The production page does not mount DailyBreakdownSection and live endpoint discovery does not include the chart adapter. Upstream routes and production activation require a later accepted task; no live usage-data claim follows from this harness.

Run `sites/web/tests/run_chart_e2e.sh` with four absolute arguments: website, Foundation, canonical modules root and a fresh evidence directory. Its default chart mode builds/tests Foundation without a website, runs the six chart units, packages the adapter only in the disposable consumer, exercises all drill levels and checks a separate real-source unavailable probe. Optional fifth argument `areas` or `frontend` runs the unchanged area or generated-site regression suite. Each run owns fresh free-port listeners and cleans up only its processes.

The declared real-source unavailable probe returns HTTP 404 in that disposable consumer; its exact URL is recorded on task #3171. Fixture state checks intentionally return 404 or 500 at the configured source route; other console/JavaScript errors fail the gate. W5/4983 records 45 site tests, six chart units, five lifecycle fault cases and the browser pass with opened screenshots. The Raven passes retain an independent execution limitation; their source review is not a fresh runtime certification.

### Area trend and ranked cost verification

Built under #3184 R0 (revision 4404), with both Raven PASS verdicts. The area-trend and ranked-bar harnesses share the existing stacked-bar harness's session, level renderer and global dialog. Consumers supply literal rows, columns, filters, levels and optional per-level units. Upstream SQL owns aggregate grain and ranked order; the cost base explicitly changes from USD to tokens in configured details. No production domain route or persistent activation follows from these harnesses.

The same chart runner now includes both disposable consumers. W1/5031 records seven chart units, Foundation typecheck/lint/build without a website, a browser integration pass in 28.49s and a separate 45-test site regression in 20.90s. Its parity ledger is in the task's extraction contract under `docs/references/chart_harnesses/`. It records both complete drill chains, tooltips, legend, exact request/console checks, desktop/mobile captures and feedback states. Stale feedback was source-inspected, not separately induced. The Raven passes retain their independent execution limitation; these results are the builder's recorded evidence, not a fresh documentation-seat runtime run.

### Monitor activity verification and activation

Built under #3185 R0 (revision 4405), with Huginn V2343 and Muninn V2344 PASS. Agent Dispatch uses cached selected-row detail with separate percent/ms units and coverage fields; Block Composition selects tool, hook or source/provider/model branches; Hook Activity supplies four independently actionable metrics; Tool Outcomes preserves raw status and supplied percentage values. Shared appearance is independently accepted under #3186 R0. The activity extraction contract (donor trace, KEEP/FIX/LEAVE ledger, scope prerequisites, exercised parity) is not in this repository.

Builder W3/5064 records the default chart runner's final fresh disposable integration at `/tmp/visage-3185-final-proof-5`: exit 0, one integration passed in 50.08s, including Foundation typecheck/lint/build/backend checks without a website, 12 chart units and six lifecycle fault cases. The existing Daily/Monitor and new activity consumers passed. A separate site regression passed 45 tests in 20.68s at `/tmp/visage-3185-final-regression`. These are retained builder results; the Raven passes preserve independent execution limits and this documentation stage adds no fresh browser certification.

The activity fixture exercises all branch terminals, Back/Close/Escape/focus return, hover and keyboard selection, missing versus zero, invalid slot/cardinality, missing-provider fail-closed requests, feedback/Retry, cancellation and literal wire filters. Captures cover 375/768/1024/1440; console records contain zero unexpected errors. The axe report has zero violations with gradient contrast incomplete findings retained, so it establishes no automated contrast certification. Only fresh owned disposable consumers loaded the candidate and were cleaned up. No production route, donor data migration, persistent service restart or live domain integration is claimed; consumer backends must supply the declared SQL grains and raw provider keys before adoption.

Activity unit and browser subflows use the existing parent `test.charts.unit.log` and `test.charts.browser.log` targets through jslogger; chart orchestration and fixture failures stay on the existing Python/pyprocess timeline. They introduce no separate browser logger or log destination.

Test log inventory below uses undated init_log targets. Canonical loggers append `_YYYYMMDD.log` and own rotation; evidence directories are caller-supplied, not production log locations.

| Target | Location and writer |
| --- | --- |
| test.charts.log | Evidence logs: Python e2e/test_chart_e2e.py and pyprocess share a timeline; run_chart_tests.sh uses its separately supplied evidence root through shlogger. |
| test.charts.launcher.log | `<evidence>.launcher/logs/`, run_chart_e2e.sh through shlogger; suite selection, exit and failure. |
| test.charts.unit.log | Evidence logs, unit/chartUnits.driver.mjs through jslogger; unit execution and Vite disposal. |
| test.charts.browser.log | Each browser evidence logs directory, e2e/chartBrowser.driver.mjs through jslogger; browser flow, capture and target disposal. |
| test.charts.lifecycle.log | Fault-test evidence logs, unit/chartLifecycle.driver.mjs through jslogger; injected failures, contextual error records and verified completion. |
| test.cinematic.browser.log | Cinematic evidence logs, e2e/cinematic.driver.mjs through jslogger; observations, captures, socket/target disposal and event persistence. |
| test.cinematic.log | Cinematic suite evidence logs, e2e/test_cinematic_e2e.py through pylogger/pyprocess; assembly, execution and cleanup. |

### Layout scalability verification and activation

Built under #3191 R1 (revision 4604), with Huginn V2515 and Muninn V2516 PASS. The [shared chart contract](src/core/charts/shared/index.md) documents optional semantic sizing and independent root/drill choices; [DESIGN.md](../../docs/DESIGN.md#components) owns the seven family tokens and responsive bounds. AppShell lists page links in one sidebar. It scrolls the active link into view when the path, page registrations or navigation size changes, and scrolls a keyboard-focused link into view. Its ResizeObserver disconnects on cleanup. WorkspaceSection headings inherit canonical typography, the luminous rule and contrast-mode suppression even outside Workspace.

Builder W4/5606 records cinematic integration PASS in 74.38s: 32 family captures, 12 navigation scenarios with 5/12/25 pages across several application areas, and 16 representative compositions at 375/768/1024/1440 pixels. All 72 family/navigation/composition captures were opened by the builder. Overview, Palimpsest, chart-reference and form/config compositions had no body or main horizontal overflow; analytical regions retained Atmospheric treatment and enclosed controls retained Contained treatment. Evidence is in /tmp/visage-3191-acceptance, including layout-scalability.json and the existing test.cinematic.browser.log timeline. Run the chart runner's cinematic mode described below to reproduce these checks; it uses the existing log destinations.

W4 also records default chart integration PASS in 55.49s at /tmp/visage-3191-final-charts, including Foundation typecheck/lint/build without a website, 16 chart units, six API units and six lifecycle cases; site regression passed 45 tests and backend regression passed 20. These are retained builder results, with independent reviewer execution limits, not fresh documentation-seat browser certification. Source and fresh disposable consumers are proven; persistent production uptake remains unclaimed. R1 and W3/5604 separate the supplemental live areas failure: Palimpsest V7 health latency exceeded the existing three-second read timeout. The upstream owner must restore latency before an advisor-directed live canary can establish uptake; this task authorizes no Visage timeout or configuration change.

### Visual-layer regression verification

Built and verified under #3190 R0 (revision 4415), with Huginn V2355 and Muninn V2356 PASS after the logging remediation. ChartCanvas retains the installed ECharts 6.1.0 setTheme path: contrast and forced-color changes refresh the mounted instance; reduced motion schedules a redraw with animation disabled. The shared theme binds time-axis labels through ECharts' timeAxis key. Native forced-color tokens use Canvas/CanvasText for surfaces, labels and boundaries, system colors for categorical marks and an ordered Canvas-to-CanvasText heatmap ramp. Decorative fills and halos remain suppressed in contrast modes.

WorkspaceSection still defaults to Atmospheric for analytics. The Controls and Inset composer examples explicitly select Contained, preserving their inputs and actions. The authored filter/date-range example keeps its specified Atmospheric region with contained controls and picker. W1/5112 records the consumer inventory and current desktop/mobile captures. Historical ce2e17ef image comparison and operator-reference pixel parity are not established; both Raven passes retain the unresolved authority record for the claimed baseline waiver.

Builder W3/5125 records fresh disposable chart integration at /tmp/visage-3190-rework-chart: exit 0, one integration passed in 54.79s, Foundation typecheck/lint/build without a website, 12 chart units and six lifecycle cases. Cinematic integration at /tmp/visage-3190-rework-cinematic passed in 44.58s: eight current-page captures, two mounted repaint scenarios, four-width axe checks with zero violations and no runtime errors. The retained foundation-visual-audit.json reports actual axis/series colors, rendered glyph contrast, stable instance IDs and unchanged datasets across baseline, high-contrast/reduced-motion, forced-color and restored states. Token swaps used to make repaint observable are test-only.

Foundation visual and Monitor helpers propagate contextual failures to their existing runner's single logging boundary. Lifecycle assertions require exactly one persistent record for each injected rejection; terminal failure retains stderr, failing exit status and an unmet assertion plan. Existing log destinations above are unchanged.

These are builder fixture results; the reviewers did not rerun the browser or standalone suites. The chart-route containment whitelist gap remains a non-blocking review note. No production data contract, historical visual parity, persistent service restart or broader activation follows from this release. The chart harness indexes and extraction contracts retain their fixture-only scope.

### Cinematic Depth verification and activation

Built under #3183 R1 (revision 4403), with Huginn V2337 and Muninn V2338 PASS after the direct-band-label and teardown remediation in candidate 94cc4cd6cbed46cc2968309581a1236ccdda71a3. AppShell owns the continuous static environment; WorkspaceSection and ChartCanvas expose it through transparent data regions. Contained sections and the global Dialog retain opaque detail surfaces. The shared theme owns axes, legends, tooltips, band labels, emphasis, reduced-motion and contrast guards; chartPresentation binds area falloff and title clearance while preserving data, datasets, encodings and axes.

The site-owned development route `/examples/charts` composes the registered static wrappers, AttentionStrip, filters, date inputs and selection/detail controls from authored fixtures. It is absent from production page registration. The controls demonstrate local state; dates and filters do not query or recalculate fixture values. See the [web example contract](../../web/index.md#cinematic-chart-example).

The chart runner above accepts fifth argument `cinematic` and optional sixth argument pointing to the original #61165 reference image. A fresh evidence directory receives four-width resting captures (375/768/1024/1440), desktop/mobile hover, selected, drilldown, dismissal, unavailable and reduced-contrast captures and audit.json. The reference image is required for the side-by-side comparison. Each run uses its own free-port processes. Cinematic mode serves the disposable example and runs Lighthouse; run default chart mode separately for Foundation's standalone checks without a website.

Builder W5/5053 records cinematic 1/1, chart integration 1/1 (including API 6/6, chart units 8/8 and lifecycle faults 6/6), backend 20/20, site 45/45, area integration 1/1 and generated-site frontend 1/1. Evidence roots are `/tmp/visage-3183-rework-labels`, `/tmp/visage-3183-rework-complete`, `/tmp/visage-3183-rework-areas` and `/tmp/visage-3183-rework-frontend`; W5 names the separately opened Daily desktop/mobile states. The cinematic audit reports zero axe violations at all four widths, CLS 0 and no browser errors. Its conservative double-atmosphere composite gives dense labels 5.4156:1, primary text 8.5606:1 and control edges 3.5124:1. These are local fixture measurements, not deployed performance or fleet accessibility certification.

The remediated runner reports final success only after socket closure, successful target-close status and event persistence. The sixth lifecycle case injects failures in each of those operations and requires contextual error records, a failing exit and no final success. Both Raven passes confirm source remediation while retaining an independent execution limitation. Source and freshly served fixture behavior are proven in the builder record; no existing fleet listener was rebuilt or restarted, and Daily production activation remains withheld. Persistent runtime uptake is unproven.
