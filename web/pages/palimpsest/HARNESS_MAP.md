# Palimpsest v7: pages, charts and harnesses

Mockup: `mockup/Palimpsest v7.dc.html`. The chart harness architecture is in `docs/references/chart_harnesses/chart_harness_architecture.md`, and the old screens are in `docs/references/old_palimpsest_screenshots/`.

## Rules

1. **Foundation first.** Every chart on a Palimpsest page is a Foundation harness from `@/core/charts/<pattern>`. If no harness fits, the new harness is built in `sites/foundation/frontend/src/core/charts/<pattern>/` and then imported. Pages never write ECharts options, click handlers or modals.
2. **Palimpsest styling lives in Foundation.** Anything styled for Palimpsest (tiles, the quota card, the reader block, log rows) becomes a Foundation component. `sites/web/palimpsest/` holds only configuration: sources, columns, labels, help text and level chains.
3. **Summary on the page, detail in a modal.** This is the same pattern as Synapse's fleet overview. Each area shows its headline numbers, at most one hero chart, and a grid of panel tiles. A tile shows its title, real range, key value and a mini of its chart. Clicking it opens the harness's drill modal, with help text, the full chart and its levels.
4. **Accuracy.**
   - Titles are built from the range the API actually returned, never a hard-coded "14 days".
   - Every modal shows units, range, the number of rows returned, and whether the result is complete.
   - Missing values are shown as missing, never as zero.
   - "Not measured" is never shown as zero.

## Areas (11 old pages become 5)

| v7 area | Replaces | Front of page |
|---|---|---|
| Usage | Monitor, Usage | Filter bar (range, sources, project) that applies to everything on the page · 4 headline metrics · token usage hero · 12 panel tiles |
| Quotas | Quotas, CLI native, Cap forensics | 4 provider quota cards · current Anthropic window bar · 5 cap forensics tiles |
| Archive | Browse, Search, Reader | One page: search/browse list on the left, reader on the right, block-type chips with counts, copy per block or for all shown blocks, provenance modal |
| Pipeline | Indexer, Audit | Daemon bar (index pass; full rebuild needs two clicks) · 4 counts · 8 adapter cards · 4 audit cards with share bars, each opening its issue queue and repair |
| System | Control, Alerts | Open alerts first (acknowledge, resolve, journal on demand) · 3 service cards with a log modal · database tile |

## Chart → harness

`●` means the harness exists in `core/charts/`; `+` means it's new and must be built in Foundation first.

| Area | Panel | Harness | Levels (click path) |
|---|---|---|---|
| Usage | Token usage (hero) | ● area-trend-drill | day → models that day (bars) → model hourly (area) |
| Usage | Daily breakdown | ● stacked-bar-drill | day × source → that source's models → model hourly |
| Usage | Cost by provider | ● area-trend-drill | source → its models by cost → model daily → hourly |
| Usage | Top models by cost | ● ranked-bar-drill | model → daily tokens → hourly |
| Usage | Token flow | ● sankey | model → daily tokens |
| Usage | Usage calendar (13 weeks, fixed) | ● calendar-heatmap | day → sources that day |
| Usage | Model streams | ● streamgraph | none |
| Usage | Block composition | ● rose-drill | block type → by source |
| Usage | Tool outcomes | ● ring-gauge-drill | outcome → tools behind it |
| Usage | Hook activity | ● metric-drill | metric → fires by hook event |
| Usage | Agent dispatch | ● row-detail-drill | agent → detail with sample counts (outcome known N of M, runtime samples N of M) |
| Usage | Projects | ● ranked-bar-drill | project → daily tokens |
| Usage | Daily ledger (replaces the Anthropic token week table and the project breakdown table) | + ledger-table | row → day detail |
| Usage | Headline metrics | ● metric-drill | each metric opens its chart (cost → models, tokens → trend, events → blocks, cache → cache savings) |
| Quotas | Provider cards | Foundation `StatusCard` + new `QuotaWindow` row | card → all windows table (ledger-table) |
| Quotas | Cap trend | ● area-trend-drill (units %) | none |
| Quotas | Same-weekday comparison | + week-compare | week → day detail |
| Quotas | Implied capacity | + dual-axis-timeline | point → capture window |
| Quotas | Capture windows | + ledger-table | row → window evidence |
| Quotas | Claude /usage report | ● ranked-bar-drill (replaces the chip lists) | category → items |
| Pipeline | Audit share bars | + share-bar | bar → issue queue |
| Pipeline | Adapter cards | Foundation `StatusCard` | card → adapter detail (row-detail-drill detail) |
| System | Table rows | ● ranked-bar-drill | none |
| System | Service log | + `LogStream` component (not a chart) | none |

