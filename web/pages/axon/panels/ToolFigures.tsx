import { Table, ValueCell } from '@/core/components/DataSurfaces'
import { FORMAT } from '../format/format'
import type { ByToolRow } from '../data/types'

/** The served figures behind the tool activity chart. */
export function ToolFigures({ rows }: { rows: ByToolRow[] }) {
  return (
    <Table caption="Operations and refused operations by tool" bounded>
      <thead><tr><th scope="col">Tool</th><th scope="col">Operations</th><th scope="col">Refused</th><th scope="col">Refusal rate</th></tr></thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.tool_name}>
            <th scope="row">{row.tool_name}</th><ValueCell tone="violet">{FORMAT.count(row.operations)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.refused_operations)}</ValueCell><ValueCell tone="quiet">{FORMAT.percent(row.refusal_rate_percent)}</ValueCell>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
