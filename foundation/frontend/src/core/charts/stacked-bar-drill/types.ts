import type { ChartDrillProps } from '../shared/chartTypes'

export type StackedBarDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot'>
