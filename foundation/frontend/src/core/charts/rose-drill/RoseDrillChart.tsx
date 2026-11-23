import { ChartDrill } from '../shared/ChartDrill'
import type { ChartDrillProps } from '../shared/chartTypes'

export type RoseDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot'>

export function RoseDrillChart<Row extends object>(props: RoseDrillProps<Row>) {
  return <ChartDrill {...props} plot="rose" />
}
