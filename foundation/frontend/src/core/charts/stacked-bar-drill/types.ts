import type { ChartColumns, Coordinate, DrillLevel, SeriesConfig } from '../shared/chartTypes'

export interface StackedBarDrillProps<Row extends object> {
  title: string
  units: string
  source: string
  columns: ChartColumns<Row>
  series: readonly SeriesConfig[]
  selectionKeys: readonly (Extract<keyof Row, string>)[]
  levels: readonly (DrillLevel<Row> & { filters?: Coordinate })[]
  filters?: Coordinate
  help?: string
}
