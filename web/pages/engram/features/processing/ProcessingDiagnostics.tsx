import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { RecordBlock } from '@/core/components/RecordBlock'
import type { ProcessingFailure, ProcessingProvider, ProcessingRetry, ProcessingWorker, ProcessingWorkItem } from './api'
import { ServedText } from './display'

type Work = ProcessingFailure | ProcessingRetry | ProcessingWorker | ProcessingWorkItem

export function WorkRecord({ work }: { work: Work }) {
  return <>
    <RecordBlock label="Work identifier" body="mono">{work.work_key}</RecordBlock>
    <RecordBlock label="Collection ID" body="mono"><ServedText value={work.collection_id} /></RecordBlock>
    {'assigned_label' in work && <RecordBlock label="Assignment" body="mono"><ServedText value={work.assigned_label} /></RecordBlock>}
    {'started_at' in work && <RecordBlock label="Started" body="mono"><ServedText value={work.started_at} /></RecordBlock>}
    {'queued_at' in work && <RecordBlock label="Queued" body="mono"><ServedText value={work.queued_at} /></RecordBlock>}
    {'finished_at' in work && <RecordBlock label="Finished" body="mono"><ServedText value={work.finished_at} /></RecordBlock>}
    {'next_eligible_at' in work && <RecordBlock label="Next eligible" body="mono"><ServedText value={work.next_eligible_at} /></RecordBlock>}
    {'last_attempt_at' in work && <RecordBlock label="Last attempt" body="mono"><ServedText value={work.last_attempt_at} /></RecordBlock>}
    {'processor' in work && <RecordBlock label="Processor" body="mono"><ServedText value={work.processor} /></RecordBlock>}
    {'error_code' in work && <RecordBlock label="Error code" body="mono"><ServedText value={work.error_code} /></RecordBlock>}
    {'error_detail' in work && work.error_detail && <RecordBlock label="Error detail" body="mono">{work.error_detail}</RecordBlock>}
    {'log_target' in work && <RecordBlock label="Log target" body="mono"><ServedText value={work.log_target} /></RecordBlock>}
  </>
}

export function WorkDiagnostics({ work }: { work: Work }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button compact variant="quiet" onClick={() => setOpen(true)}>Work details</Button>
    {open && <Dialog open onClose={() => setOpen(false)} title="Work details" focusPanel>
      <DialogBody><WorkRecord work={work} /></DialogBody>
    </Dialog>}
  </>
}

export function ProviderDiagnostics({ provider }: { provider: ProcessingProvider }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button compact variant="quiet" onClick={() => setOpen(true)}>Diagnostics</Button>
    {open && <Dialog open onClose={() => setOpen(false)} title="Provider diagnostics" focusPanel>
      <DialogBody>
        <RecordBlock label="Provider" body="mono">{provider.provider_id}</RecordBlock>
        <RecordBlock label="Last error" body="mono"><ServedText value={provider.last_error_code} /></RecordBlock>
        <RecordBlock label="Availability code" body="mono"><ServedText value={provider.availability} /></RecordBlock>
        <RecordBlock label="Outcome code" body="mono"><ServedText value={provider.last_outcome} /></RecordBlock>
        <RecordBlock label="Last attempt" body="mono"><ServedText value={provider.last_attempt_at} /></RecordBlock>
        <RecordBlock label="Resumes" body="mono"><ServedText value={provider.resumes_at} /></RecordBlock>
        <RecordBlock label="Cooldown reason" body="mono"><ServedText value={provider.cooldown_reason} /></RecordBlock>
        <RecordBlock label="Limit" body="mono"><ServedText value={provider.limit_summary} /></RecordBlock>
        <RecordBlock label="Log target" body="mono"><ServedText value={provider.log_target} /></RecordBlock>
      </DialogBody>
    </Dialog>}
  </>
}
