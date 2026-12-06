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

Supply the existing Foundation runtime/query provider. Required props: title, units, source, columns (category, value and series), selectionKeys and levels. Optional series supplies raw id/display label pairs; unknown raw identities still render. Optional help, filters and actions default absent. Empty levels disables point drilling.

Rows stay unchanged in `{rows,returned,complete,available?,offset?}`. Upstream owns unique category/series rows, ordering, aggregation, dates, completeness and optional valueText. Missing observations are not zero-padded. Measured zero remains zero, null remains missing. Stacked categorical line/area geometry, smoothing, legend and axis tooltip recover contract K1/D2/D7. Provider labels never become filter identities.

A level declares id, title, source, plot (bars or areaLine), columns, selectionKeys and filterKeys. Optional filters are explicit request parameters; help and units are presentation. Units default to the base units, so a unit change must be declared on each affected level. Only filterKeys reach a request; missing required coordinates render unavailable without a broad request.

Actions are explicit alternative entries `{id,label,coordinate,levels}`. They recover the donor's provider/source fallback as a keyboard-accessible action with raw configured coordinates (F6/D3), not a reverse-label map. Legend selection separately controls series visibility. Each action uses the same complete shared session and dialog.

ChartDrill, ChartDrillModal, useDrill, ChartPanel and ChartCanvas own history, query/cancellation, rendering and keyboard observation controls. Global Dialog/Tooltip/HelpDisclosure/ContentState own containment, focus return and feedback; shared theme owns appearance. Source/filter/level/action changes reset history. Back, Close and Escape preserve #3171 semantics. No local styling, transport, logger or utility is introduced. Browser logging is available as `@modules/tslogger/browser`; this harness does not call it.

The source-backed ten-field contract and KEEP/FIX/LEAVE table are in `docs/references/chart_harnesses/monitor_trend_models_extraction_contract.md` at the project root. Fixture/browser proof is off the live site. Production domain routes and persistent activation are not part of this harness. New React composition/types/tests are integration work, not claimed donor code.
