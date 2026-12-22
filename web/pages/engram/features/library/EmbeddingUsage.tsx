import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { servedValueState } from '@/core/components/StateValue'
import { PageButtons, QueryState, Status } from './WorkspaceParts'
import { request, type EmbeddingRequest, type Envelope } from './api'

export function EmbeddingUsage({ collectionId, indexRunId }: { collectionId: number; indexRunId: number }) {
  const [offset, setOffset] = useState(0)
  const usage = useQuery({
    queryKey: ['engram', 'embedding-requests', collectionId, indexRunId, offset],
    queryFn: ({ signal }) => request<Envelope<EmbeddingRequest>>(
      '/api/collections/' + collectionId + '/embedding-requests?index_run_id=' + indexRunId + '&offset=' + offset, signal),
    refetchInterval: 5000,
  })
  return <QueryState pending={usage.isPending} error={usage.error}
    empty={usage.data?.returned === 0 ? 'No embedding requests reported for this run.' : undefined}
    retry={() => void usage.refetch()}>
    {usage.data && <>
      <Table caption="Embedding requests">
        <thead><tr><th><ColumnHeading>Model</ColumnHeading></th><th><ColumnHeading>Status</ColumnHeading></th><th><ColumnHeading>Reported prompt tokens</ColumnHeading></th><th><ColumnHeading>Cost</ColumnHeading></th><th><ColumnHeading>Error code</ColumnHeading></th><th><ColumnHeading>Created</ColumnHeading></th></tr></thead>
        <tbody>{usage.data.rows.map(row => <tr key={row.embedding_request_id}>
          <TagCell tone="violet">{row.model}</TagCell><td><Status tone={servedValueState(row.status_state) ?? 'info'}>{row.status}</Status></td><ReadoutCell tone="frost">{row.prompt_tokens}</ReadoutCell>
          <ReadoutCell tone="sodium">{row.cost}</ReadoutCell><TagCell tone="critical">{row.error_code}</TagCell><StampCell value={row.created_at} />
        </tr>)}</tbody>
      </Table>
      <PageButtons offset={offset} next={usage.data.next_offset} onChange={setOffset} />
    </>}
  </QueryState>
}
