import { ChartDrill } from '../shared/ChartDrill'
import type { ChartColumns, ChartDrillProps, Column } from '../shared/chartTypes'

export type AreaTrendDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot' | 'columns'> & {
  columns: ChartColumns<Row> & { series: Column<Row> }
}

export function AreaTrendDrillChart<Row extends object>(props: AreaTrendDrillProps<Row>) {
  return <ChartDrill {...props} plot="stackedArea" />
}
