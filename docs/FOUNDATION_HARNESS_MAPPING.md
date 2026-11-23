# Foundation harness mapping

Status: specification for Gate A, task #3667 R1 (mode: synchronize and specify, read only). Nothing here is built. It designs nothing new: every piece named exists in Visage Foundation at `~/projects/visage/sites/foundation/frontend/src/core/`, or is listed in section 6 as a gap with its proposed Foundation home. Evidence labels: SOURCE (read in a file, path and line), SEARCH (located by content search), UNKNOWN (not read; the smallest read that resolves it is named).

Read before this document: [DESIGN.md](DESIGN.md) (A14, A15, A16, one Foundation recessed well), [ARCHITECTURE.md](ARCHITECTURE.md), Visage `docs/ARCHITECTURE.md` Part I (lines 96 to 130 read), `charts/shared/index.md` and each pattern `index.md` in Visage.

## 1. Correction of the first reading

The first reading of this task said Foundation had no chart harnesses. That was wrong. Visage Foundation has `core/charts/shared/` and pattern folders `stacked-bar-drill`, `area-trend-drill`, `ranked-bar-drill`, `ring-gauge-drill`, `rose-drill`, `row-detail-drill`, `metric-drill`, `calendar-heatmap`, `cartesian`, `sankey`, `streamgraph` (SOURCE: directory listing 2026-11-22). The reduced `foundation/` in this repository has none of them. The Palimpsest page then rebuilt cards, modals and charts locally.

## 2. How this repository receives Foundation

Findings (SOURCE unless marked):

| Fact | Evidence |
|---|---|
| `foundation/` here is a plain directory, not a symlink. Only `frontend/src/` exists; no `package.json`, `createViteConfig.ts`, `tsconfig`, `eslint.config.js`, `index.md` or tests | `foundation/` listing and `ls -A` of `foundation/frontend` |
| Repository docs call it a snapshot | `docs/ARCHITECTURE.md` line 16: "The repository includes a Foundation snapshot under `foundation/frontend/src/core/`" |
| No sync script, link or manifest names Visage as its upstream | name search for `*sync*`, `*foundation*` to depth 3; only `foundation/` itself and `_modules` and the two doc symlinks are links or matches |
| Pages reach Foundation by deep relative import, not an alias | `web/pages/palimpsest/src/controls/DeckSection.tsx` line 3 (`../../../../../foundation/frontend/src/core/components/RecessedWell`); `web/pages/synapse/src/SynapseWorkspace.tsx` lines 2 to 5; the only `@/core` alias is `web/pages/portal/vite.config.ts` line 33 |
| Palimpsest's build has no Foundation dependencies: `package.json` lists only `react`, `react-dom`, `lucide-react`, `vite`, `typescript`. Visage Foundation needs `radix-ui`, `@tanstack/react-query`, `echarts`, `lucide-react`, `tailwindcss` | `web/pages/palimpsest/package.json` line 6; `visage/sites/foundation/frontend/package.json` lines 14 to 22 |
| Palimpsest draws charts from a `window.echarts` global, not a module import | `web/pages/palimpsest/src/controls/ChartCanvas.tsx` lines 18 to 26 and 63 to 68 |
| Visage states the supported route: consumers select Foundation through `foundation.dir` in the site config and the Foundation TypeScript Vite factory; "Foundation remains read-only to consumers. Shared changes are made in Visage"; "Pages go in `web/pages/`"; Synapse is built here first, then "the same page code is copied to Visage" | Visage `docs/ARCHITECTURE.md` lines 96 to 112; this repo `docs/ARCHITECTURE.md` line 11 |

Conclusion: `foundation/` here is a hand-maintained copy (a subset) of Visage's, with no recorded refresh mechanism, and it has drifted in both directions: 22 shared files differ and eight items exist only here (section 3). Visage's supported consumption path (`foundation.dir` plus `createViteConfig.ts`) is not wired in this repository.

The documents do not settle one thing, so it is one question for the operator:

> Should `foundation/` here be refreshed from Visage by copy (and the pieces that exist only here, `RecessedWell.tsx` and `components/icons/`, be upstreamed to Visage by its owner), or should `foundation/` be replaced by a link to `~/projects/visage/sites/foundation/frontend` with the Visage Vite factory?

Evidence for the question: Visage says shared changes are made in Visage and consumers are read only; this repository's DESIGN.md names `foundation/frontend/src/core/components/RecessedWell.tsx` and `DataSurfaces.css` here as the one well owner, and the scenographer is editing `foundation/` under #3666. A link would make #3666's edits Visage edits. A copy keeps this repository self-contained for GitHub Pages (the Pages artifact is a compiled static bundle, ARCHITECTURE.md line 16). The build order in section 8 is written to work under either answer; step B1 is the only step whose method depends on it.

## 3. Difference list: Visage core against this repository's core

Compared with `diff -rq` over `src/core` (icons and caches listed separately). Direction of newer content per differing file is UNKNOWN; the next read is `diff -u` per file, and #3666 has uncommitted edits in this repository's copy.

Present in Visage, missing here:

| Area | Files |
|---|---|
| `charts/` (all) | `shared/` (ChartCanvas, ChartPanel, ChartDrill, ChartDrillModal, DrillModal, ChartMetrics, ChartObservations, useDrill, chartTheme, chartOptions, chartPresentation, chartLabels, chartTypes, tooltip, builders/areaLine, bars, ringGauge, rose, stackedArea, stackedBars), `stacked-bar-drill/`, `area-trend-drill/`, `ranked-bar-drill/`, `ring-gauge-drill/`, `rose-drill/`, `row-detail-drill/`, `metric-drill/`, `calendar-heatmap/`, `cartesian/`, `sankey/`, `streamgraph/` |
| `components/` TSX that exist here only as CSS | ActivityStrip, AttentionStrip, BatchActionBar, BrandMark, ChipFilterBar, ChoiceTile, Composer, DataSurfaces (Pill, MetricPill, Table, Feed, TableSkeleton), ErrorNotice, FormControls (Input, Textarea, Select, Toggle, Checkbox, RadioGroup, Combobox, InputGroup, ActionToolbar), MessageRow, Meter, SelectBox, StatusCard, StatusCardGrid, StatusGlyph, Surface (Card, Well), TextAction, Thumbnails |
| `components/` with no counterpart | CodeSurface, ContentState, Dialog, HelpDisclosure, InfoButton, MetricTile (+ css), OverviewModal, TerminalStream, Tooltip, icons.ts, useTerminalStream |
| other | `hooks/`, `runtime/` (Runtime.tsx, format.ts, navigation.ts, siteConfig.ts, siteModule.d.ts, useApiRows.ts), `layout/Backdrop.tsx`, `layout/Workspace.tsx`, `src/App.tsx`, `src/main.tsx` |
| frontend root | `createViteConfig.ts`, `siteTypecheck.ts`, `package.json`, `package-lock.json`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `index.md`, `tests/` |

