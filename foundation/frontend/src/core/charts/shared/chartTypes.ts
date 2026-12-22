import type { ReactNode } from 'react'
import type { MetricField } from './ChartMetrics'
import type { GaugeSlot } from './builders/ringGauge'
import type { ValueState } from '../../components/StateValue'

export type Column<Row> = Extract<keyof Row, string>
export type Coordinate = Readonly<Record<string, string | number | boolean | null>>
export interface ChartColumns<Row> {
  category: Column<Row>
  value: Column<Row>
  series?: Column<Row>
  valueText?: Column<Row>
  /** Served columns read after the category, where the category alone does not tell two rows apart. Not for trends. */
  qualifiers?: readonly Column<Row>[]
  /** The served category and series names are identifiers; their underscores read as spaces. */
  words?: boolean
  /** The data table's column names, where a key does not name its column for a reader. */
  headings?: { category?: string; series?: string; value?: string }
  /** Bars only: served columns drawn side by side per category, the `value` column first. */
  measures?: readonly ChartMeasure<Row>[]
  /** The value's served state, named only where it is not `<value>_value_state`. */
  state?: Column<Row>
  /**
   * Trends and single-measure bars: the value's served thresholds, named only where they are not `<value>_threshold`,
   * `_warning_threshold` or `_critical_threshold`. A threshold is drawn as a line only when every row serves the same one.
   */
  thresholds?: readonly { column: Column<Row>; label: string; state?: ValueState }[]
  /** Trends only: the served capacity the values fill, drawn as a line that tops the value axis. */
  ceiling?: Column<Row>
  /** Served columns a derived value was computed from, read under it in the tooltip. */
  operands?: readonly Omit<ChartMeasure<Row>, 'reference' | 'state'>[]
  /** Bars only: a served list of what each row groups, read in the served order under the row's own figures in the tooltip. */
  members?: ChartMembers<Row>
}
/** A served list column, and the keys of its items that hold each member's name and its value in the chart's units. */
export interface ChartMembers<Row> {
  column: Column<Row>
  name: string
  value: string
}
/** One served column of a plot that draws several, and the name its legend shows. */
export interface ChartMeasure<Row> {
  column: Column<Row>
  label: string
  /** The measure's own unit, where it is not the chart's. */
  unit?: string
  /** The measure's served state, named only where it is not `<column>_value_state`. */
  state?: Column<Row>
  /** Trends only: a comparison line, drawn dashed in the reference colour with no fill. */
  reference?: boolean
}
export interface SeriesConfig { id: string; label: string }
/** The optional parts of a trend. Each is built and styled in the harness; a page only switches it on. */
export interface TrendParts {
  /** Series add up as bands instead of overlaying. */
  stack?: boolean
  /** One titled panel per series, each on its own scale. Left out, more than 12 overlaid lines take panels; `false` keeps one plot. */
  panels?: boolean
  /** `auto` names series in the way their number allows, `row` in one line when they fit, `none` only in the tooltip. */
  legend?: 'auto' | 'row' | 'none'
  /** `false` draws the lines alone. */
  axes?: boolean
  /** `provider` colours each line by the provider its served series name belongs to. */
  identity?: 'provider'
  /** The rows are served newest first; the axis still reads oldest first. */
  newestFirst?: boolean
  /** Start the plot at the first category any series has a reading for. */
  startAtFirstReading?: boolean
  /** The series colour the first line takes, so sibling charts of different measures stay distinct. */
  seriesSlot?: SeriesSlot
  /** Separate observations: every reading is marked, with no smoothing or fill. */
  points?: boolean
  /** Named categories marked with a vertical line. */
  marks?: readonly { category: string; label: string }[]
  /** The top of the value axis, where the measure has one. */
  max?: number
}
/** The optional parts of a bar chart. */
export interface BarParts {
  /** Bars stand on a horizontal category axis, for categories that read left to right. */
  upright?: boolean
  /** Print each value at the end of its bar. Upright bars are read on hover unless this is set. */
  printed?: boolean
  /** The printed value carries its unit, then each of the row's operands with its own unit and label. */
  spelled?: boolean
}
/**
 * Where a chart stands when it is not a titled section of its own. `card` is a DataCard's face, `short` is a
 * lower card face, and `open` is the same chart drawn large in a dialog. None repeats a title or a units line.
 */
