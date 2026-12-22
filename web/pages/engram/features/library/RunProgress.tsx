import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ProseCell, ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Button } from '@/core/components/Button'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { servedValueState } from '@/core/components/StateValue'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { formatCount } from '../knowledge/parts'
import { PageButtons, QueryState, Status } from './WorkspaceParts'
import { EmbeddingUsage } from './EmbeddingUsage'
import { request, requestNamed, type Envelope, type IndexRun, type IndexRunDocument } from './api'

function RunFailures({ collectionId, indexRunId }: { collectionId: number; indexRunId: number }) {
  const [offset, setOffset] = useState(0)
  const failures = useQuery({
    queryKey: ['engram', 'index-run-failures', collectionId, indexRunId, offset],
    queryFn: ({ signal }) => request<Envelope<IndexRunDocument>>(
      '/api/collections/' + collectionId + '/index-runs/' + indexRunId + '/documents?status=failed&offset=' + offset, signal),
    refetchInterval: 5000,
  })
  return <QueryState pending={failures.isPending} error={failures.error}
    empty={failures.data?.returned === 0 ? 'No indexing failures reported for this run.' : undefined}
    retry={() => void failures.refetch()}>
    {failures.data && <>
      <Table caption="Indexing failures">
        <thead><tr><th><ColumnHeading>Path</ColumnHeading></th><th><ColumnHeading>Status</ColumnHeading></th><th><ColumnHeading>Error code</ColumnHeading></th></tr></thead>
        <tbody>{failures.data.rows.map(row => <tr key={row.index_run_document_id}>
          <ProseCell text={row.path} /><td><Status tone={servedValueState(row.status_state) ?? 'info'}>{row.status}</Status></td><TagCell tone="critical">{row.error_code}</TagCell>
        </tr>)}</tbody>
      </Table>
      <PageButtons offset={offset} next={failures.data.next_offset} onChange={setOffset} />
    </>}
  </QueryState>
}

export function RunProgress({ collectionId }: { collectionId: number }) {
  const [details, setDetails] = useState<IndexRun | null>(null)
  const runs = useQuery({
    queryKey: ['engram', 'index-run', collectionId],
    queryFn: ({ signal }) => requestNamed<Envelope<IndexRun>>('engram.collections.index-runs', { collection_id: collectionId }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 5000,
  })
  return <WorkspaceSection title="Index activity">
    <QueryState pending={runs.isPending} error={runs.error}
      empty={runs.data?.returned === 0 ? 'No index run reported.' : undefined}
      retry={() => void runs.refetch()}>
      {runs.data?.rows.map(run => <WorkspaceSection key={run.index_run_id} title={`Index run ${run.index_run_id}`} surface="atmospheric">
        <Status tone={servedValueState(run.status_state)}>{run.status ?? 'Not reported'}</Status>
        <Table caption="Index run" bounded>
          <thead><tr><th><ColumnHeading>Seen</ColumnHeading></th><th><ColumnHeading>Indexed</ColumnHeading></th><th><ColumnHeading>Skipped</ColumnHeading></th><th><ColumnHeading>Failed</ColumnHeading></th><th><ColumnHeading>Embedded</ColumnHeading></th><th><ColumnHeading>Error code</ColumnHeading></th></tr></thead>
          <tbody><tr>
            <ReadoutCell tone="violet" valueState={servedValueState(run.documents_seen_state)}>{run.documents_seen == null ? null : formatCount(run.documents_seen)}</ReadoutCell>
            <ReadoutCell tone="ok" valueState={servedValueState(run.documents_indexed_state)}>{run.documents_indexed == null ? null : formatCount(run.documents_indexed)}</ReadoutCell>
            <ReadoutCell tone="quiet" valueState={servedValueState(run.documents_skipped_state)}>{run.documents_skipped == null ? null : formatCount(run.documents_skipped)}</ReadoutCell>
            <ReadoutCell valueState={servedValueState(run.documents_failed_state)} valueThreshold={run.documents_failed_threshold?.toString()}>
              {run.documents_failed == null ? null : formatCount(run.documents_failed)}
            </ReadoutCell>
            <ReadoutCell tone="frost" valueState={servedValueState(run.passages_embedded_state)}>{run.passages_embedded == null ? null : formatCount(run.passages_embedded)}</ReadoutCell>
            <TagCell tone="critical">{run.error_code}</TagCell>
          </tr></tbody>
        </Table>
        <ControlRow>
          <Button compact variant="secondary" onClick={() => setDetails(run)}>Run details</Button>
        </ControlRow>
      </WorkspaceSection>)}
    </QueryState>
    <Dialog open={details !== null} onClose={() => setDetails(null)} title="Index run details" focusPanel>
      {details && <DialogBody>
        <Table caption="Index run timing">
          <thead><tr><th><ColumnHeading>Started</ColumnHeading></th><th><ColumnHeading>Completed</ColumnHeading></th><th><ColumnHeading>Documents removed</ColumnHeading></th></tr></thead>
          <tbody><tr>
            <StampCell value={details.started_at} /><StampCell value={details.completed_at} />
            <ReadoutCell tone="violet">{details.documents_removed}</ReadoutCell>
          </tr></tbody>
        </Table>
        <RunFailures collectionId={collectionId} indexRunId={details.index_run_id} />
        <EmbeddingUsage collectionId={collectionId} indexRunId={details.index_run_id} />
      </DialogBody>}
    </Dialog>
  </WorkspaceSection>
}
