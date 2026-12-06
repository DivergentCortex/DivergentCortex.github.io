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
}
export interface SeriesConfig { id: string; label: string }
/** The point a prepared plot click selects: its served series row and aligned index. */
export interface PreparedPoint<Row extends object> {
  row: Row
  index: number
  category: string
  value: unknown
}
export type ChartSizing = 'trend' | 'compactTrend' | 'composition' | 'gauge' | 'gaugeRow' | 'ranked' | 'calendar' | 'flow'
export type Plot = 'stackedBars' | 'bars' | 'line' | 'areaLine' | 'stackedArea' | 'pie' | 'donut' | 'rose' | 'ringGauge'
export interface PlotInput<Row extends object> {
  rows: Row[]
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  units: string
  gaugeSlots?: readonly GaugeSlot[]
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
  source: string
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
