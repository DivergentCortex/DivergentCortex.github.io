import { ChartDrill } from '../shared/ChartDrill'
import type { MetricDrillProps } from '../shared/chartTypes'

export type MetricDrillChartProps<Row extends object> = Omit<MetricDrillProps<Row>, 'plot' | 'levels' | 'selectionKeys'>

export function MetricDrillChart<Row extends object>(props: MetricDrillChartProps<Row>) {
  return <ChartDrill {...props} plot="metrics" levels={[]}
    selectionKeys={props.metrics.map(metric => metric.column)} />
}
