import { ChartDrill } from '../shared/ChartDrill'
import type { StackedBarDrillProps } from './types'

export function StackedBarDrillChart<Row extends object>(props: StackedBarDrillProps<Row>) {
  return <ChartDrill {...props} plot="stackedBars" />
}
