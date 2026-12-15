import { Table, ValueCell } from '@/core/components/DataSurfaces'
import { FORMAT } from '../format/format'
import type { ByFamilyRow } from '../data/types'

/** The served figures behind the provider chart. */
export function ProviderFigures({ rows }: { rows: ByFamilyRow[] }) {
  return (
    <Table caption="Operations by provider family" bounded>
      <thead><tr><th scope="col">Provider</th><th scope="col">Operations</th><th scope="col">Share</th><th scope="col">Write operations</th><th scope="col">Script runs</th></tr></thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.provider_family}>
            <th scope="row">{row.provider_family}</th><ValueCell tone="violet">{FORMAT.count(row.operations)}</ValueCell><ValueCell tone="quiet">{FORMAT.percent(row.operations_share_percent)}</ValueCell>
            <ValueCell tone="violet">{FORMAT.count(row.write_operations)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.script_runs)}</ValueCell>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
