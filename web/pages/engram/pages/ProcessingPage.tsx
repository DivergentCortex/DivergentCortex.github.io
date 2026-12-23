import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { navigate } from '@/core/runtime/navigation'
import { ControlRow, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { LibraryWorkspace, findLibrary } from '../features/library/WorkspaceParts'
import { RunProgress } from '../features/library/RunProgress'
import { isRouteUnavailable, request } from '../features/library/api'
import type { ProcessingResponse } from '../features/processing/api'
import { PipelineState } from '../features/processing/PipelineState'
import { StageAttention } from '../features/processing/StageAttention'
import { ActiveWork } from '../features/processing/ActiveWork'
import { ProviderPanel } from '../features/processing/ProviderPanel'
import { ModelUsagePanel } from '../features/processing/ModelUsagePanel'
import { RetryQueue } from '../features/processing/RetryQueue'
import { FailureLog } from '../features/processing/FailureLog'
import { WorkItemTable } from '../features/processing/WorkItemTable'

function IndexHistory() {
  const library = useQuery({
    queryKey: ['engram', 'shared-library', 'processing'],
    queryFn: ({ signal }) => findLibrary(signal),
    staleTime: 300_000,
  })
  if (library.isPending) return <ContentState status="loading" />
  if (library.isError) return <ContentState status="error" detail={library.error.message} onRetry={() => void library.refetch()} />
  if (!library.data) return <ContentState status="empty" detail="No index history is available." />
  return <RunProgress key={library.data.collection_id} collectionId={library.data.collection_id} />
}

export default function ProcessingPage() {
  const [offset, setOffset] = useState(0)
  const [retriesOffset, setRetriesOffset] = useState(0)
  const [failuresOffset, setFailuresOffset] = useState(0)
  const pageParams = 'limit=50&offset=' + offset
    + '&retries_limit=50&retries_offset=' + retriesOffset
    + '&failures_limit=50&failures_offset=' + failuresOffset
  const processing = useQuery({
    queryKey: ['engram', 'processing', 'all', offset, retriesOffset, failuresOffset],
    queryFn: ({ signal }) => request<ProcessingResponse>('/api/processing?' + pageParams, signal),
    refetchInterval: query => (isRouteUnavailable(query.state.error) ? false : 5000),
  })

  return <LibraryWorkspace
    title="Processing"
    description="What every pipeline stage holds, what is running, what is waiting and what failed."
  >
    {processing.isPending
      ? <ContentState status="loading" />
      : processing.isError
        ? isRouteUnavailable(processing.error)
          ? <WorkspaceSection title="State read unavailable" surface="atmospheric">
              <ContentState status="empty" detail="This Engram release does not serve the processing state read yet." />
              <ControlRow>
                <Button compact variant="quiet" onClick={() => void processing.refetch()}>Check again</Button>
              </ControlRow>
            </WorkspaceSection>
          : <ContentState status="error" detail={processing.error.message} onRetry={() => void processing.refetch()} />
        : processing.data
          ? <>
              {processing.data.state && <PipelineState state={processing.data.state} serviceVersion={processing.data.service_version} viewVersion={processing.data.view_version} />}
              <StageAttention
                stages={processing.data.stages}
                activeStages={processing.data.active_stages}
                quietStages={processing.data.quiet_stages}
              />
              <ActiveWork workers={processing.data.workers} />
              <WorkspaceBand columns={2}>
                <FailureLog
                  failures={processing.data.failures}
                  returned={processing.data.failures_returned}
                  available={processing.data.failures_available}
                  complete={processing.data.failures_complete}
                  nextOffset={processing.data.failures_next_offset}
                  offset={failuresOffset}
                  onOffset={setFailuresOffset}
                />
                <RetryQueue
                  retries={processing.data.retries}
                  returned={processing.data.retries_returned}
                  available={processing.data.retries_available}
                  complete={processing.data.retries_complete}
                  nextOffset={processing.data.retries_next_offset}
                  offset={retriesOffset}
                  onOffset={setRetriesOffset}
                />
              </WorkspaceBand>
              <ProviderPanel providers={processing.data.providers} execution={processing.data.provider_execution} />
              <ModelUsagePanel usage={processing.data.provider_activity?.usage} />
              <WorkItemTable
                rows={processing.data.rows}
                returned={processing.data.returned}
                available={processing.data.available}
                complete={processing.data.complete}
                nextOffset={processing.data.next_offset}
                offset={offset}
                onOffset={setOffset}
              />
            </>
          : null}
    <IndexHistory />
    <ControlRow><Button compact variant="quiet" onClick={() => navigate('/engram/library')}>Per-document state and extraction failures are in the Library inventory</Button></ControlRow>
  </LibraryWorkspace>
}
