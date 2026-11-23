import { ChartDrill } from '../shared/ChartDrill'
import type { ChartDrillProps } from '../shared/chartTypes'

export type RankedBarDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot'>

export function RankedBarDrillChart<Row extends object>(props: RankedBarDrillProps<Row>) {
  return <ChartDrill {...props} plot="bars" />
}