export type ChartFace = 'card' | 'short' | 'open'
/** A chart reads its own `source`, again every `refreshMs` when given, or draws the `rows` a page holds. */
export interface ChartInput<Row extends object> {
  source?: string
  refreshMs?: number
  rows?: Row[]
  /** Why there are no rows, for a page that reads them itself. */
  error?: string
}
/** The point a click on a chart selects: its served row, and the aligned index where the row holds arrays. */
export interface PreparedPoint<Row extends object> {
  row: Row
  index: number
  category: string
  value: unknown
}
export type ChartSizing = 'trend' | 'compactTrend' | 'compact' | 'composition' | 'gauge' | 'gaugeRow' | 'ranked' | 'calendar' | 'flow'
/** `trend` takes every TrendParts option; `stackedArea` is a trend whose series stack. */
export type Plot = 'stackedBars' | 'bars' | 'line' | 'areaLine' | 'trend' | 'stackedArea' | 'pie' | 'donut' | 'rose' | 'ringGauge'
export interface PlotInput<Row extends object> extends BarParts, Pick<TrendParts, 'identity' | 'max'> {
  rows: Row[]
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  units: string
  sizing?: ChartSizing
  face?: ChartFace
  /** The plot's width in pixels, for names that run as far as the plot allows. */
  width?: number
  gaugeSlots?: readonly GaugeSlot[]
  /** Bars only: each category takes the next series colour instead of one colour for the whole series. */
  colorByCategory?: boolean
  /** Stacked bars only: drops value-axis labels that would collide in a narrow card. */
  hideOverlappingValues?: boolean
}
/** Which of the four series colours a single-series chart starts from. */
export type SeriesSlot = 1 | 2 | 3 | 4
/** A served capacity drawn as a reference line that tops the value axis; it is not a data series. */
export interface ChartCeiling {
  value: number
  label: string
}
export interface ChartRows<Row> {
  rows: Row[]
  returned: number
  available?: number
  complete: boolean | number
  offset?: number
  total?: number | null
}
/** One level of a drill: its own request and plot, with the same optional parts as the chart that opens it. */
export interface DrillLevel<Row extends object> extends TrendParts, BarParts {
  id: string
  title: string
  source: string
  plot: Plot
  sizing?: ChartSizing
  series?: readonly SeriesConfig[]
  gaugeSlots?: readonly GaugeSlot[]
  columns: ChartColumns<Row>
  selectionKeys: readonly Column<Row>[]
  filterKeys: readonly Column<Row>[]
  help?: string
  units?: string
  filters?: Coordinate
}
export interface StaticDrillConfig<Root extends object, Row extends object> {
  selectionKeys: readonly Column<Root>[]
  levels: readonly DrillLevel<Row>[]
  filters?: Coordinate
}
export interface StaticChartDrillProps<Row extends object> {
  units: string
  levels: readonly DrillLevel<Row>[]
  filters?: Coordinate
  renderRoot: (select?: (coordinate: Coordinate, origin: HTMLElement) => void) => ReactNode
}
export interface ChartDrillAction<Row extends object> {
  id: string
  label: string
  coordinate: Coordinate
  levels: readonly DrillLevel<Row>[]
}
export interface ChartDrillProps<Row extends object> extends ChartInput<Row>, TrendParts, BarParts {
  title: string
  units: string
  plot: Plot
  sizing?: ChartSizing
  face?: ChartFace
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  selectionKeys?: readonly Column<Row>[]
  levels?: readonly DrillLevel<Row>[]
  /** A page's own answer to a click, where the chart has no drill levels. */
  onSelect?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
  filters?: Coordinate
  help?: string
  actions?: readonly ChartDrillAction<Row>[]
  branches?: readonly ChartDrillBranch<Row>[]
  detail?: { title: string; fields: readonly MetricField<Row>[]; help?: string }
  summary?: readonly MetricField<ChartRows<Row>>[]
  gaugeSlots?: readonly GaugeSlot[]
}
export interface ChartDrillBranch<Row extends object> {
  column: Column<Row>
  values: readonly (string | number | boolean | null)[]
  levels: readonly DrillLevel<Row>[]
}
export interface ChartMetricAction<Row extends object> extends MetricField<Row> {
  levels: readonly DrillLevel<Row>[]
}
export interface MetricDrillProps<Row extends object> extends Omit<ChartDrillProps<Row>, 'plot' | 'columns'> {
  plot: 'metrics'
  metrics: readonly ChartMetricAction<Row>[]
}
