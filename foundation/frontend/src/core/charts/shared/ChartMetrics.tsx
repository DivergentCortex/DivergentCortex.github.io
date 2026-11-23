import { Button } from '../../components/Button'
import { MetricPill, Table } from '../../components/DataSurfaces'
import type { Column } from './chartTypes'
import { chartLabel } from './chartLabels'

export interface MetricField<Row extends object> {
  column: Column<Row>
  label: string
  units?: string
}

export function ChartMetrics<Row extends object>({ row, fields, caption, onSelect }: {
  row: Row
  fields: readonly MetricField<Row>[]
  caption: string
  onSelect?: (field: MetricField<Row>, origin: HTMLElement) => void
}) {
  return <Table caption={caption}>
    <thead><tr><th scope="col">Observation</th><th scope="col">Value</th><th scope="col">Units</th></tr></thead>
    <tbody>{fields.map(field => {
      const value = chartLabel(row[field.column], 'observation')
      return <tr key={field.column}>
        <th scope="row">{field.label}</th>
        <td>{onSelect ? <Button compact variant="quiet" onClick={event => onSelect(field, event.currentTarget)}
          aria-label={field.label + ': ' + value}>
          <MetricPill>{value}</MetricPill>
        </Button> : <MetricPill>{value}</MetricPill>}</td>
        <td>{field.units}</td>
      </tr>
    })}</tbody>
  </Table>
}
