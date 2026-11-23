import { ChartDrill } from '../shared/ChartDrill'
import type { ChartDrillProps } from '../shared/chartTypes'

export type RingGaugeDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot' | 'gaugeSlots'> & {
  gaugeSlots: NonNullable<ChartDrillProps<Row>['gaugeSlots']>
}

export function RingGaugeDrillChart<Row extends object>(props: RingGaugeDrillProps<Row>) {
  return <ChartDrill {...props} plot="ringGauge" />
}
