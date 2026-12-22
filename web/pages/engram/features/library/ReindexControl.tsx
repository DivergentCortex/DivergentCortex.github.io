import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { formatStoredTimestamp } from '@/core/format/timestamp'
import { Loader } from '@/core/loading/Loader'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { formatCount } from '../knowledge/parts'
import { Status } from './WorkspaceParts'
import {
  requestNamed,
  type Envelope,
  type IndexCancelResult,
  type IndexRun,
  type IndexStartResult,
} from './api'

function ReindexNeed({ run }: { run: IndexRun }) {
  if (run.reindex_required === true) return <Status tone="warning">Reindex required</Status>
  if (run.reindex_required === false) return <Status tone="ready">Index current</Status>
  return <Status tone="missing">Reindex need not reported</Status>
}

function RunState({ run }: { run: IndexRun }) {
  return <>
    <ControlRow>
      <Status tone={servedValueState(run.status_state)}>{run.status ?? 'not reported'}</Status>
      {run.error_code && <Status tone="critical">{run.error_code}</Status>}
      <ReindexNeed run={run} />
    </ControlRow>
    <ControlRow>
      <RecessedWell>{run.documents_total == null
        ? `Documents processed: ${formatCount(run.documents_seen)}`
        : `Documents processed ${formatCount(run.documents_seen)} of ${formatCount(run.documents_total)}`}</RecessedWell>
      <RecessedWell>Started {formatStoredTimestamp(run.started_at)}</RecessedWell>
      <RecessedWell>Completed {formatStoredTimestamp(run.completed_at)}</RecessedWell>
    </ControlRow>
    <ControlRow>
      <RecessedWell>Current extractor version {run.current_extractor_version ?? 'not reported'}</RecessedWell>
      <RecessedWell>Stored extractor version {run.stored_extractor_version ?? 'not reported'}</RecessedWell>
    </ControlRow>
  </>
}

/** Starts a reindex, follows the latest run state, and cancels an active run. */
export function ReindexControl({ collectionId }: { collectionId: number }) {
  const client = useQueryClient()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => {
    pending.current?.abort()
    pending.current = null
  }, [])
  function freshSignal(): AbortSignal {
    pending.current?.abort()
    pending.current = new AbortController()
    return pending.current.signal
  }

  const runs = useQuery({
    queryKey: ['engram', 'index-run', collectionId],
    queryFn: ({ signal }) => requestNamed<Envelope<IndexRun>>('engram.collections.index-runs', { collection_id: collectionId }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 5000,
    retry: false,
  })
  const latest = runs.data?.rows[0]
  const running = latest?.is_running === true

  async function refreshRun() {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['engram', 'index-run', collectionId] }),
      client.invalidateQueries({ queryKey: ['engram', 'collections'] }),
    ])
  }
  const start = useMutation({
    mutationFn: () => requestNamed<IndexStartResult>('engram.collections.index-runs.start', { collection_id: collectionId }, freshSignal()),
    onSuccess: async () => {
      setConfirmOpen(false)
      await refreshRun()
    },
  })
  const cancel = useMutation({
    mutationFn: (indexRunId: number) => requestNamed<IndexCancelResult>('engram.collections.index-runs.cancel', {
      collection_id: collectionId,
      index_run_id: indexRunId,
    }, freshSignal()),
    onSuccess: refreshRun,
  })

  return <WorkspaceSection title="Reindex"
    actions={<Button compact variant="secondary" disabled={running || start.isPending || runs.isPending}
      onClick={() => setConfirmOpen(true)}><RefreshCw aria-hidden="true" /> Reindex library</Button>}>
    {runs.isPending
      ? <Loader variant="inline" label="Loading reindex state" />
      : runs.isError
        ? <ContentState status="error" detail={runs.error.message} onRetry={() => void runs.refetch()} />
        : !latest
          ? <ContentState status="empty" detail="No index run is reported for this collection." />
          : <>
            <RunState run={latest} />
            {running && <ControlRow>
              <Button compact variant="destructive" pending={cancel.isPending} onClick={() => cancel.mutate(latest.index_run_id)}>
                Cancel run
              </Button>
            </ControlRow>}
          </>}
    {start.isError && <ErrorNotice title="Reindex was not started" detail={start.error.message} />}
    {cancel.isError && <ErrorNotice title="Cancel was not accepted" detail={cancel.error.message} />}
    <div role="status">
      {start.data && <Status tone={servedValueState(start.data.status_state)}>
        {`Index run ${start.data.index_run_id}: ${start.data.status}`}
      </Status>}
      {cancel.data && <Status>{`Index run ${cancel.data.index_run_id}: ${cancel.data.status}`}</Status>}
    </div>
    <Dialog open={confirmOpen} onClose={() => { if (!start.isPending) setConfirmOpen(false) }}
      title="Reindex the shared library" focusPanel>
      <DialogBody>
        <p>A reindex records new extraction work against the current extractor version. Existing knowledge remains served while the new run is in progress.</p>
        {latest && <RunState run={latest} />}
        <ControlRow>
          <Button variant="primary" pending={start.isPending} onClick={() => start.mutate()}>Start reindex</Button>
          <Button variant="quiet" disabled={start.isPending} onClick={() => setConfirmOpen(false)}>Keep current index</Button>
        </ControlRow>
      </DialogBody>
    </Dialog>
  </WorkspaceSection>
}
