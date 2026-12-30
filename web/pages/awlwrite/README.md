# aWlWrite page

The Awlwrite area opens at `/awlwrite` (door `awlwrite`, page `operations` in `config/site.json`). It shows the governed file operations agents performed through Awlwrite's tools, as recorded by aWlWrite and served by LinchMoot. It is built and served by the running site.

## Data

`data/useAwlwriteView.ts` reads `GET /upstream/linchmoot/api/linchmoot/awlwrite?view=<selector>` directly from the LinchMoot service. There is no Visage relay, and `api/endpoints/awlwrite/` holds no endpoints. Each selector is a `useLiveResponse` read refreshed every 30000 ms. The envelope is `ok`, `view`, `rows`, `returned`, `available`, `complete`, `error`. Row keys are the `v_awlwrite_activity_*` column names, typed in `data/types.ts` and used unchanged. The view computes every number; the only transforms in page code are `Intl` digit grouping and the `%` suffix in `format/format.ts`.

A failed read (transport error or `ok: false`) returns no rows and the served message, and logs through `@modules/tslogger/browser`. No stand-in value is ever rendered.

## Panels

`AwlwriteWorkspace.tsx` composes one `ViewSection` per selector. `ViewSection` maps the read to Foundation `ContentState`: loading, error with Retry, empty, and a stale notice when `complete` is false.

The page follows the desktop dashboard composition standard in `docs/DESIGN.md` and `docs/ARCHITECTURE.md`: `SiteShell workspaceScroll="desktop-panel"` and `WorkspaceFrame viewportFit` wrap a `Workspace density="dashboard"` titled "aWlWrite" (the visitor-facing name; route, code and file names keep aWlWrite) with the description "Engineering governance and execution intelligence". From 1280px wide the page has no page-level vertical scroll; the panels sit in four `WorkspaceBand`s, top to bottom: `summary` (Governed operations beside Authorization outcomes), three columns (Operations by provider, Tool activity, Activity trends), `governance` (Resource governance beside Execution intelligence) and a `grow` band holding the Operation ledger. Charts are `sizing="compact"`, figure grids are `density="compact"`, and every table is `bounded` and scrolls inside its panel. Below 1280px the bands stack. The table below lists panels in reading order.

| Panel | Selector | Rendering |
|---|---|---|
| Governed operations | `headline` | `HeadlineFigures`: a `FigureCardGrid` of four `FigureCard`s: governed operations (hero, sodium tone, detail `first_operation_date` to `last_operation_date`), agents governed (`agents`), tool coverage (`tools`, detail "governed tools"), projects governed (`projects`) |
| Operations by provider | `by-family` | `CartesianChart` bars of `operations` by `provider_family` (`colorBy="category"`), then a `Table` of `operations`, `operations_share_percent` (Share), `write_operations` and `script_runs` |
| Authorization outcomes | `by-outcome` | `OutcomeFigures`: one `FigureCard` per served `status` in served order, toned by name (APPLIED ok, REFUSED and PARTIAL warning, CONFLICT critical, REBASED violet, OBSERVED and any other quiet) |
| Tool activity | `by-tool` | `CartesianChart` bars of `operations` by `tool_name` (`colorBy="category"`), then a `Table` of `operations`, `refused_operations` and `refusal_rate_percent` (Refusal rate) |
| Resource governance | `manifests` and `script-effect-paths` | `GovernanceFigures`: six `FigureCard`s from `manifests`, `applied_edits`, `rebased_edits`, `conflicts`, `recoveries` and `tasks`; below them `ScriptEffectsChart`, a `CartesianChart` bars of `paths` by `effect` (`colorBy="category"`) from `script-effect-paths`, with its own loading, error and empty states inside the same panel; the figures and chart sit in a `WorkspaceSplit ratio="figuresChart"` |
| Execution intelligence | `script-runs` | `Table` by `tool_name` and `exit_outcome` with `runs`, `head_moved_runs`, `exact_attribution_runs` and `candidate_attribution_runs` |
| Activity trends | `daily` | two `areaLine` `CartesianChart`s, `operations` and `refused_operations` by `operation_date`; the refused chart takes `seriesSlot={2}` |
| Operation ledger | `ledger`, `operation` | `OperationLedger` in a `WorkspaceSection`; see "Operation ledger" below |

### Colour and value tones

No page file sets a colour literal. Category bars and trend lines take the Foundation series palette; status tones follow only a served outcome or exit name, never a count's field name or size. Tones are the `SurfaceTone` names of the rule in `docs/DESIGN.md`, "Values are coloured by what they measure"; table cells apply them through `ValueCell`.

| Value | Tone |
|---|---|
| Counts (figure cards, table cells, ledger and record counts, the ledger page total, the Overview card) | `violet` |
| Governed operations lead card | `sodium` |
| Applied edits | `ok` |
| Authorization outcome (cards, ledger and record pills) | by name, `OUTCOME_TONE` in `panels/OutcomeFigures.tsx` |
| Script exit outcome | `EXIT_TONE` in `AwlwriteWorkspace.tsx`: `exit_zero` ok, `exit_nonzero` critical, `no_exit_code` and any other quiet |
| Shares, rates, times, names, kinds, record identifiers, an unreported `view_version` | `quiet` |

### Operation ledger

`data/useAwlwriteLedger.ts` reads `GET /upstream/linchmoot/api/linchmoot/awlwrite?view=ledger` with `limit` (`LEDGER_PAGE_SIZE`, 25; the service accepts 1 to 200), `offset`, and the optional `search`, `tool_name`, `provider_family` and `status` parameters; the service filters and pages, the page does neither. The envelope adds `next_offset` (null on the last page). Rows are `LedgerRow` (`operation_id`, `operation_at`, `tool_name`, `operation_kind`, `status`, `provider_family`, `resources_count`, `script_paths_count`, `view_version`) printed as served.

`panels/OperationLedger.tsx` renders an `ActionToolbar` with a search `Input` (submitted by the Search button or Enter, 100 characters at most), `Select` filters for tool, provider and outcome whose options come from the served `by-tool`, `by-family` and `by-outcome` rows, and Clear. The rows are a Foundation `Table` with `bounded`: a fixed maximum height, an internal scroll and sticky column headers. A second toolbar holds Previous and Next (Next is disabled when `next_offset` is null; Previous replays the stack of earlier offsets) and a status line "returned of available operations". Any search or filter change returns to the first page. Failures show `ContentState` error and log through the browser logger.

The Open button on a row mounts `panels/OperationDetail.tsx`, a Foundation `Dialog` whose `useAwlwriteOperation` reads `?view=operation&operation_id=<id>` and lists the served record's fields.

`FigureCard` and `FigureCardGrid` are Foundation components (`core/components/FigureCard.tsx`); the design contract is in `docs/DESIGN.md`. Percentages print as `${value}%` from the served `refusal_rate_percent` and `operations_share_percent`; counts print through `Intl.NumberFormat('en-US')` digit grouping. The by-tool and daily refusal series are a table column and a second chart because Foundation's `CartesianChart` takes one series.

On the public site `core/runtime/showcaseTransport.ts` answers both requests from the `ledger` rows in `config/awlwrite.json`, applying the same search, filters and paging as the service. `view_version` on those rows is a stand-in, noted under `illustrative`.

## Registration

`registration.ts` exports `registerAwlwrite`, which `area_registry.ts` maps to the `awlwrite` area: one immersive, bare page at `/awlwrite` and `AwlwriteSummary` for the Overview card (operations and agents from `headline`, with a loading state and an error state with Retry). `pages.ts` declares the single shell page `operations`.
