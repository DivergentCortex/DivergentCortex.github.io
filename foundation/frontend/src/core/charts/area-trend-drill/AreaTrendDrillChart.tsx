import { ChartDrill } from '../shared/ChartDrill'
import type { ChartDrillProps } from '../shared/chartTypes'

export type AreaTrendDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot'>

/** Values over time: one line or many, stacked, filled or split into panels by the parts switched on. */
export function AreaTrendDrillChart<Row extends object>(props: AreaTrendDrillProps<Row>) {
  return <ChartDrill {...props} plot="trend" />
}
