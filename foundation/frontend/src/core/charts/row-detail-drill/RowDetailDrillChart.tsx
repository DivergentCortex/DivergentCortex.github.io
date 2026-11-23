import { ChartDrill } from '../shared/ChartDrill'
import type { ChartDrillProps } from '../shared/chartTypes'

export type RowDetailDrillProps<Row extends object> = Omit<ChartDrillProps<Row>, 'plot' | 'levels' | 'selectionKeys' | 'detail'> & {
  detail: NonNullable<ChartDrillProps<Row>['detail']>
}

export function RowDetailDrillChart<Row extends object>(props: RowDetailDrillProps<Row>) {
  return <ChartDrill {...props} plot="bars" levels={[]}
    selectionKeys={[props.columns.category]} />
}
