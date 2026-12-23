# Frontend index

The foundation frontend: the one Vite, React and TypeScript package for every site. It renders what the API serves. SQL calculates, the API transports, this package renders.


Foundation supplies complete canonical appearance, layout, states, accessibility and interactions through component defaults; ordinary applications provide content, data and supported options without local CSS. Extend reusable capabilities in Visage Foundation and synchronize verified public-safe changes into this snapshot. The [application-area target contract](../../docs/ARCHITECTURE.md) requires one central website to compose project page registrations into this shared runtime. The current site page contract is not a built application-area registry; the inventory below describes existing code.

## What this directory owns

- The only `package.json` and lockfile in the tree.
- `createViteConfig.ts`, the TypeScript factory that validates supplied absolute paths, typechecks the site and builds Vite's configuration. It uses canonical tspaths, tsvalidate and tslogger exports; Foundation has no `vite.config` of its own and never selects a site.
- Cortex Core in `src/core/`: tokens, the shell, the loader, the status card and the runtime that boots a site.

## What belongs here and what does not

Belongs: reusable website frontend functionality: controls, components, hooks, browser functions, charts, CSS, themes, animations, layouts, web utilities and the runtime that boots a site.

Does not belong: general-purpose TypeScript or JavaScript utilities (those are Cortex Modules `ts/`, imported as `@modules/*`), and a site's pages, features, assets, SQL or routes. Browser-specific gaps in a Cortex Module are fixed in Cortex Modules, not worked around here. Ownership and the proposed `hooks/` and `utilities/` layout are in [Module ownership](../../docs/ARCHITECTURE.md#design-and-handoff-material) (Operator #51839 and #51872). A site's own parts live in its `web/`. No second `package.json`, lockfile or `node_modules` may exist anywhere else under `sites/`.

## Layout

```text
index.html                 Vite entry document.
package.json               Package manifest. Version is YYYY.M.D-NNN.
createViteConfig.ts        environment.cortex factory: validation, typecheck, aliases, dedupe, proxy, virtual:cortex-site.
siteTypecheck.ts           Generates a compiler profile from supplied site and Foundation configs.
tsconfig.json              This src only.
tsconfig.node.json         TypeScript factory and siteTypecheck.ts.
eslint.config.js           Token, boundary and no-console rules; applies from whichever directory eslint runs in.
src/main.tsx, App.tsx      Entry: hydrates prerendered markup when it matches the route, or mounts the app; App passes dehydrated query state to Runtime.
src/core/theme/            tokens.css (the only file with raw colour values) and base.css.
src/core/layout/           AppShell and SiteShell: brand header, project door bar, page sidebar and workspace; Page, Workspace, WorkspaceFrame, BalancedCardGrid, FactStrip, ListDetail, PageToolbar, Backdrop and ArrivalVeil.
src/core/loading/          Loader: the one spinner and the one skeleton.
src/core/components/       Shared components, hooks and class stylesheets; see the Shared component registry below.
src/core/charts/shared/    ChartCanvas, ChartPanel, DrillModal, useDrill, token theme/tooltip, stackedBars, bars, areaLine builders and seriesIdentity (direct labels, small and row multiples, column legend).
src/core/charts/stacked-bar-drill/  StackedBarDrillChart public harness and configured drill levels; index.md owns its contract.
src/core/runtime/          Runtime (bootstrap), prerender (server render entry through React DOM static prerender), navigation (directoryHref, navigate, replace, usePath, ServerPathContext), useApiRows, useElementWidth (an element's current width, through a ref), useHeldFailures (keeps a polled read's last error through a refetch; the same file's useLoggedFailure holds and logs one read's error), useAttachments, attachmentDraftStore (IndexedDB), modalHistory, copyText, format, identityColor, showcaseTransport and showcaseReplay (showcase build), SiteConfig types, the virtual:cortex-site declaration.
```

## Dependencies and consumers

Depends on react, react-dom and @tanstack/react-query, and on the backend whose origin the site passes as `apiUrl`, through the dev proxy for `/api` and `/health`.

Consumed by every site's `web/` through the `@/*` alias. The runtime imports the module id `virtual:cortex-site`, which the site's Vite entry resolves to its own config file, and registers that config's pages in the shell.

## Boundary invariant

