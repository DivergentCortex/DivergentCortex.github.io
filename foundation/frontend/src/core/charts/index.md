# Chart harnesses

A harness is one chart, finished: marks, colours, axes, names, tooltip, states, data table and drill dialogs. A page gives it served rows and column names, and nothing visual.

## Choose a harness

| To show | Import from `@/core/charts/` |
| --- | --- |
| Values over time: one line, many, a stack, a stack under a capacity, or one small panel per series | `area-trend-drill/AreaTrendDrillChart` |
| A ranking, or grouped bars of several measures | `ranked-bar-drill/RankedBarDrillChart` |
| Parts of a total per day or category | `stacked-bar-drill` (`StackedBarDrillChart`) |
| Shares of one total | `rose-drill/RoseDrillChart` |
| Percentages as rings | `ring-gauge-drill/RingGaugeDrillChart` |
| A few figures of one row, each with its own drill | `metric-drill/MetricDrillChart` |
| A ranking whose bars open the fields of their row | `row-detail-drill/RowDetailDrillChart` |
| A year of days | `calendar-heatmap/CalendarHeatmap` |
| Flows between named things | `sankey/Sankey` |
| Bands that widen and narrow over time | `streamgraph/Streamgraph` |
| Rows already on the page, with no drill, for existing callers | `cartesian/CartesianChart` |

A page imports components only from these folders. From `shared/` it may import types (`@/core/charts/shared/chartTypes`), never code. One harness never imports another.

## Mount one

```tsx
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'

// The chart reads and polls its own route.
<AreaTrendDrillChart title="GPU temperature" units="°C" source={source} refreshMs={5000}
  columns={{ category: 'clock', value: 'temp_c', series: 'sensor' }} />

// The page already holds the rows, and the chart sits on a card.
<AreaTrendDrillChart title="GPU temperature" units="°C" face="card" rows={rows} error={error}
  columns={{ category: 'sample_clocks', value: 'values', series: 'metric' }} />
```

Give `source` or `rows`, not both. A `source` answers `{ rows, returned, complete, available?, offset? }`. With `rows`, leave them undefined while loading and pass `error` when the read failed.

A row of a trend or of stacked bars takes either shape, with no reshaping by the page:

- One reading per row: the category, the value and, with several series, the series name.
- One series per row: aligned arrays in the category and value columns.

## What a page passes

| Prop | Meaning |
| --- | --- |
| `title`, `units` | Words. `USD` prints as a dollar sign before the value. A display unit from `core/format/displayUnits.ts` (`threads` for a served percent of one thread, `GiB` for served MiB) shows the served value converted, on bars, in the tooltip and in the data table |
| `columns` | Which served column plays which role; see the next table |
| `series` | `[{ id, label }]`, where a served series name needs a better one |
| `face` | `card`, `short` (a lower card) or `open` (large, in a dialog). Left out, the chart is its own titled section |
| `stack`, `panels`, `legend`, `axes`, `points`, `marks`, `max`, `newestFirst`, `startAtFirstReading`, `identity="provider"`, `seriesSlot` | Optional parts of a trend. Stacked bars take `identity` and `newestFirst`; bars take `max` and `seriesSlot` |
| `upright`, `printed`, `spelled` | Optional parts of bars. `spelled` prints the unit after each value, then each of `columns.operands`: `3.66 cores · 15.25% of CPU` |
| `sizing` | A named height, where the default for the chart does not suit |
| `levels`, `selectionKeys`, `filters`, `branches`, `actions`, `detail`, `help`, `summary` | Drill levels and what opens them |
| `onSelect(point, origin)` | The page's own answer to a click. It is ignored when the chart has levels, branches or a detail |

| `columns` key | Meaning |
| --- | --- |
| `category`, `value`, `series` | The roles above |
| `words` | The served names are identifiers; their underscores read as spaces |
| `headings` | Column names for the data table |
| `qualifiers` | More columns read after the category, where it alone does not tell two rows apart. Not for trends |
| `valueText` | A served text to print in place of the number. Not for trends |
| `measures` | Several served columns in one chart: `{ column, label, unit?, state?, reference? }`. `reference` draws a dashed comparison line on a trend |
| `state` | The value's state column, where it is not `<value>_value_state` |
| `thresholds` | The value's limits, where they are not `<value>_threshold`, `_warning_threshold` or `_critical_threshold` |
| `ceiling` | A served capacity. Trends only |
| `operands` | Columns a value was computed from, or the same amount in another unit, read under it in the tooltip |
| `members` | What each bar groups: `{ column, name, value }`, a served list and the two keys of its items. The tooltip lists the items in the served order under the bar's own figures, in the chart's units. Bars only |

A column the page names and the rows lack shows `Chart configuration failed` with the column's name. It is never ignored.

## Drill levels

A level is the next chart a click opens. All levels of a chart share one dialog, with Back.

| Level key | Meaning |
| --- | --- |
| `id`, `title`, `source`, `plot`, `columns` | The level's own request and chart. `plot` is any kind in `Plot`, such as `bars` or `trend` |
| `selectionKeys` | Columns of the clicked row that are kept for the next level |
| `filterKeys` | Kept columns that go into this level's request. Nothing else from the click is sent |
| `units`, `help`, `filters`, `series`, `sizing`, and the parts of a trend or bars | Optional. `units` defaults to the first chart's units, not the previous level's, so name it wherever it changes |

- On the chart itself, `selectionKeys` names the columns the first click keeps.
- If a `filterKeys` column is missing from the click, the level shows unavailable and sends no request.
- `branches` picks a level chain by the clicked row: `{ column, values, levels }`. The first match wins, and `levels` is used when none matches.
- `actions` are buttons under the chart that open a chain without a click on a mark: `{ id, label, coordinate, levels }`.
- A changed source, filter, level or action starts again at the first chart. New rows do not.
- With a `face`, the chart draws no `actions` or `help`; the card or dialog around it holds those.

## What a page never passes

Colours, tokens, fonts, formatters, tooltip content, pixel heights, ECharts options, or CSS aimed at a chart. A page does not filter, add up, sort or convert values for a chart either; the view serves them that way. `max` states the top of a scale that has one, such as 100 percent; it never hides a reading.

## What comes free

- **Figures.** A reading prints at most two decimals, with grouped digits, the same on a bar, in the tooltip and in the data table. One under a hundredth keeps its first two digits, so it never reads as zero. A dollar amount keeps up to four decimals.
- **Names.** A trend names its lines by how many there are: a legend above the plot up to four, on as many lines as the card's width needs, names at the line ends up to twelve, and past twelve one panel per series. `panels={false}` keeps more than twelve in one plot with every name listed below it. A stack always keeps one plot: names at the line ends up to twelve, listed below past that.
- **Served states.** A reading whose state is `warning` or `critical` takes that state's colour, on the mark and in the tooltip; `ready` and `good` colour the tooltip value only. Rows without a state column draw in ordinary colours, and the harness never works a state out.
