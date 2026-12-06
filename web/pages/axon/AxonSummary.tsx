import { Table } from '@/core/components/DataSurfaces'
import data from './config/operations.json'

export function AxonSummary() {
  return (
    <Table caption={data.summary_label}>
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        {data.metrics.map(metric => (
          <tr key={metric.key} data-field={metric.key}>
            <th scope="row">{metric.label}</th>
            <td>{data.counts[metric.key as keyof typeof data.counts]}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
