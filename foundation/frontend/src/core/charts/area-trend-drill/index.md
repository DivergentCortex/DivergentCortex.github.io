# Area trend drill

Candidate #3184. Public import:

```tsx
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'

<AreaTrendDrillChart
  title="Token trend" units="tokens"
  rows={{ rows: seriesRows, returned: seriesRows.length, complete: true }}
  columns={{ category: 'buckets', series: 'provider', value: 'total_tokens_series' }}
  prepared={{ category: 'buckets', id: 'provider', values: 'total_tokens_series', rows: seriesRows }}
  series={[{ id: 'engine-a', label: 'Engine A' }]}
  selectionKeys={['provider']} levels={[]}
/>
```

`seriesRows` is the served series list: one row per provider carrying the ordered category array (`buckets`), its identity (`provider`) and its aligned values (`total_tokens_series`). Both `columns` and `prepared` name columns of that row; the plot draws the aligned arrays and derives no category or series set.

Supply the existing Foundation runtime/query provider. Required props: title, units, columns (category, value and series), selectionKeys and levels, and one of source or rows. Optional series supplies raw id/display label pairs; unknown raw identities still render. Optional help, filters and actions default absent. Empty levels disables point drilling.

`rows` supplies the response the panel would otherwise fetch (`{rows, returned, complete, available?, offset?}`); the consumer passes the served rows and literal column roles, and the harness draws them without a request or a query provider. `frame="plain"` renders the plot alone for a card or dialog that owns its title, notes and help; the keyboard observation list and canvas tab stop stay available and are revealed on keyboard focus; `observations={false}` omits them for a decorative thumbnail; `height` sets the drawn plot height. `onSelect(row, origin)` routes a click to the consumer instead of the harness drill and detail. `prepared` supplies served categories and series for a plot whose data owner already serves date-aligned arrays: `{ category, id, values, rows }` names the served category column, the served identity and value columns, and one served row per drawn series. The plot draws those arrays directly and derives no category or series set; with `prepared`, the keyboard list names every drawn point and `onSelectPoint(point, origin)` reports the clicked served series row with its aligned index. A stacked area without `prepared` raises a configuration error.

`display` is display-only and never changes a row or value: `density` ('panel' or 'thumbnail') controls axes, legend and plot clearance; `areaMode` ('stacked' or 'overlay') draws stacked bands or one unstacked, null-gapped line per served series row; `formatValue` formats value-axis labels and the native tooltip; `missingText` supplies the missing label; `tooltip` selects the shared DOM surface or the library's native axis tooltip; `selectable: false` leaves the plot read-only. The overlay and thumbnail treatments carry the Palimpsest page look (1% / 3% grid at 34 / 40 px, smoothing 0.35, 5 px symbols up to 31 categories, 16% area fill, 2 px panel lines, 1.5 px thumbnail lines and a bottom-left scroll legend), so a consumer configured for it renders without page-local chart CSS.

Rows stay unchanged in `{rows,returned,complete,available?,offset?}`. Upstream owns unique category/series rows, ordering, aggregation, dates, completeness and optional valueText. Missing observations are not zero-padded. Measured zero remains zero, null remains missing. Stacked categorical line/area geometry, smoothing, legend and axis tooltip recover contract K1/D2/D7. Provider labels never become filter identities.

A level declares id, title, source, plot (bars or areaLine), columns, selectionKeys and filterKeys. Optional filters are explicit request parameters; help and units are presentation. Units default to the base units, so a unit change must be declared on each affected level. Only filterKeys reach a request; missing required coordinates render unavailable without a broad request.

Actions are explicit alternative entries `{id,label,coordinate,levels}`. They recover the donor's provider/source fallback as a keyboard-accessible action with raw configured coordinates (F6/D3), not a reverse-label map. Legend selection separately controls series visibility. Each action uses the same complete shared session and dialog.

ChartDrill, ChartDrillModal, useDrill, ChartPanel and ChartCanvas own history, query/cancellation, rendering and keyboard observation controls. Global Dialog/Tooltip/HelpDisclosure/ContentState own containment, focus return and feedback; shared theme owns appearance. Source/filter/level/action changes reset history. Back, Close and Escape preserve #3171 semantics. No local styling, transport, logger or utility is introduced. Rendering and configuration failures are recorded through the canonical browser logger `@modules/tslogger/browser` (`logError`); the consuming app initializes it once at startup.

The source-backed ten-field contract and KEEP/FIX/LEAVE table are in `docs/references/chart_harnesses/monitor_trend_models_extraction_contract.md` at the project root. Fixture/browser proof is off the live site. Production domain routes and persistent activation are not part of this harness. New React composition/types/tests are integration work, not claimed donor code.