Present here, missing in Visage (candidates to upstream, owner Visage):

`components/RecessedWell.tsx`, `components/icons/` (VisageIcons.tsx, visage-icons.css, providers, status, utility), `components/OverviewDialog.tsx`, `components/useModalLayer.ts`, `components/DataBoard.css`, `components/MetricList.css`, `components/TaskBoard.css`, `layout/SiteShell.tsx`.

Present in both and different (22): `components/Button.css`, `Button.tsx`, `ChipFilterBar.css`, `ChoiceTile.css`, `DataSurfaces.css`, `Dialog.css`, `FormControls.css`, `MessageRow.css`, `Meter.css`, `OverviewModal.css`, `SelectBox.css`, `SourceDialog.css`, `SourceDialog.tsx`, `StatusCard.css`, `StatusCardGrid.css`, `StatusGlyph.css`, `foundation.css`, `layout/AppShell.css`, `layout/AppShell.tsx`, `layout/app-shell.js`, `theme/base.css`, `theme/tokens.css`.

Duplicate of a Foundation file: `web/pages/myelindrite/src/dialogs/useModalLayer.ts` is a 37 line copy of `foundation/frontend/src/core/components/useModalLayer.ts` (both read in full, identical text). Visage has no `useModalLayer.ts`; its `Dialog.tsx` is Radix based and owns focus, Escape and return.

## 4. The existing harnesses and their public props (Visage, SOURCE)

Common contract (`charts/shared/chartTypes.ts`, `ChartDrill.tsx`, `useDrill.ts`, `ChartPanel.tsx`, `DrillModal.tsx`): a drill harness takes `title`, `units`, `source` (a URL fetched through `useApiResponse`, TanStack Query, abortable), `columns` ({`category`, `value`, optional `series`, `valueText`} as literal row keys), `selectionKeys`, `levels` (each: `id`, `title`, `source`, `plot` in bars or areaLine or others, `columns`, `selectionKeys`, `filterKeys`, optional `units`, `help`, `filters`, `sizing`), optional `filters`, `help`, `series`, `actions`, `branches`, `detail`, `summary`. Rows arrive as `{rows, returned, complete, available?, offset?}`. Only `filterKeys` reach a level request; a missing key renders unavailable without a widened request. One Dialog advances through levels with Back; Close, Escape and backdrop return focus to the originating mark (`DrillModal.tsx` uses `Dialog` with `returnFocus`). `ChartPanel` owns loading, empty, error, unavailable, stale and partial states.

| Pattern (public import under `@/core/charts/`) | Shape | Key props beyond the common contract |
|---|---|---|
| `stacked-bar-drill` (`StackedBarDrillChart`) | horizontal stacked bars by series | `series` required |
| `area-trend-drill` (`AreaTrendDrillChart`) | stacked area over time, series column required | `columns.series` |
| `ranked-bar-drill` (`RankedBarDrillChart`) | ranked horizontal bars | supplied order, no client ranking |
| `rose-drill` (`RoseDrillChart`) | area rose over category counts | `branches`, `summary` |
| `ring-gauge-drill` (`RingGaugeDrillChart`) | ring gauges of served percentages | `gaugeSlots` |
| `row-detail-drill` (`RowDetailDrillChart`) | ranked bars, click opens one row's fields | `detail` {title, fields[{column,label,units}]} |
| `metric-drill` (`MetricDrillChart`) | one aggregate row as metric buttons | `metrics[{column,label,units,levels}]` |
| `calendar-heatmap` (`CalendarHeatmap`) | calendar of supplied `[local_date, value]` tuples, static rows | `rows`, `range`, `maximum`, `label`, optional `drill` |
| `sankey` (`Sankey`) | static nodes and links | `rows: {name,value}[]`, `links: {source,target,value}[]` |
| `cartesian` (`CartesianChart`) | static areaLine or bars | `rows`, `columns`, `units`, `plot` |
| `streamgraph` | mirrored stream | not read; UNKNOWN (file `streamgraph/Streamgraph.tsx`) |

Components: `Card` and `Well` (`Surface.tsx`: title, actions, toolbar, body, footer, accent), `MetricTile` (label Pill, value, tone, note, `onInfo` `?`, `onOpen`, `openHelp`, `exampleReason`, children slot), `StatusCard` and `StatusCardGrid` (`status_card_*` props), `Dialog` (Radix, `title`, `titleAccessory`, `description`, `returnFocus`), `OverviewModal` and `OverviewCard` and `FactWell`, `SourceDialog` (the A15 help dialog), `HelpDisclosure`, `InfoButton`, `ContentState`, `Button`, `Input`, `Textarea`, `Select`, `Toggle`, `Checkbox`, `RadioGroup`, `Combobox`, `InputGroup`, `ActionToolbar` (`FormControls.tsx`), `Table`, `Pill`, `MetricPill`, `Feed`, `TableSkeleton` (`DataSurfaces.tsx`), `SelectBox`, `TerminalStream`, `Tooltip`, `Workspace` and `WorkspaceSection`.

## 5. Palimpsest charts and cards mapped to the harnesses

Route names below are the served views from palimpsest-v7 #3614 where that task names them; `UNKNOWN route` means the page's capture holds no served route for the level today (`usageDrills.ts` lines 15 to 28 return "not reported" stubs). #3614 is in rework: its muninn verdict (review_notes) records the series views and day-model capture as not delivered, so the replacements below are dependencies, not available routes.