## New Foundation work

| New | Folder | What it is | Builders and inheritance |
|---|---|---|---|
| ledger-table | `core/charts/ledger-table/` | A drillable table: rows keyed by SQL columns, sortable by SQL-provided order only, an optional tag column, and a row click that opens a drill level. It shares the `ChartDrill` session, so Back, Esc and focus behave as they do in the charts | `Table` and `MetricPill` from components; no canvas |
| week-compare | `core/charts/week-compare/` | Small multiples, one per week starting Sunday. Each has a reported line, an estimate line (dashed) and a tokens bar strip on a shared day axis. Future days are null, not zero | new `builders/smallMultiples.ts` (multi-grid), reusing `areaLine` and `bars` geometry |
| dual-axis-timeline | `core/charts/dual-axis-timeline/` | A time series on two y-axes: a step line (implied capacity) and a percent area. Both axes are labelled with their units | new `builders/dualAxis.ts` |
| share-bar | `core/charts/share-bar/` | A single 100% horizontal composition with a legend. It replaces the audit donuts, which were hard to read at small sizes | DOM, no canvas; colours from the series tokens |
| PanelTile | `core/components/PanelTile.tsx` | The tile used on every area: title, real range, key value, a mini canvas (from the harness's own options with axes and legend hidden), harness-owned help and "open ›". Opening it mounts the harness modal | `Surface` raised; `ChartCanvas` with `sizing="mini"` (new token) |
| QuotaWindow | `core/components/QuotaWindow.tsx` | One quota window: label, value, used or remaining, meter, reset, freshness (stale in amber). The meter is drawn by used share whichever way the provider reports | `StatusCard` body |
| LogStream | `core/components/LogStream.tsx` | Time, level, source and message rows; auto-scroll that pauses when you scroll up; level colours only for warn and error | `DataSurfaces` |
| ReaderBlock | `core/components/ReaderBlock.tsx` | One transcript block: kind stripe, sub-kind, time, copy, body (mono for tool and hook) | `MessageRow` styling family |

Each new harness needs its `index.md` written to the nine-heading contract in `chart_harness_architecture.md § 7`.

## Fixed from old Palimpsest

- **Monitor:** titles said 14 or 7 days while the charts showed 30. Titles and modal metadata now come from the returned range.
- **Monitor:** you couldn't tell where one chart ended and the next began. Each chart is now its own raised tile, and only one hero chart is drawn at full size.
- **Monitor:** no chart said what it showed. Every tile carries help text in its tooltip and modal.
- **Monitor:** the Top models by cost drill-down "did not make sense". It now changes units explicitly (USD → tokens per day → tokens per hour), and each level is labelled with its own units.
- **Indexer:** "indexed count unmeasured" read like an error. It now reads "indexed: not measured", with the reason in the adapter modal.
- **Control:** the Indexer and Dashboard cards showed the same PID (3096) and RAM (979.9 MB). One process was probably being read twice. The data layer must read each unit's own PID. The mockup shows them as separate.
- **Usage:** the cost by provider line was drawn as a smoothed curve through missing days. Gaps are now gaps.
- **Audit:** donuts with tiny slices were replaced by share bars with exact counts on hover and in the legend.

## Left behind

- The "Reindexing in progress" page banner. Indexer state lives in the status line on every page, and the Pipeline area shows the detail.
- The full date-picker panel on Usage. Range presets cover the common cases; a custom range is a filter-bar control (a follow-up).
- The CLI native chip lists. These are now ranked bars.

## Open questions for the operator

1. Block composition was "always broken or half correct" in the old Monitor. Should v7 keep it as is, or replace it with a ranked bar until the data is verified?
2. Should the usage calendar stay fixed at 13 weeks (as mocked) or follow the range?
3. Should Archive search across all blocks by default, or only user and assistant blocks?
