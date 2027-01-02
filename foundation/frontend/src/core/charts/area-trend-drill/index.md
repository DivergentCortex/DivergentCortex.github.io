# Area trend drill

Candidate #3184. Public import:

```tsx
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'

<AreaTrendDrillChart
  title="Token trend" units="tokens" source="/api/metrics/provider-daily"
  columns={{ category: 'bucket', series: 'provider', value: 'total_tokens' }}
  series={[{ id: 'engine-a', label: 'Engine A' }]}
  selectionKeys={['bucket']} levels={[]}
/>
```

Required props: `title`, `units` and `columns` (`category` and `value`, with `series` when one chart draws several lines). Give `source` or the `rows` the page holds, not both; `source` needs the Foundation runtime/query provider. `selectionKeys`, `levels`, `series` (raw id/display label pairs; unknown raw identities still render), `help`, `filters` and `actions` are optional. With no levels, branches or detail a click opens nothing in the chart and goes to `onSelect` when the page passes one. [The chart harness index](../index.md#what-a-page-passes) lists every prop.

A `source` answers `{rows,returned,complete,available?,offset?}` and the rows stay unchanged. Upstream owns unique category/series rows, ordering, aggregation, dates, completeness and optional valueText. Missing observations are not zero-padded. Measured zero remains zero, null remains missing. The plot is `trend`: lines overlay unless `stack` is set, and `builders/trend.ts` owns geometry, series naming, legend and axis tooltip (contract K1/D2/D7). Provider labels never become filter identities.

A level declares id, title, source, plot (any kind in `Plot`, such as `bars` or `trend`), columns, selectionKeys and filterKeys. Optional filters are explicit request parameters; help and units are presentation. Units default to the base units, so a unit change must be declared on each affected level. Only filterKeys reach a request; missing required coordinates render unavailable without a broad request.

Actions are explicit alternative entries `{id,label,coordinate,levels}`. They recover the donor's provider/source fallback as a keyboard-accessible action with raw configured coordinates (F6/D3), not a reverse-label map. Legend selection separately controls series visibility. Each action uses the same complete shared session and dialog.

ChartDrill, ChartDrillModal, useDrill, ChartPanel and ChartCanvas own history, query/cancellation, rendering and keyboard observation controls. A chart given a `face` draws no data table, title, help or action buttons. Global Dialog/Tooltip/HelpDisclosure/ContentState own containment, focus return and feedback; shared theme owns appearance. Source/filter/level/action changes reset history. Back, Close and Escape preserve #3171 semantics. No local styling, transport, logger or utility is introduced. Browser logging is available as `@modules/tslogger/browser`; this harness does not call it.

The source-backed ten-field contract and KEEP/FIX/LEAVE table are in `docs/references/chart_harnesses/monitor_trend_models_extraction_contract.md` in the Visage repository, which this repository does not carry. Fixture/browser proof is off the live site. Production domain routes and persistent activation are not part of this harness. New React composition/types/tests are integration work, not claimed donor code.