### 5.1 Usage deck (nine cards, `UsageBoard.tsx`) and hero

| Card (spec id) | Page build now (file:line) | Existing harness | Props it needs | Levels: route and SQL columns |
|---|---|---|---|---|
| Hero "Token usage" (`heroSpec`, UsageBoard 125 to 150, drawn 820) | stacked area from `usage-daily-by-lane` capture arrays; `srcOff` filter in the page | `AreaTrendDrillChart` | `columns {category:'local_date', series:<lane column>, value:'tracked_tokens'}`, `selectionKeys ['local_date']` | level 1 day to models: `api.usage` day-model view (local_date, source, provider, exact_model, tracked_tokens, per-day total and model count as operands; #3614 R2) as `bars`; level 2 model daily `UNKNOWN route`, `areaLine` {local_date, tracked_tokens} filterKeys exact_model. Lane column name UNKNOWN: read `usage-series.json` header or the #3614 view |
| Daily breakdown (`daily`, hstack) | `hstack` from the same lane arrays; click opens the ledger table (`built.daily.next`, UsageBoard ~330) | `StackedBarDrillChart` | `columns {category:'local_date', series:<lane>, value:'tracked_tokens'}`, `series` labels | level: ledger of served daily rows (local_date, source, provider, exact_model, project, tracked_tokens, events, cost_usd) then one row's fields. No table level exists: NO PATTERN for the ledger level, see 6 |
| Cost by provider (`cost`, area) | `costSeriesFromRows` pivots rows (usageChartGrouping 22 to 34) | `ChartDrill` with `plot="areaLine"` (no pattern folder; builder `areaLine` exists) | long rows with `series` column `provider`, value `cost_usd`, nulls kept as gaps | detail via `ChartDrillProps.detail` (fields local_date, provider, cost_usd, tracked_tokens, unpriced_tracked_tokens; `selectionKeys ['local_date','provider']`); served by `api.usage_cost_by_provider_series` (#3614) |
| Top models by cost (`models`, hbars) | `hbars` with client `slice(0, limit)` (chartOptions 155, 162) | `RankedBarDrillChart` | `columns {category:'exact_model', value:'cost_usd'}`, `selectionKeys ['exact_model']`, `units 'USD'` | level `areaLine` {local_date, tracked_tokens} filterKeys exact_model, `units 'tokens'` declared on the level; route UNKNOWN (stub `modelDaily`) |
| Token flow (`flow`, sankey) | `flowGraphFromRows` builds nodes and links (usageChartGrouping 43 to 54) | `Sankey` (static) | `rows: {name, value}[]`, `links: {source, target, value}[]` | none today; needs served nodes with `value` and links (SQL) |
| Usage calendar (`calendar`) | `calPts` from rows, fixed `max: 4`, drawn from `intensity_band` (UsageBoard ~195, chartOptions calendar branch) | `CalendarHeatmap` (static) | `rows [local_date, tracked_tokens][]`, `range [from,to]`, `maximum` served | none. Difference: Foundation maps token value to a visualMap `min 0, max maximum`; the page maps the served `intensity_band` 0 to 4. Operator question 2 in section 9 |
| Block composition (`blocks`, rose) | items `r.blocks ?? 0` (UsageBoard ~215) turns a missing count into 0 | `RoseDrillChart` | `columns {category:'block_type', value:'blocks'}`, `summary` total from `total_blocks` | none today (page has no level); the `?? 0` is replaced by the harness's missing-versus-zero rule |
| Agent activity windows (`activityWindows`, table) | `kind:'table'` spec, 7 columns, rows to fields detail (UsageBoard ~230 to 290) | NO PATTERN: ledger table with per-row fields | columns agent_label, window_minutes, tool_calls, usage_events, tokens_per_minute, last_activity_local; detail fields listed at ~265 to 280 | `api.agent_activity_windows`; closest pieces `Table` plus `ChartMetrics` |
| Agent dispatch (`agents`, fields, not reported) | fields spec with `NOT_REPORTED` | `MetricDrillChart` once served (one aggregate row) | metrics agent dispatch columns UNKNOWN | blocked on palimpsest-v7 #3664 per DESIGN.md; until then `ContentState status="unavailable"` |
| Projects (`projects`, hbars) | `hbars` from `projectRows`, stub `projectDaily` | `RankedBarDrillChart` | `columns {category:'project', value:'tracked_tokens'}`, `selectionKeys ['project']` | level `areaLine` {local_date, tracked_tokens} filterKeys project, route UNKNOWN; `api.usage_projects` with `p_top` serves top N plus the remainder row (#3614 R3) |
| Four head tiles (`heads`, UsageBoard 696 to 760) | hand-assembled `div` with inline style, two `button`s | `MetricTile` | label, value, tone, note, `onInfo`, `onOpen`, `openHelp`, `exampleReason` | n/a |

### 5.2 Other boards

| Board and element | Page build now (file:line) | Existing harness | Note |
|---|---|---|---|
| Quotas: used percent area (`QuotasBoard.tsx` 150 to 175) | `area`, two series from `dailyChrono` | `ChartDrill plot="areaLine"` with long rows | `dailyChrono` definition not read: UNKNOWN whether it reorders or reverses client side; next read QuotasBoard lines 100 to 150 |
| Quotas: week compare (180 to 210) | two series, `gain` and `prior gain`, from two columns of one row | NO PATTERN as written: Foundation series is a column value, so the two columns must arrive as long rows | served long form is a backend request |
| Quotas: "dual-axis timeline" (213 to 230) | actually `hbars` of `implied_week_capacity_tokens` with `Number(...)` at line 222 | `RankedBarDrillChart` | `Number()` is a client conversion: SQL should serve a numeric |
| Quotas: interval table (233 to 290) | `kind:'table'` with row detail | NO PATTERN, ledger table | as activity windows |
| Quotas: ranked bars (292 to 305) | `hbars` over `barItems` or `cliBehaviors` | `RankedBarDrillChart` | `cats` mixes two sources client side: UNKNOWN meaning, next read 285 to 306 |
| Pipeline: four ledger tables and audit fields (`PipelineBoard.tsx` 69 to 200, 335, 620) | `table` and `fields` specs | NO PATTERN ledger table; `fields` maps to `ChartMetrics` | |
| System: fields drill (`SystemBoard.tsx` 103, 488) | `fields` specs, `harness:'+ log-stream'` | `ChartMetrics` for fields; `TerminalStream` for the log | |
| Archive: no chart; session list, search, selected session (`ArchiveBoard.tsx` 134 to 462) | hand-assembled | `Card`, `Input` or `InputGroup`, `Button`, `Dialog` or `Feed` | see section 7 |
| Kinds with no builder | `CHART_KINDS` lists `gauges`, `weeks`, `dual`, `river` (chartOptions 54 to 65), `buildChartOption` returns `{}` for them | `ring-gauge-drill`, `streamgraph` exist | no page spec uses them today (SEARCH over boards: none); dead entries to delete with `chartOptions.ts` |

### 5.3 Client groupings, pivots and selections on the page, with what removes each

| Where | What it does | Removed by |
|---|---|---|
| `usageChartGrouping.ts` 22 and 25 | `new Set` plus `.sort()` of dates and providers, pivots rows to aligned series | `api.usage_cost_by_provider_series` (#3614) |
| `usageChartGrouping.ts` 44 and 45 | `new Set` of sources and models, builds sankey nodes and links | a served nodes and links view (not in #3614 as read; request) |
| `UsageBoard.tsx` heroSpec, `usage-series.json` | arrays per lane, `srcOff` filter, `PAL` color assignment | `api.usage_daily_by_lane_series` (#3614); the legend toggle becomes the harness legend |
| `UsageBoard.tsx` `cost.next` | `costRows.find(...)` row lookup by date and provider | harness `detail` with `selectionKeys ['local_date','provider']` |
| `UsageBoard.tsx` `calPts`, `calRange` | reshapes rows to tuples, takes first and last date as range | served `range` and a served maximum |
| `UsageBoard.tsx` projectOptions | `map`, `filter`, prepends "all projects" | a served project list |
| `chartOptions.ts` 155, 162 | `slice(0, limit)` top 4 in the mini chart | SQL top N (`p_top`) |
| `chartOptions.ts` 66 to 72 `fade()` | hex arithmetic for color alpha | harness theme tokens |
| tiles `activityRows.slice(0, 4)` (UsageBoard 508), Pipeline 215 to 287, Quotas 308 | first four rows as number wells | served top rows |
| `ArchiveBoard.tsx` 52 `filter`, 296 `slice(0, 50)` | client filter and page of sessions | served filters and `limit` or `offset` |
| `SystemBoard.tsx` 89 and 95 | client filter of open and resolved alerts | served `state` filter |
| `UsageBoard.tsx` range radios `[7,14,30,90]` | fixed list, only the captured one enabled | served range list |

## 6. Card, modal, table, button, input and well: page-local assemblies and the Foundation piece for each

Read scope: every line of `DeckSection.tsx`, `DetailModal.tsx`, `popouts/SourceDialog.tsx`, `ChartCanvas.tsx`, `chartOptions.ts`, `usageDrills.ts`, `usageChartGrouping.ts`, `UsageBoard.tsx`; content searches (line level) over all of `palimpsest/src`, partial over `synapse/src` (first 100 of 455 hits plus a targeted pass), and a targeted pass over `myelindrite/src`. Board files other than UsageBoard were located by search only, not read whole: ranges below come from search hits, so what each block contains is SEARCH level.

### 6.1 Card

| Page file and lines | What is hand-assembled | Foundation piece |
|---|---|---|
| `palimpsest/src/controls/DeckSection.tsx` 46 to 55 | section frame and `h2` deck title with inline style | `WorkspaceSection` (`layout/Workspace.tsx`) with `title` |
| 97 to 125 | the card `div` (inline panel surface, depth, padding) and the `h3` title with inline mono, uppercase, color | `MetricTile` / `Card`; title style is the `cortex-card__title` treatment, `MetricTile` uses a `Pill` label instead: a title-treatment difference to settle, section 7 |
| 126 to 155 | `example` well, `?` and `open` buttons as raw `button.cortex-button` markup | `MetricTile` `exampleReason`, `InfoButton`, `Button` |
| 156 to 186 | range, coverage, status wells | `RecessedWell` (repo only) or Visage `MetricPill`; no slot in `MetricTile`: GAP G2 |
| 187 to 211 | value span with inline font and color, note well | `MetricTile` `value` and `note` |
| 217 to 221 | mini chart through the page `ChartCanvas` | `MetricTile` `children` slot holding the harness |
| 222 to 236 | stacked number wells | `RecessedWell stacked` |
| 237 to 239 | harness caption span (`showHarness`) | none: a development label, not a control (delete with the card) |
| `UsageBoard.tsx` 696 to 760 | four head tiles as `div` with inline style and raw buttons | `MetricTile` |
| `UsageBoard.tsx` 765 to 822 | hero section: `section`, `h2`, three raw buttons, `ChartCanvas` | `AreaTrendDrillChart` inside `WorkspaceSection` |
| `QuotasBoard.tsx` 449 to 540, 546 to 602, `PipelineBoard.tsx` 429 to 473, 487 to 540, 582 to 650, `SystemBoard.tsx` 170 to 420, 435 to 520, `ArchiveBoard.tsx` 137 to 181, 357 to 462 | inline-styled `div` and `span` cards and rows (SEARCH) | `Card`, `StatusCard` and `StatusCardGrid` for label, value, state, detail tiles, `Row.css` rows, `Meter` for the bars (`QuotasBoard` 532 to 533, `PipelineBoard` 520 hand-draw a meter with `span` width) |
| `PageHeader.tsx` 8 to 10, `PalimpsestWorkspace.tsx` 129 to 170 | page header and bar with inline style | page title and description are exempt text (DESIGN.md A14); `Workspace` for the bar |
| `myelindrite/src/panels/LaunchCard.tsx` 52 to 55 | `section.cortex-card` and `cortex-card__head` written as markup | `Card` (`Surface.tsx`) with `title` and `actions`; same pattern in other myelindrite panels (UNKNOWN: panels not read) |
| `synapse/src/popouts/AdvisorView.tsx` 39, 47, `RoadmapView.tsx` 30, 46, 52, 65 | `div.cortex-card__head` plus `h2.cortex-card__title` as markup | `Card` with `title` |

### 6.2 Modal

| Page file and lines | What is hand-assembled | Foundation piece |
|---|---|---|
| `palimpsest/src/popouts/DetailModal.tsx` 80 to 249 | its own fixed overlay (86), `role="dialog"` (98), inline gradient and hex shadow (102 to 112), `window` keydown for Escape and Back (28 to 40), no focus trap, no focus return, breadcrumb-less Back button (117), footer actions and a consequential confirm (227 to 249) | `Dialog` (Radix: containment, Escape, focus return) and `DrillModal` (Back, `frames` description); help text via `HelpDisclosure`; the armed confirm is a `Button variant="consequential"` |
| same, 159 to 163 | chart body | the harness level (`ChartDrillModal`) |
| same, 164 to 200 | `role="table"` built from `div` and grid | `Table` (`DataSurfaces.tsx`) |
| same, 202 to 222 | fields as inline-styled boxes | `ChartMetrics` or `FactWell` |
| `palimpsest/src/popouts/SourceDialog.tsx` 36 to 74, 111 to 129 | `MissingEntryDialog` is a hand-built `cortex-dialog` (49 to 70) with its own Escape listener (37 to 44); the main path already calls the shared `SourceDialog` | `SourceDialog` for both; the missing-entry state through `ContentState status="unavailable"` inside `Dialog`. Keep the served-row picker `servedRow` (76 to 96): it selects, never computes |
| `foundation/.../SourceDialog.tsx` vs Visage `SourceDialog.tsx` | differ (section 3) | reconcile in step B1 |
| `myelindrite/src/dialogs/useModalLayer.ts` (whole file) | copy of Foundation's `useModalLayer` | delete; use `Dialog` |
| `myelindrite/src/dialogs/ChoiceDialog.tsx` 45 to 66, `RunDialog.tsx` 22 to 40 | `div.cortex-dialog` markup with `role="dialog"` and `useModalLayer` | `Dialog`; the choice tiles stay `ChoiceTile` (Visage has `ChoiceTile.tsx`; here a raw `button.cortex-choice-tile`, ChoiceDialog 51 to 61 and LaunchCard 70 to 80). `RunDialog` that cannot be dismissed while running needs a `Dialog` that ignores close: UNKNOWN whether Visage `Dialog` supports it (its props have only `onClose`), see G5 |
| `myelindrite/src/dialogs/HelpDialog.tsx` | already `SourceDialog` | KEEP |
| `synapse/src/tasks/TaskActionDialog.tsx` 60 to 90, `tasks/useEscapeLayer.ts` | `div.cortex-dialog-overlay` plus `div.cortex-dialog` with its own focus trap (focusable list line 11, keydown 49 to 57) and focus return (46 to 49) | `Dialog` |
| `synapse/src/SynapseWorkspace.tsx` 94 to 103 | `OverviewDialog` (repo only, non-Radix) | Visage `OverviewModal` (Radix, groups, drill, step arrows) |

### 6.3 Table

| Page file and lines | Piece |
|---|---|
| `palimpsest/src/popouts/DetailModal.tsx` 164 to 200 | `div` grid pretending to be a table: no `table` semantics | `Table` (Visage `DataSurfaces.tsx`, wraps a captioned scroll region) |
| `synapse/src/popouts/RoadmapView.tsx` 33 | raw `<table className="cortex-table">` | `Table` with `caption` |
| `myelindrite/src/panels/SessionHistory.tsx` 18 | raw `<table className="cortex-table">` | `Table` with `caption` |
| `foundation SourceDialog.tsx` | `table.cortex-table` inside Foundation | already Foundation; note it does not use `Table` either |
| Pipeline, Quotas, Usage ledgers | `kind:'table'` specs rendered by DetailModal | no ledger drill level exists: G3 |

### 6.4 Button

Visage `Button.tsx` exists in both trees (the files differ). Raw `button` with `className="cortex-button" data-slot="button"` markup instead of the component, by line: `DeckSection.tsx` 70, 132, 143; `DetailModal.tsx` 117, 126, 187, 245; `popouts/SourceDialog.tsx` 66; `UsageBoard.tsx` 620, 682, 722, 733, 798, 809; `QuotasBoard.tsx` 430 to 437, 495, 506, 567, 602; `ArchiveBoard.tsx` 141, 229, 245, 259, 278, 379 to 385, 400, 429; `PipelineBoard.tsx` 398, 408, 447, 473, 540, 570, 601, 612; `SystemBoard.tsx` 151, 174, 188, 280 to 305, 389 to 414, 440, 480, 507, 518; `PalimpsestWorkspace.tsx` 167; `PalimpsestShell.tsx` 59 (SEARCH, `<button`). The `?` buttons map to `InfoButton`. Synapse and MyelinDrite already import `Button` in most files (`ThreadHandoffBar.tsx` 46 to 56, `FleetToolbar.tsx` 34 to 37, `RequestsView.tsx` 35 to 43, `LaunchCard.tsx` 53 to 54); raw `button` remains for tiles and toggles: `SynapseWorkspace.tsx` 81, `TaskListRow.tsx` 31 (`cortex-select-box` raw: `SelectBox`), `FleetBoard.tsx` 72, 97, 113, 114, `TaskLedger.tsx` 17 and 41, `ThreadMessages.tsx` 66, `ThreadsPanel.tsx` 31 (`ChipFilterBar` has a TSX in Visage), `AdvisorView.tsx` 50 and `LaunchCard.tsx` 111 (`role="switch"` raw: `Toggle`), `LaunchCard.tsx` 66 and ChoiceDialog 51 (`ChoiceTile`).

### 6.5 Text input, select, textarea, radio

Visage `FormControls.tsx`: `Input`, `Textarea`, `Select`, `Toggle`, `Checkbox`, `RadioGroup`, `Combobox`, `InputGroup`. This repository's core has `FormControls.css` only. Raw elements by line: `ArchiveBoard.tsx` 211 to 228 (`input` with inline style 216: `Input` in `InputGroup`); `UsageBoard.tsx` 657 to 666 (native `select`, inline width: `Select`), 624 to 636 (`role="radiogroup"` written by hand: `RadioGroup segmented`); `synapse/src/threads/ThreadComposer.tsx` 39, 43, 47 (`select`), 52 (`input`), 57 (`textarea` in `span.cortex-composer`): `Select`, `Input`, `Textarea`; `tasks/TaskSpecification.tsx` 44 to 49 (`input`, `select`); `tasks/TaskActionDialog.tsx` 69 (`select`), 84 (`textarea`); `boards/FleetBoard.tsx` 135 (`input`); `threads/ThreadMessages.tsx` 105 to 106 (`textarea`, `input`); `controls/RadioGroup.tsx` whole file (page-local ARIA radio group: `RadioGroup`); `SynapseWorkspace.tsx` 67 (hand `role="radiogroup"`); `TaskLedger.tsx` 39, `FleetToolbar.tsx` 40; `myelindrite/src/panels/LaunchCard.tsx` 96 (`select`), 111 to 113 (`role="switch"`: `Toggle`).

### 6.6 Well

`RecessedWell.tsx` is in this repository's core only. It is already used by Palimpsest (`DeckSection.tsx` 3, UsageBoard 2). Hand-built well look remaining in page files (inline `linear-gradient(155deg, #06060C, #0E0E16)` plus inset shadow): `DetailModal.tsx` 140 to 153 (help paragraph) and 206 to 213 (fields), `PipelineBoard.tsx` 385 and 645, `QuotasBoard.tsx` 532 to 533, plus every `className="cortex-badge cortex-tone--quiet"` chip written as markup (`PipelineBoard.tsx` 462, `UsageBoard.tsx` 756, `QuotasBoard.tsx` 492). Description chips written as plain `span` with hex color (`PipelineBoard.tsx` 377 to 394, `ArchiveBoard.tsx` 335 to 342, 426 to 428, 457 to 462) fail DESIGN.md A14 and map to `RecessedWell` or `MetricPill`. Visage has `MetricPill` and `Pill` but no tone icon or tooltip variant: that variant is what exists only here (G1).

### 6.7 Page code outside Foundation that is not UI assembly (for the record)

Hex literals in page TS: `chartOptions.ts` lines 55 to 60 (`#140A24` ramp), 224, 234 to 235; `DetailModal.tsx` 53 to 57, 102 to 112, 195 to 217; `UsageBoard.tsx` 120, 580, 599 to 612, 790. A search for hex colors over `synapse/src` and `myelindrite/src` TSX found none beyond those already counted (SEARCH, the one pattern run). CSS files of the three pages were searched for class rules only; `palimpsest.css` holds `.palimpsest-deck-*` (17 to 40), `.palimpsest-provider-card`, `.palimpsest-conv-row`, all page-local card and layout rules that move with the card (SOURCE lines 3 to 40).

## 7. What Foundation lacks for these pages, with the proposed home

Everything else in sections 5 and 6 exists. These are the only gaps found; each is raised at its Foundation owner, not built locally (Visage is edited by its owner, not by this task).

| Id | Gap | Evidence | Proposed Foundation home |
|---|---|---|---|
| G1 | Well with tone, animated status or utility icon, tooltip and optional click exists only in this repository (`RecessedWell.tsx`, `icons/`); Visage has `MetricPill` only | difference list, section 3 | upstream to Visage `core/components/` (owner: scenographer, in #3666) |
| G2 | `MetricTile` has no slots for range, coverage and status wells, and its title is a `Pill`, not the mono card title the Palimpsest deck uses | `MetricTile.tsx` (read in full) against `DeckSection.tsx` 109 to 186 | extend `MetricTile` in Foundation (props `range`, `coverage`, `status`, `title`); DESIGN.md decides the title treatment |
| G3 | no ledger drill level: `DrillLevel.plot` covers charts only, no `table` level for served rows with per-row detail | `chartTypes.ts` `Plot` union; `ChartDrillModal.tsx` | extend `ChartDrillModal` with a `table` level rendered by `Table`, detail by `ChartMetrics` |
| G4 | drill harnesses fetch `source` URLs through `useApiResponse`; the Palimpsest page reads captured JSON files (`apiData`, `captureLoader.ts`, not read) | `ChartPanel.tsx`, `useApiRows.ts`; UsageBoard 79 to 116 | no Foundation change: the page supplies the capture through the Runtime query provider (task #3662 page binding). UNKNOWN until `captureLoader.ts` is read |
| G5 | `Dialog` has no non-dismissable mode, which the MyelinDrite `RunDialog` needs while a launch runs | `Dialog.tsx` props; `RunDialog.tsx` 17 | add `dismissable?: boolean` to Visage `Dialog` |
| G6 | `DrillModal` shows Back and a JSON string of frames, not a breadcrumb of level titles | `DrillModal.tsx` 14 to 21; operator 79801 asks for breadcrumb and back | extend `DrillModal` with a titled trail |
| G7 | chart harness help is `HelpDisclosure` ("About this chart", inline text), not the A15 `?` that opens `SourceDialog`; the card contract requires every card `?` | `HelpDisclosure.tsx`; DESIGN.md A15 | `ChartDrill`: render `InfoButton` that opens `SourceDialog` when `help` is a source entry |
| G8 | calendar: Foundation takes `[local_date, value]` with `maximum`; the page drew a served `intensity_band` | CalendarHeatmap props; UsageBoard calendar spec | decided #79865: keep the page's band ramp; add band support to `CalendarHeatmap` in Foundation |
| G9 | `SiteShell` (here) against Visage `AppShell` and `Workspace` | difference list | UNKNOWN: not read; Synapse imports `SiteShell` (SynapseWorkspace 2) |

## 8. Build order

One piece per task, each one hour or less, in dependency order. B1 depends on the answer to the section 2 question; the rest are independent of it. "Deletes" lists page-local files or blocks that go when the task lands. No task edits Visage; Visage-side steps (U1, G1 to G7) go to the Visage Foundation owner through Synapse, with the file and the proof needed.

| Step | Task | Deletes | Proof |
|---|---|---|---|
| B1 | Decided (advisor, thread 79867): by copy, not link. Refresh `foundation/frontend/src/core` from Visage: components TSX, `runtime/`, `hooks/`, `layout/Workspace.tsx`, `Backdrop.tsx`; add the dependencies (`radix-ui`, `@tanstack/react-query`, `echarts`) to the page builds. First reconcile the 22 differing files with `diff -u`, keeping #3666's edits and upstreaming them | none | `npm run build` in `web/pages/palimpsest`, `synapse`, `myelindrite`; consumer typecheck |
| B2 | Copy `core/charts/` (shared plus eleven patterns) | none | typecheck; each `index.md` present |
| U1 | Visage owner: upstream G1 (`RecessedWell`, icons) and G5 to G7, G3, G2 | none here | Visage tests; Chrome open-state captures |
| B3 | Runtime mount for Palimpsest: query provider plus capture source adapter (G4, with #3662) | `src/data/captureLoader.ts` request wiring only if superseded (UNKNOWN) | page loads, console clean, wire keys unchanged |
| B4 | Card: Palimpsest deck on `MetricTile` and `WorkspaceSection` (needs G2) | `controls/DeckSection.tsx`, `.palimpsest-deck-*` rules in `styles/palimpsest.css` lines 17 to 40 | Chrome capture of the nine cards at 5, 4, 2 columns |
| B5 | Card: UsageBoard head tiles and hero section onto `MetricTile`, `Card` | UsageBoard 696 to 760 and 765 to 822 inline assemblies | Chrome |
| B6 | Modal: Palimpsest `DetailModal`, missing-entry `SourceDialog` onto `Dialog`, `DrillModal`, `Table`, `ChartMetrics`, `SourceDialog` (needs G3, G6) | `popouts/DetailModal.tsx`, `MissingEntryDialog` in `popouts/SourceDialog.tsx`, `controls/usageDrills.ts` | Esc, Back, focus return, keyboard, Chrome open state |
| B7 | Charts A: hero and Daily breakdown, Cost by provider on `AreaTrendDrillChart`, `StackedBarDrillChart`, `ChartDrill areaLine` (needs #3614 series and day-model routes) | `usageChartGrouping.ts` `costSeriesFromRows`, lane arrays in `usage-series.json` consumers | Chrome, drill to second level, request parameters |
| B8 | Charts B: Top models, Projects on `RankedBarDrillChart` (needs #3614 `p_top` and level routes) | chartOptions `hbars` branch | Chrome |
| B9 | Charts C: Token flow `Sankey`, Calendar `CalendarHeatmap`, Block composition `RoseDrillChart` (needs served nodes and links, G8) | `usageChartGrouping.ts` `flowGraphFromRows`, `controls/ChartCanvas.tsx`, `controls/chartOptions.ts` | Chrome; then delete the `window.echarts` global tag in `index.html` |
| B10 | Quotas, Pipeline, System, Archive boards onto `Card`, `StatusCard`, `Table`, `Input`, `Button`, `RecessedWell`, `TerminalStream` (one task per board, four tasks) | the board-local inline blocks listed in 6.1 and 6.6 | Chrome per board |
| B11 | Synapse: `TaskActionDialog` to `Dialog`, `OverviewDialog` to `OverviewModal`, `controls/RadioGroup.tsx` to `RadioGroup`, raw inputs to `Input`, `Textarea`, `Select`, raw cards to `Card`, `SelectBox`, `ChipFilterBar` (split into two tasks by file set) | `tasks/useEscapeLayer.ts` if `Dialog` covers it, `controls/RadioGroup.tsx`, repo `components/OverviewDialog.tsx` and `useModalLayer.ts` | Chrome, keyboard |
| B12 | MyelinDrite: dialogs to `Dialog`, selects and switches to `Select` and `Toggle`, `LaunchCard` to `Card`, `SessionHistory` table to `Table` (needs G5) | `dialogs/useModalLayer.ts` | Chrome |

## 9. Questions and risks

1. Operator: copy or link for `foundation/` (section 2). Without it B1 is blocked; B2 onward can be specified, not built.
2. Answered (operator #79865): the current Palimpsest look stays. The harnesses replace the drawing and behavior layer; where a Visage harness renders differently from the page today, the current look is folded into Foundation (theme, tokens, harness options), not changed on the page. For the calendar this means the served `intensity_band` ramp is kept and `CalendarHeatmap` gains band support in Foundation (G8). The copy-or-link question in item 1 was not answered by that message and stays open.
3. Risk: #3614 is in rework (muninn verdict says series views, routes and the recapture are absent). B7 and B8 cannot be proven against served series until it passes; the page keeps its client grouping meanwhile.
4. UNKNOWN, smallest reads: `captureLoader.ts` and `main.tsx` (G4); `QuotasBoard.tsx` 100 to 150 and 285 to 306; Visage `Streamgraph.tsx`; `diff -u` of the 22 shared files for direction; Synapse search hits 100 to 455; the other myelindrite panels.

## 10. Evidence receipt

Capability: Foundation card, modal, chart, table, button and input harnesses, applied to the Palimpsest, Synapse and MyelinDrite pages. Mode and approval: synchronize and specify, read only, task #3667 R1, authorized by the advisor assignment; Gate A not yet answered. Source paths and lines: sections 2 to 6. Observed interactions: none run; source inspection only (no Chrome in this pass, no source edited). KEEP: shared `SourceDialog` use in `HelpDialog.tsx` and `popouts/SourceDialog.tsx` main path, `servedRow` picker, `RecessedWell`, wording in `help.config.json`. FIX: every row in sections 5 and 6. LEAVE: harness caption spans (`showHarness`), dead `CHART_KINDS` entries. Owner and dependency evidence: Visage files read (`Surface.tsx`, `Dialog.tsx`, `MetricTile.tsx`, `StatusCard.tsx`, `FormControls.tsx`, `DataSurfaces.tsx`, `HelpDisclosure.tsx`, `InfoButton.tsx`, `OverviewModal.tsx`, `useApiRows.ts`, `ChartPanel.tsx`, `ChartDrill.tsx`, `ChartDrillModal.tsx`, `DrillModal.tsx`, `useDrill.ts`, `chartTypes.ts`, `Sankey.tsx`, `CalendarHeatmap.tsx`, `CartesianChart.tsx`, eight pattern `index.md`). Classification: all listed Visage pieces APPROVED EXISTING by presence in Visage Foundation with a documented contract; the copy in this repository is MISSING until B1 and B2. Public contract: section 4. Changed files: this document only (plus its link in DESIGN.md and a changelog entry). Both-owner search: not applicable, no code added. Parity and render tests: none, as no code changed. Consumer compatibility: UNKNOWN until B1. Activation state: not applicable. Exceptions: section 9. Disposition: Gate A.

## 11. What each harness would render differently from the page today

Rule (operator #79865): the current Palimpsest look is the reference. Each wiring task styles the harness copy in this repository's Foundation to match the page, and proves no visual change with a before and after capture at the same viewport. Decision (advisor, thread 79867): `foundation/` here is refreshed by copy from Visage, not linked; step B1 is a copy. Differences below come from reading the harness source against the page source; none was rendered, so each is SOURCE level and a capture can add to it. UNKNOWN means the file was not read.

Cost by provider first (the first wiring task): the harness is `ChartDrill` with `plot="areaLine"` plus `detail`. Differences from today's page: the harness adds a section title, a "Units ... Returned ..." paragraph and an "About this chart" button the card does not have (`ChartPanel.tsx`, `ChartDrill.tsx`); height comes from `ChartSizing` tokens (244 to 360 px) where the page thumbnail is 108 px and the modal 440 px; line and fill colors come from `chartTheme` tokens where the page uses `PAL` and its hex theme; `areaLine` keeps null gaps like the page but has no `dashed` or `noFill`; point click opens a `detail` table of the same five fields (`local_date`, `provider`, `cost_usd`, `tracked_tokens`, `unpriced_tracked_tokens`) inside `Dialog` instead of the page's gradient modal; missing values read "Missing observation" where the page writes `not reported`. The deck thumbnail is a gap: UNKNOWN whether `ChartCanvas` has a mini mode (not read).

Differences common to every drill harness (`ChartPanel.tsx`, `ChartDrill.tsx`, `DrillModal.tsx`, `ChartCanvas`):
- Frame: a `WorkspaceSection` title, a "Units: ... Returned: ... Available: ..." paragraph and an "About this chart" button. The page card has a mono title, a `?` opening `SourceDialog`, and range, coverage and status wells. Match: a Foundation card-frame option that hides the section title, renders units and returned figures as `RecessedWell`s in the deck positions, and puts `help` behind the card `?` (gap G7).
- Height: container-query tokens (244 to 360 px trend, ranked, flow; 180 to 220 px calendar) against the page's 300 px hero, 108 px thumbnails and 440 px modal chart (`UsageBoard.tsx` 820, `DeckSection.tsx` 218, `DetailModal.tsx` 159). Match: thumbnail sizing and a no-axis, no-legend, no-pointer option in `ChartCanvas`.
- Color: `chartTheme(element)` reads `--cortex-*` tokens; the page uses `PAL` and hex (`chartOptions.ts` 5 to 52). Match: put the page's palette order in the token theme.
- Modal: Visage `Dialog` with a Back button and a JSON string of keys, against the page's gradient panel, hex shadow, Back labeled with the previous title, "returned N of M, complete" meta line and hint footer (`DetailModal.tsx` 102 to 125, 227 to 245). Match: `DrillModal` takes a titled back label, the meta line and the footer hint (gap G6).
- Missing values: "Missing observation", "Missing category" or "Missing series" (`chartLabel`) against the page's `not reported`. Match: configurable text.

Per card (Cost by provider is covered above):

| Card | Harness | Differences from today's page (SOURCE) |
|---|---|---|
| Hero token usage | `AreaTrendDrillChart` | stacked area; page smoothing 0.35, symbols only for 31 or fewer days, dashed and `noFill` series, scrolling legend at bottom-left (`chartOptions.ts` 100 to 124), owned by the harness builders. Source chips (`srcOff`) become legend selection |
| Daily breakdown | `StackedBarDrillChart` | page bars use the series color at 0.55 alpha with a solid border and 18 px max width; the harness paints from tokens. Click opens the ledger table today; the harness opens a chart level, so the ledger needs gap G3 |
| Top models by cost | `RankedBarDrillChart` | page thumbnail shows 4 bars and the modal all, with right-side labels (`chartOptions.ts` 143 to 166); the harness shows the supplied rows with right-side labels and no thumbnail limit, so the 4-row thumbnail needs SQL top N or a thumbnail option |
| Token flow | `Sankey` | page nodes carry no value and use palette colors per source; harness nodes need `{name, value}`; link and label paint come from the Foundation theme |
| Usage calendar | `CalendarHeatmap` | page maps `intensity_band` through a six-step violet ramp with `max: 4`; harness maps token value with `maximum` and token colors. Decision: keep the page's band ramp, add band support to the harness (gap G8) |
| Block composition | `RoseDrillChart` | page rose uses 0.5 alpha for the first four slices and 0.22 for the rest with a right legend; the harness `rose` builder owns its paint. Missing counts show as missing, not 0 |
| Agent activity windows | no pattern (ledger table) | stays page-local until gap G3 is built; listed |
| Agent dispatch | `MetricDrillChart` or `ContentState` | page shows "not reported" in a fields modal; the harness shows `unavailable` until #3664 is served |
| Projects | `RankedBarDrillChart` | as Top models; the remainder row from `api.usage_projects` `p_top` shows as one more bar |
| Head tiles (4) | `MetricTile` | page has a left tone stripe on a Void panel and a 1.625 rem value; `MetricTile` uses `cortex-metric-tile` classes (`MetricTile.css` not read, UNKNOWN) |
| Deck cards (all) | `MetricTile` plus slots | page title is a mono uppercase `h3` with range, coverage and status wells under it (`DeckSection.tsx` 109 to 186); the `MetricTile` label is a `Pill` (gap G2) |
| Quotas, Pipeline, System, Archive boards | `Card`, `StatusCard`, `Table`, `Input` | not compared line by line; each board's wiring task carries its own before and after capture |
