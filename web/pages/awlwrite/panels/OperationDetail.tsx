import { ContentState } from '@/core/components/ContentState'
import { Pill, Table, ValueCell } from '@/core/components/DataSurfaces'
import { Dialog } from '@/core/components/Dialog'
import { useAwlwriteOperation } from '../data/useAwlwriteLedger'
import { FORMAT } from '../format/format'
import { OUTCOME_TONE } from './OutcomeFigures'

function OperationRecord({ operationId }: { operationId: number }) {
  const record = useAwlwriteOperation(operationId)
  if (record.failure) return <ContentState status="error" detail={record.failure} />
  if (record.pending || !record.row) return <ContentState status="loading" />
  const { row } = record
  return (
    <Table caption="Operation record">
      <tbody>
        <tr><th scope="row">operation_id</th><ValueCell tone="quiet">{row.operation_id}</ValueCell></tr>
        <tr><th scope="row">operation_at</th><ValueCell tone="quiet">{row.operation_at}</ValueCell></tr>
        <tr><th scope="row">tool_name</th><ValueCell tone="quiet">{row.tool_name}</ValueCell></tr>
        <tr><th scope="row">operation_kind</th><ValueCell tone="quiet">{row.operation_kind}</ValueCell></tr>
        <tr><th scope="row">status</th><td><Pill tone={OUTCOME_TONE[row.status] ?? 'quiet'}>{row.status}</Pill></td></tr>
        <tr><th scope="row">provider_family</th><ValueCell tone="quiet">{row.provider_family}</ValueCell></tr>
        <tr><th scope="row">resources_count</th><ValueCell tone="violet">{FORMAT.count(row.resources_count)}</ValueCell></tr>
        <tr><th scope="row">script_paths_count</th><ValueCell tone="violet">{FORMAT.count(row.script_paths_count)}</ValueCell></tr>
        <tr><th scope="row">view_version</th><ValueCell tone="quiet">{row.view_version ?? 'not reported'}</ValueCell></tr>
      </tbody>
    </Table>
  )
}

/** The drilldown for one ledger row: the operation's own served record in a dialog. */
export function OperationDetail({ operationId, onClose }: { operationId: number | null; onClose: () => void }) {
  return (
    <Dialog open={operationId !== null} onClose={onClose} title={`Operation ${operationId ?? ''}`} description="The served record for this governed operation">
      {operationId !== null && <OperationRecord operationId={operationId} />}
    </Dialog>
  )
}
