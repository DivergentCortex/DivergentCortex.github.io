import type { ReactNode } from 'react'
import type { MetricField } from './ChartMetrics'
import type { GaugeSlot } from './builders/ringGauge'

export type Column<Row> = Extract<keyof Row, string>
export type Coordinate = Readonly<Record<string, string | number | boolean | null>>
export interface ChartColumns<Row> {
  category: Column<Row>
  value: Column<Row>
  series?: Column<Row>
  valueText?: Column<Row>
  /** Served band of each row's value; a warning or critical row draws in that band's ink. */
  state?: Column<Row>
}
export interface SeriesConfig { id: string; label: string }
/** Categories and series as the data owner served them, aligned and ready to draw. */
export interface PreparedPlot<Row extends object> {
  /** Served column holding the ordered categories every series aligns to. */
  category: Column<Row>
  /** Served column holding each series identity. */
  id: Column<Row>
  /** Served column holding each series values, aligned to the category column. */
  values: Column<Row>
  /** One served row per drawn series. */
  rows: readonly Row[]
  /** Served band of each series' latest value; a warning or critical series draws in that band's ink. */
  state?: Column<Row>
}
/** The point a prepared plot click selects: its served series row and aligned index. */
export interface PreparedPoint<Row extends object> {
  row: Row
  index: number
  category: string
  value: unknown
}
/** One click on a plotted mark, as the chart library reports it. */
export interface ChartClick {
  name?: unknown
  seriesIndex?: number
  dataIndex?: number
  data?: unknown
}
export type ChartSizing = 'trend' | 'composition' | 'gauge' | 'gaugeRow' | 'ranked' | 'calendar' | 'flow'
export type Plot = 'stackedBars' | 'bars' | 'line' | 'areaLine' | 'stackedArea' | 'pie' | 'donut' | 'rose' | 'ringGauge'
/** Display-only treatment of a plotted chart. Rows, values and encodings stay unchanged. */
export interface ChartDisplay {
  /** `compact` reduces area-trend insets. `thumbnail` drops axes, legend and tooltip clearance. */
  density?: 'panel' | 'compact' | 'thumbnail'
  /** Area trends draw stacked bands, or one unstacked line per distinct series value. */
  areaMode?: 'stacked' | 'overlay'
  /** Display formatting for value-axis labels and the native tooltip. */
  formatValue?: (value: unknown) => string
  /** Display text for null or undefined categories, series and observations. */
  missingText?: string
  /** Use the shared surface, the native axis tooltip, or omit hover values. */
  tooltip?: 'surface' | 'native' | 'none'
  /** Whether a click selects a series. False leaves the plot read-only. */
  selectable?: boolean
  /** Area trends: false drops the legend, for a plot whose one series its card already names. */
  legend?: boolean
  /** Bar plots: `columns` stands the bars upright in served order; rows lie flat by default. */
  orientation?: 'rows' | 'columns'
  /** Bar plots: the fixed top of the value axis, such as 100 for a percentage. The axis then starts at zero. */
  valueMax?: number
}
export interface PlotInput<Row extends object> {
  rows: Row[]
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  units: string
  gaugeSlots?: readonly GaugeSlot[]
  display?: ChartDisplay
  /** Served categories and series, drawn without deriving membership from rows. */
  prepared?: PreparedPlot<Row>
}
export interface ChartRows<Row> {
  rows: Row[]
  returned: number
  available?: number
  complete: boolean | number
  offset?: number
  total?: number | null
}
export interface DrillLevel<Row extends object> {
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
export interface ChartDrillProps<Row extends object> {
  title: string
  units: string
  /** The route the chart fetches. A chart given `rows` renders them instead. */
  source?: string
  /** A supplied response, as the API serves it. Skips the request and renders these rows. */
  rows?: ChartRows<Row>
  plot: Plot
  sizing?: ChartSizing
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  selectionKeys: readonly Column<Row>[]
  levels: readonly DrillLevel<Row>[]
  filters?: Coordinate
  help?: string
  actions?: readonly ChartDrillAction<Row>[]
  branches?: readonly ChartDrillBranch<Row>[]
  detail?: { title: string; fields: readonly MetricField<Row>[]; help?: string }
  summary?: readonly MetricField<ChartRows<Row>>[]
  gaugeSlots?: readonly GaugeSlot[]
  /** `plain` renders the plot alone, for a card or dialog that owns its own frame. */
  frame?: 'section' | 'plain'
  /** Renders the keyboard observation list and canvas tab stop. Default true. */
  observations?: boolean
  /** Drawn height of the plot; the sizing token applies when omitted. */
  height?: string
  display?: ChartDisplay
  /** Served categories and series for plots that draw them directly. */
  prepared?: PreparedPlot<Row>
  /** Routes a click on a prepared plot to the consumer with the served row and aligned index. */
  onSelectPoint?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
  /** Routes a click to the consumer instead of the harness drill and detail. */
  onSelect?: (row: Row, origin: HTMLElement) => void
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