Foundation never discovers, scans, imports or depends on `web/`; `web/` is portable source that locates Foundation through one setting in `web/config/` (operator #53371 and #53374). Built for the frontend in task #2834: `createViteConfig.ts` receives absolute paths from the website's own entry. In this downstream snapshot two showcase adaptations name `web/` paths: `src/core/runtime/showcaseTransport.ts` imports the local demo fixtures it answers reads from, and `src/core/layout/app-shell.js` resolves the core from a `web/` base; the rest of Foundation frontend source and config contain no `web/` literal, `@site` alias or site-root variable. The one location setting is `foundation.dir` in `web/config/site.json`, read by `web/vite.config.ts`. See [Architecture, Foundation, web baseline and module imports](../../docs/ARCHITECTURE.md#design-and-handoff-material).

## Site contract

- The site's own Vite entry (`web/vite.config.ts`) reads `web/config/site.json` through canonical tsconfig, resolves paths against its own directory through tspaths and loads `<foundation.dir>/frontend/createViteConfig.ts` with `environment.cortex`: `siteConfigFile`, `siteTsconfigFile`, `runtimeDir`, `allowedDirs`, `modulesDir`, `host`, `port`, `apiUrl`. The factory validates paths through tsvalidate, invokes `siteTypecheck.ts` and returns the Vite configuration. Config-time compiled module imports use the existing project-relative `_modules` bridge, as permitted by Decision 365; browser imports retain the configured aliases.
- Aliases: `@/*` is `src/*`; `@modules/*` is the `modulesDir` the site passes. The site's config module is reached only as `virtual:cortex-site`, resolved by the factory's plugin to `siteConfigFile`. Browser code uses the `@modules/tslogger/browser` entry.
- Vite's root is this directory, so `resolve.dedupe` pulls react, react-dom and react-query from this package for site files too. `server.fs.allow` is this directory, the site's `allowedDirs` and `modulesDir`, plus their real paths; the site root as a whole is not opened.
- `tsconfig.json` covers Foundation `src` only and names no site. The site's `tsconfig.json` declares site files and overrides without extending a hardcoded Foundation location. `siteTypecheck.ts` writes `<paths.runtime>/tsconfig.site.json` extending the selected Foundation and site profiles, with aliases resolved against their owners. Vite startup/build runs that check; relocation follows `foundation.dir`.
- Dev server host and port come from `frontend.host` and `frontend.port`, and `/api` and `/health` proxy to `api.url`. The site's Vite entry reads them from the untracked `web/config/site.local.json` laid over the published `site.json`, so the published file holds no local address. A second site sets its own ports there.
- In-app links take the directory form with a trailing slash so a static host serves them without a redirect: `directoryHref` in `src/core/runtime/navigation.ts` gives that form to `navigate`, `replace`, and every `AppShell` and `SiteShell` link. An `AppShellPage` with a `redirect` links straight to its target. `AppShell` compares a door's `href` with its trailing slash removed, so route matching on the slashless current path is unchanged.
- The Vite cache is `<paths.runtime>/vite`, so sites never share `node_modules/.vite` or re-optimize each other. It holds a generated `deps/package.json`, which is not a manifest: a manifest check under `sites/` must skip `.runtime/`.
- The list endpoints serve an envelope `{ rows, returned, available, complete }`. `useApiRows` returns it unchanged and a page reads `rows` from it.

## Rules

- The foundation is read-only to sites. A global change is made in Visage, then validated against representative sites.
- One loader. Every loading state renders `core/loading/Loader`. A site never writes its own spinner or skeleton.
- Rule 0. The API keys are the SQL column names and props, types and bindings keep them unchanged. `StatusCard` takes `status_card_label`, `status_card_value`, `status_card_state` and `status_card_detail`. No mapping layer, no case conversion.
- No calculation in a component. Counts, sums, groups, filters and status bands arrive from SQL views. `status_card_state` maps straight to a class and a token.
- Raw colour values live in `src/core/theme/tokens.css` only. Components read `var(--cortex-*)`.
- No logger, logger wrapper or console helper in `src`.

## Validate

```bash
cd foundation/frontend
npm install
npm run typecheck                                  # Foundation src and config tooling; needs no site
npm run lint                                       # this src
npm run dev -- --config /absolute/path/to/web/vite.config.ts
npm run build -- --config /absolute/path/to/web/vite.config.ts
./node_modules/.bin/tsc --noEmit -p /absolute/path/to/web/.runtime/tsconfig.site.json
```

The last command uses the compiler profile generated by the site's Vite entry; use the configured `paths.runtime` if it differs from `.runtime`. `dev` and `build` need a site: Foundation alone has nothing to render, so the config path is always passed. Open the site's `frontend.host:frontend.port` with its backend running. The Overview status-card request currently shows its error state because the data endpoint is not served pending pypostgres adoption. This is not a populated dashboard. The browser console must be checked separately.


## Shared component registry

All imports below start at `@/core/`. The running reference for these components is Visage's `/examples` page; this site carries no examples page.

| Import | Contract |
| --- | --- |
| `layout/AppShell` | Existing siteName/pages/activePath/onNavigate contract, plus optional context and systemTray slots. Header and page links remain mounted; only the workspace scrolls. |
| `layout/SiteShell`, `layout/WorkspaceFrame` | SiteShell optional `workspaceScroll="desktop-panel"` makes the `main` workspace a viewport-sized panel that clips at desktop width only (`data-workspace-scroll`); the content owns its scroll regions. WorkspaceFrame optional `viewportFit` (default false) sets `data-viewport-fit` so the frame fills that panel. A desktop dashboard passes both; see the desktop dashboard composition standard in `docs/DESIGN.md` and `docs/ARCHITECTURE.md`. WorkspaceFrame optional `shellFill` (default false) sets `data-shell-fill` so the frame fills the space below the shell header; Telemetry sets it. SiteShell `workspaceScroll` also takes `panel`. `layout/WorkspaceFrame` exports StatusStrip too: a strip of status wells with optional actions at the far end. |
| `layout/Page` | Page is the `main` column with one inset and gap. PageSection takes title and optional meta, onInfo and actions over its content. |
| `layout/BalancedCardGrid` | BalancedCardGrid with BalancedCardGridItem children (size normal, wide, compact or dense); `flow="column"` opts out of grid balancing for a column-flow strip and sets `data-flow="column"`. `layout/balancedColumns` chooses the column count and supplies `columnsForWeights`, `spansForWeights` and `buildBalancedPreStyle`, which emits the pre-hydration container-query column counts and item spans shared with `FactStrip`. |
| `layout/FactStrip` | Row of small fact tiles; size compact (default), wide or roomy sets how small a tile may get, with the same column balancing and pre-hydration column and span rules as BalancedCardGrid; compact container rules apply only to the compact size. |
| `layout/ListDetail` | `list` beside the `detail` of the chosen item; the detail drops under the list on a narrow page. |
| `layout/PageToolbar` | PageToolbar (sticky control bar), ToolbarField (label, optional htmlFor) and ToolbarSpacer. |
| `layout/Backdrop` | The scene behind a page: atmosphere, film over a poster still and haze. Optional light, dim (default false) and backgroundVideo (empty string leaves the still); `layout/useBackdropFilm` holds the film state over the controller in `layout/backdropFilm.js` (typed by `backdropFilm.d.ts`). Also exports the artwork, film and poster paths. Callers: SiteShell and the Portal page. |
| `layout/ArrivalVeil` | Finishes a portal crossing: reads and removes `?portal=<light>`, shows that light and fades it. Rendered by AppShell. |
| `layout/app-shell.js` | The AppShell as a custom element for static mockups, reading doors and pages from its `site-config` attribute. |
| `layout/Workspace` | Workspace requires title/children; description, dataDense (default false) and density (`dashboard`) are optional. dataDense stacks the data layout at tablet widths. `density="dashboard"` selects the compact desktop dashboard column: a flex stack that from 1280px wide fills the frame, hides overflow and tightens heading, section padding and section type. WorkspaceBand takes children and optional columns (2, 3, `summary`, `governance`; one column below 1280px) and `grow` (the band claims the remaining height; its section and the bounded table inside scroll internally). WorkspaceSplit takes children and ratio (`even` or `figuresChart`; two columns from 768px and 1024px respectively). WorkspaceSection requires title/children; wide defaults false and surface defaults atmospheric (transparent), with contained selecting Surface. ControlRow children and Field label/children with optional htmlFor compose controls without local CSS. |
| `components/AttentionStrip` | Required children and actions slots; a role=alert strip with an explicit Critical (default) or Warning label and severity glyph, chosen by `severity`. Consumers supply message and controls; no command or acknowledgement is dispatched internally. |
| `charts/streamgraph/Streamgraph` | Required rows: StreamPoint[] ([local_date: string, total_tokens: number, exact_model: string]) and accessible label. Upstream supplies aligned tuples; no gap filling. Direct band labels, legend and shared tooltip use tokens. Optional onSelect(row, origin) handles mark or keyboard-observation selection. |
| `charts/calendar-heatmap/CalendarHeatmap` | Required rows: CalendarPoint[] ([date: string, intensity: number, observation?: number]), range: [string, string], maximum: number and accessible label. Intensity uses tuple index 1; optional `observationDimension` selects index `'1'` (default) or `'2'` for tooltip and observation text. Supplied maximum bounds the intensity key; omitted dates remain missing, distinct from zero. Optional onSelect(row, origin) and drill. |
| `charts/sankey/Sankey` | Required node `rows`, `links` and accessible `label`. Optional `columns` names the served node key and link keys as `{ node, category, series, value }`; without it, keys default to node `name` and link `source`, `target`, `value` (legacy node tooltips also use `value`). Connectivity and values are supplied; nodes are not draggable. Optional `onSelect(node, origin)` and `drill`; links have shared tooltips and a separate text disclosure. |
| `charts/cartesian/CartesianChart` | Required rows, literal ChartColumns, units, accessible label and plot: areaLine or bars; optional sizing (ChartSizing; default `ranked` for bars, `trend` for areaLine; `compact` selects `--cortex-chart-compact-height`, and compact bars with more than five rows add ECharts dataZoom inside and slider scrolling so every served row stays reachable), colorBy (`category`, bars only: each category takes the next series colour in served order), seriesSlot (1 to 4: the series colour the chart starts from) and onSelect(row, origin). With neither colour option a chart draws in `series-1`. Reuses the same builders as query-backed charts, preserving raw observations and supplied rank order. Static wrappers do not fetch or configure drill levels; the consumer owns selection/detail composition. |
| [Shared chart observations](src/core/charts/shared/index.md) | The chart-specific icon opens a bounded sample overlay. Keyboard selection and Escape dismissal use the shared control. |
| `components/SourceDialog` | Source and field dialog. Requires title, shows, read, fields, served, filters, freshness, caveats, notReported and onClose. Optional `loading` defaults to false. When true, undefined served fields show loading and the table body has `aria-busy`. Null remains null. Optional request, sqlView, formula, foot, tag and label overrides. Synapse card help consumes it. |
| `components/Button` | Variants primary (default), secondary, consequential, destructive, quiet, ghost; accent (frost, verdant), size (small, medium, large), compact, iconOnly, pulse, pending and native button props. With `href` it renders a link. Pending uses Loader, is busy and cannot be activated twice. |
| `components/FormControls` | Input native props; Textarea native props plus toolbar; Select label/options plus Radix root props (the selected option label is resolved only for a controlled `value`); Toggle label plus Radix Switch props; Checkbox, RadioGroup (optional segmented), Combobox, InputGroup and ActionToolbar. Labels and aria-describedby belong to the consuming form. |
| `components/MessageEditor` | value, onValueChange, optional inputRef and native textarea props. Renders a full-width Textarea (min-height `--cortex-message-field-height`) with one bar below it: the UPPERCASE, lowercase, Sentence case and Clean spacing buttons (apply to the selection, or the whole text with no selection; disabled when empty, readOnly or disabled) and, inside an AttachmentField, the attach controls at the bar's right edge. Shared by RespondForm, the direct message dialog and the advisor and Whisper dialogs. |
| `components/AttachmentField` | attachments (useAttachments(draftKey?)), optional disabled, children (the editor). With a draftKey, `useAttachments` keeps the staged files in IndexedDB (database `cortex.attachments.drafts`, store `drafts`, via `runtime/attachmentDraftStore.ts`) under that key, restores them when the key mounts, and `clear()` deletes them; with no key the files stay in memory only. Store failures are logged through `@modules/tslogger/browser`. Provides the Attach screenshot button, the paste-or-drop note and file input to MessageEditor through AttachmentControlsContext, handles paste and drop on the field, and renders removable Thumbnails and the refusal notice below. |
| `components/AgentCard` | Fleet seat card: name parts, provider, role, activity, status, statusTip, quiet, task, terminal and tools (each an `AgentSignal`: label, age, state, samples, samplesLabel, tip), tokensRate/tokensTotal, context, contextHelp, model, unmonitored, selected, onToggle, onOpen, actions. Each signal row prints the served label and age as text beside its icon (for example "Unchanged, 23s ago" or "Observing", joined by a middle dot in the UI); with no samples and no label or age it draws the dashed Empty mark. Consumer: `sites/web/pages/synapse/boards/FleetBoard.tsx`. |
| `components/ActivityStrip` | values (oldest first; 1 changed, 0 observed and unchanged, null not reported), tone (active or muted), label, compact. A 1 is a full-height lit bar, a 0 a half-height steel bar, a null a thin dim dot. Used by AgentCard signal rows. |
| `components/StatusCard` | The unchanged SQL-named status_card fields; StatusCardSkeleton reserves card geometry and uses Loader. |
| `components/DataSurfaces` | IconBadge icon/tone/children; Pill children/tone/title; MetricPill tone/children; Table caption/children/bounded (bounded sets `data-bounded` on `.cortex-table-scroll`: maximum height of twelve compact control heights, vertical internal scroll, sticky `thead th`; default false); ValueCell tone (required SurfaceTone) and children, a `td` that paints a served value in its tone; TableSkeleton label; Feed native ordered-list props; FeedItem meta/tone/children. Slots never rename fields or compute values. |
| `components/RecessedWell` | The inline metadata well (`.cortex-metric-pill` with a `.cortex-tone--*` tone). Props: tone (quiet, violet, frost, sodium, ok, warning, critical; default quiet), utilityIcon, statusIcon (takes precedence), iconSize (default 14), tooltip, title, tipPos (above or below), role, dataLabel, ariaLabel, onClick, stacked, iconOnly, className, style, children. With onClick it renders a `button`; otherwise a `span` (tabIndex 0 when a tooltip is set). A tooltip renders a `role="tooltip"` span (`cortex-metric-pill__tip cortex-tooltip`) linked by aria-describedby. Data attributes: `data-has-tip`, `data-tip-pos` (below only), `data-stacked`, `data-icon-only`, `data-label`. Optional `valueState` (info, ready, good, warning, critical, missing) with `valueThreshold` names a served state, sets `data-value-state` and chooses the icon in place of the two icon props. A null child, or the not-reported word, shows as `not reported` in the missing state. Imports `DataSurfaces.css` and `Tooltip.css` itself, so a consumer needs no extra stylesheet. |
| `components/SummaryReading` | One value of a summary card in a RecessedWell. Props: value, pending (default false; shows `loading`), failed (default false; shows `unavailable` in the critical tone with the blocked icon), tone (default frost) and statusIcon for a served value. A null or undefined value on a settled read shows as not reported. Callers: the Synapse, MyelinDrite, Palimpsest and Telemetry area summaries. |
| `components/IconTip` | Icon-only RecessedWell: required tip (the wording the icon stands for, rendered as the native `title`, `role="img"` and `aria-label`; no `role="tooltip"` span is rendered); optional tone (default quiet), utility (default `agent`) and status (takes precedence over utility). Icons come from `components/icons/VisageIcons`; size 16. |
| `components/Dialog` | Dialog: open/onClose/title/children, optional description, titleAccessory, returnFocus, focusPanel, layout (`standard` or `custom`), dismissal switches, historyDepth/historyView and `portal` (default true; false keeps a standard dialog inline for server prerendering). Close, backdrop and Escape dismiss by default. Also exports DialogCloseButton and DialogHeading. |
| `components/Tooltip` | Tooltip: text and one trigger element; spacing reads space-xs. tooltipSurface(lines) supplies chart vendors safe DOM text with the same global appearance. |
| `components/HelpDisclosure` | text; local expanded state and aria-expanded/aria-controls on the shared Button. |
| `components/ContentState` | status: loading, empty, error, unavailable, stale or unknown; optional detail/onRetry. Reuses Loader, ErrorNotice and Button. |
| `components/FigureCard` | FigureCard: label, value (already formatted ReactNode), optional detail, tone (SurfaceTone, default frost) and hero (default false; the card takes the full row). FigureCardGrid: children, an aria label for the section and optional density (`compact`, used in desktop dashboards). Contract in `docs/DESIGN.md`. Consumers: the Axon page panels in `sites/web/pages/axon/panels/` and, in the showcase, the Engram pages in `web/pages/engram/`. |
| `components/VerdictCard` | A served state leading a Card. Props: title, state (ValueState; null shows Not reported), answer (served word, otherwise the state's standard word), value, valueLabel, onValueAction with valueActionLabel (makes the value a `Button`), summary, actions, children and headingLevel (2 or 3). Callers: the Engram Audit and Processing views. |
| `components/ConnectionCard` | Two served statements and the connection between them: from, to (label, text, marks, keys, keysNote, valueState), relation, line (solid or dashed), linkMark and footer. Callers: the Engram Audit page and relationship browser. |
| `components/CheckboxFilterMenu` | Multi-select checkbox menu behind a Button: label, summary, options, selected, onChange, optional All, None and empty labels, disabled. Caller: the Palimpsest Usage board. |
| `components/FiguresDialog` | A quiet Figures key that opens a chart panel's served figures in a Dialog: title, description, children. Caller: the Axon view sections. |
| `components/IntroLoopVideo` | Decorative film with an intro that hands over to a loop; poster only before hydration and under reduced motion. Props: introSrc, loopSrc, posterSrc, fit. No importer. |
| `layout/Hero` | A page's opening scene: title, description or lead paragraphs, actions and optional media. Caller: `layout/Workspace`. |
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
| `components/FormattedText` | Served written text laid out for scanning. Props: text (as served), collapsed (default false; clamps to 9rem), id, onClamped (called with true when collapsed text overflows; the fade shows only then). Markdown `#` headings, `-`, `*` and numbered lists (each item keeps its served number, indented items nest) and fenced code (a bare backtick line, optionally with a language tag shown as a chip) become blocks. Paragraphs and list items split into sentence runs, each in its own well, with a leading label such as "Source:" as a frost chip. Backtick spans, absolute and relative paths and `namespace:name` identifiers become code chips and `**bold**` becomes emphasis. Markdown markers become formatting; words are not rewritten. Callers: `sites/web/pages/synapse/tasks/` TaskLedger, TaskSpecification, TaskStatusHistory and TaskAccountability, `components/DataSurfaces` and, in the showcase, the Engram Audit, item detail and retrieval views. |
| `components/formattedClauses` | `splitClauses(text)` returns `{ label, value }` runs. It cuts after sentence punctuation, before `(1)` style enumerators and before a labelled line, never inside round brackets, backtick or bold spans. Caller: FormattedText. |
| `components/SettingCell` | One setting: label, then optional status, note, control and actions slots; the note takes the spare height so controls line up across a row. With onSubmit it renders a form, otherwise an article. Also exports SettingGroup (title, icon, tone), a titled run of cells. Callers: `SettingEditor` in `sites/web/pages/synapse/boards/SettingsCatalogDialog.tsx` and, in the showcase, the Engram runtime settings. |
| `components/Surface` | Card: raised panel with title, titleMeta, headingTreatment, provider, actions, toolbar, footer, scroll, accent, bodyRef and valueState. Well: recessed surface for inputs and action bars. |
| `components/DataCard`, `components/DataCardRows` | DataCard is a Card with a title, optional help (onInfo) and open (onOpen) keys, compact density, transparent chart surface and provider identity; DataCardReading shows its reading. DataCardRows exports DataCardEvidenceRow, DataCardStatsGrid, DataCardReadingRow, DataCardStat, DataCardNote, DataCardExample and DataCardChart. DataCardStatsGrid `holdHeight` (default false) keeps every row of a long grid at its own height in a column that runs short. |
| `components/ProviderQuotaCard` | One provider quota bucket on Card: state mark, help and open keys, source, bucket, value and unit, meter and reset slots. |
| `components/MetricTile` | label, value (`not reported` when null), tone, note, onInfo, onOpen, openHelp, optional exampleReason and children. |
| `components/StatusCardGrid` | Section grid for StatusCard children. |
| `components/Breakdown` | BreakdownSection (title, note, rows) and BreakdownRow (label, value, detail, served percent drawn as a Meter). |
| `components/Meter` | Meter draws a served percent with optional mark, tone or valueState; ShareBar draws served values as parts of one bar with a key. |
| `components/LimitGauge` | LimitGauge dial for one served percent (label, display, valueState, notes); LimitGauges lays out a wrapping row. |
| `components/StateValue`, `components/StateMark` | StateValue colours a value by its served state; also exports servedValueState and valueStateInk. StateMark shows the state as one icon with the label as tooltip. |
| `components/StatusGlyph` | StatusGlyph (glyph, colour and optional word) and StatusWord for kinds working, reviewing, stalling, stuck, idle, unknown. |
| `components/SnapshotStamp` | Served capturedAt and optional ageSeconds; states when the capture time is not reported. |
| `components/UnservedNotice` | UnservedNotice and DisclosureNotice (unserved, wrongScope, wrongMeaning) name why a card has no usable data. |
| `components/ErrorNotice`, `components/ErrorBoundary` | ErrorNotice is the failure surface (title, detail). ErrorBoundary renders it for one panel's render failure. |
| `components/ServedTable` | Grid table of served columns and rows, optional minimum width with sideways scroll and a per-row detail key. |
| `components/RecordBlock` | Labelled record block with tone, meta, end and a mono or prose body well. |
| `components/ColumnHeading`, `components/SectionHeader` | ColumnHeading is the raised column label. SectionHeader is the section title with meta, actions and optional help key. |
| `components/PageHeader` | Page title and one-line description with optional inline, inset and actions. |
| `components/MessageRow` | MessageRow (header, preview, meta, title, clamped body, tones, actions, inline slot), MessageColumnHeader, InlineEditor and InlineConfirm. |
| `components/MessageDialog` | Dialog with the composer layout; widePreview selects the review width. |
| `components/Composer` | Mode switch, target pills, the mode's inputs and one send button with a blocked reason. |
| `components/BatchActionBar` | One primary action, secondary and housekeeping actions with counts, optional picker, legend and result note; a zero count disables an action. |
| `components/TextAction` | Small mono text button with tone, inline and ground; disabled stays focusable. |
| `components/Pressable` | A card, row or chip that is itself the button. |
| `components/ActionMenu` | Dropdown of actions and one level of groups behind a labelled button. |
| `components/CardButtons`, `components/InfoButton` | HelpButton and OpenButton icon keys for cards and sections; InfoButton is the `?` key used by MetricTile. |
| `components/ChipFilterBar` | Multi-select chips with swatch and up to three counters; keeps at least minSelected. |
| `components/SegmentedButtons` | Single choice rendered as a radio group with arrow keys and optional provider identity. |
| `components/SelectBox` | SelectBox (empty, staged, done) and SelectMark, its non-interactive form. |
| `components/ChoiceTile` | ChoiceTile, ChoiceTiles, ChoiceTileSections, ChoiceTileGroup and ChoiceTileArtwork. |
| `components/PickList` | PickList, PickRow, PickRowSpacer, PickRowClip and InkText. |
| `components/SelectionList` | The items an action will go to, with mark, accent, detail, note and optional remove. |
| `components/OverviewModal` | OverviewModal (grouped cards or free body, drill-down with arrow stepping, footer), OverviewCard and FactWell. |
| `components/useEscapeLayer` | Hook: Escape steps back one layer before an enclosing dialog closes. |
| `components/CodeSurface`, `components/TerminalStream`, `components/useTerminalStream` | CodeSurface and Terminal surfaces; TerminalStream renders append-only entries with Jump to new and Copy new, with reader state in useTerminalStream. |
| `components/Thumbnails` | Row of images that open at full size, or carry remove keys when onRemove is set. |
| `components/attachmentControls` | AttachmentControlsContext, through which AttachmentField hands its controls to MessageEditor. |
| `components/IdentityLabel`, `components/ProjectMark`, `components/ProviderName`, `components/BrandMark` | Identity pieces: a static identity strip; projectColor and ProjectSwatch; provider name with colour and mark; the Divergent Cortex mark. |
| `components/*.css` without a component of the same name | DataBoard, Fleet, Lanes, Launcher, MetricList, Popouts, Respond, Row and TaskBoard stylesheets hold shared class families; a consumer or sibling component imports the one it uses. |
| `loading/Loader` | spinner, skeleton, inline, page and button variants; label. The sole spinner/skeleton implementation, with reduced-motion support. |

The shell slots are also optional properties of SiteConfig and are passed through Runtime. Keep global context there, not page-local actions. A site's pages consume Lucide through the shared icon exports rather than requiring another package installation.

### Design and verification

Tailwind v4 is integrated into the existing Vite build; tokens.css remains the single value owner. The shadcn-style primitives use Radix behavior and Cortex styling. No second design system is installed. `npm run lint` enforces token class vocabulary, no arbitrary Tailwind values, Core import boundaries and no console logging.

DESIGN.md wins where Flight Deck differs: square resting panels instead of rounded gradient cards; Control Edge for interactive boundaries; Bloom active navigation; canonical sodium hover; no seat-specific palette. Health bands, when needed by a consuming application, arrive through its SQL/API contract.

Browser logging uses canonical `@modules/tslogger/browser`. In current site source, `web/site.config.ts` calls `initBrowserLog({ endpoint: '/api/client-log' })`, and `web/api/endpoints/client_log.py` implements the receiving route. See the [API index](../../web/api/index.md) for validation and level gating. Source presence does not establish that the running frontend or API loaded these versions. No private browser logger or transport is substituted here.

Run the lint, typecheck and explicit-site build commands above. Verify Overview at 375, 768, 1024 and 1440 pixels. Fixture/browser verification does not establish a live domain integration.

### Daily Breakdown verification and activation

Built under #3171 R2 (revision 4396), with Huginn verdict 2324 and Muninn verdict 2325 PASS. The four-level chain is proven in a disposable consumer against the declared fixture contract. The production page does not mount DailyBreakdownSection and live endpoint discovery does not include the chart adapter. Upstream routes and production activation require a later accepted task; no live usage-data claim follows from this harness.

Run `sites/web/tests/run_chart_e2e.sh` with four absolute arguments: website, Foundation, canonical modules root and a fresh evidence directory. Its default chart mode builds/tests Foundation without a website, runs the six chart units, packages the adapter only in the disposable consumer, exercises all drill levels and checks a separate real-source unavailable probe. Optional fifth argument `areas` or `frontend` runs the unchanged area or generated-site regression suite. Each run owns fresh free-port listeners and cleans up only its processes.

The declared real-source unavailable probe returns HTTP 404 in that disposable consumer; its exact URL is recorded on task #3171. Fixture state checks intentionally return 404 or 500 at the configured source route; other console/JavaScript errors fail the gate. W5/4983 records 45 site tests, six chart units, five lifecycle fault cases and the browser pass with opened screenshots. The Raven passes retain an independent execution limitation; their source review is not a fresh runtime certification.

### Area trend and ranked cost verification

Built under #3184 R0 (revision 4404), with both Raven PASS verdicts. The area-trend and ranked-bar harnesses share the existing stacked-bar harness's session, level renderer and global dialog. Consumers supply literal rows, columns, filters, levels and optional per-level units. Upstream SQL owns aggregate grain and ranked order; the cost base explicitly changes from USD to tokens in configured details. No production domain route or persistent activation follows from these harnesses.

The same chart runner now includes both disposable consumers. W1/5031 records seven chart units, Foundation typecheck/lint/build without a website, a browser integration pass in 28.49s and a separate 45-test site regression in 20.90s. Its parity ledger is in the task's extraction contract under `docs/references/chart_harnesses/`. It records both complete drill chains, tooltips, legend, exact request/console checks, desktop/mobile captures and feedback states. Stale feedback was source-inspected, not separately induced. The Raven passes retain their independent execution limitation; these results are the builder's recorded evidence, not a fresh documentation-seat runtime run.

### Monitor activity verification and activation

Built under #3185 R0 (revision 4405), with Huginn V2343 and Muninn V2344 PASS. Agent Dispatch uses cached selected-row detail with separate percent/ms units and coverage fields; Block Composition selects tool, hook or source/provider/model branches; Hook Activity supplies four independently actionable metrics; Tool Outcomes preserves raw status and supplied percentage values. Shared appearance is independently accepted under #3186 R0. The activity extraction contract in the Visage Foundation docs retains the donor trace, KEEP/FIX/LEAVE ledger, exact scope prerequisites and exercised parity.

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

Built under #3191 R1 (revision 4604), with Huginn V2515 and Muninn V2516 PASS. The [shared chart contract](src/core/charts/shared/index.md) documents optional semantic sizing and independent root/drill choices; [DESIGN.md](../../docs/DESIGN.md#components) owns the seven family tokens and responsive bounds. AppShell retains its existing horizontal page-link strip and ordering. It scrolls the active link into view when the path, page registrations or navigation size changes, and reveals keyboard-focused links with tokenized inline clearance. Its ResizeObserver disconnects on cleanup. WorkspaceSection headings inherit canonical typography, the luminous rule and contrast-mode suppression even outside Workspace.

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

The site-owned development route `/examples/charts` is not registered in this site; Visage keeps it. This repository also has no `web/tests/e2e/test_cinematic_e2e.py`, so `run_chart_e2e.sh` cannot run its `cinematic` mode here. The cinematic results in this section are records of Visage runs.

The chart runner above accepts fifth argument `cinematic` and optional sixth argument pointing to the original #61165 reference image. A fresh evidence directory receives four-width resting captures (375/768/1024/1440), desktop/mobile hover, selected, drilldown, dismissal, unavailable and reduced-contrast captures and audit.json. The reference image is required for the side-by-side comparison. Each run uses its own free-port processes. Cinematic mode serves the disposable example and runs Lighthouse; run default chart mode separately for Foundation's standalone checks without a website.

Builder W5/5053 records cinematic 1/1, chart integration 1/1 (including API 6/6, chart units 8/8 and lifecycle faults 6/6), backend 20/20, site 45/45, area integration 1/1 and generated-site frontend 1/1. Evidence roots are `/tmp/visage-3183-rework-labels`, `/tmp/visage-3183-rework-complete`, `/tmp/visage-3183-rework-areas` and `/tmp/visage-3183-rework-frontend`; W5 names the separately opened Daily desktop/mobile states. The cinematic audit reports zero axe violations at all four widths, CLS 0 and no browser errors. Its conservative double-atmosphere composite gives dense labels 5.4156:1, primary text 8.5606:1 and control edges 3.5124:1. These are local fixture measurements, not deployed performance or fleet accessibility certification.

The remediated runner reports final success only after socket closure, successful target-close status and event persistence. The sixth lifecycle case injects failures in each of those operations and requires contextual error records, a failing exit and no final success. Both Raven passes confirm source remediation while retaining an independent execution limitation. Source and freshly served fixture behavior are proven in the builder record; no existing fleet listener was rebuilt or restarted, and Daily production activation remains withheld. Persistent runtime uptake is unproven.
