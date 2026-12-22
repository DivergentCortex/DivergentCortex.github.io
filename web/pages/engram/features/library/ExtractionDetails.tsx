import { RecordBlock } from '@/core/components/RecordBlock'
import { StateValue, servedValueState } from '@/core/components/StateValue'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { Dialog } from '@/core/components/Dialog'
import { Status } from './WorkspaceParts'
import type { Document } from './api'

export function ExtractionStatus({ row }: { row: Document }) {
  const state = servedValueState(row.semantic_status_state)
  if (!row.semantic_status && !state) return <Status tone="missing">Not reported</Status>
  return <Status tone={state ?? 'info'}>{row.semantic_status ?? 'Not reported'}</Status>
}

export function ExtractionDetails({ row, onClose }: { row?: Document; onClose: () => void }) {
  return <Dialog open={row !== undefined} onClose={onClose} title="Knowledge extraction details" focusPanel>
    {row && <WorkspaceSection title={row.title} surface="atmospheric" actions={<ExtractionStatus row={row} />}>
      {row.semantic_work?.map(work => <RecordBlock body="prose" label={work.processor}
        key={`${work.processor}:${work.contract_version}:${work.attempt_count}`}
        meta={<Status tone={servedValueState(work.status_state) ?? 'info'}>{`Attempt ${work.attempt_count}: ${work.status}`}</Status>}>
        {work.error_detail ?? work.error_code ?? 'No error was recorded.'}
      </RecordBlock>)}
      {row.semantic_runs?.map(run => <WorkspaceSection key={run.semantic_run_id}
        title={`Run ${run.semantic_run_id} · ${run.outcome}`} caption={`${run.processed_at} · ${run.processor}`}>
        <ControlRow>
          {run.assertions_saved != null && <Status>{`Claims saved in this run ${run.assertions_saved}`}</Status>}
          {run.passages_rejected != null && <Status tone={servedValueState(run.passages_rejected_state) ?? 'info'}>{`Passages with rejections ${run.passages_rejected}`}</Status>}
        </ControlRow>
        {run.passages?.map(passage => <RecordBlock body="prose" key={passage.passage_id}
          label={passage.heading_path || `Passage ${passage.passage_id}`}>
          <StateValue state="critical">{passage.error_message || passage.error_code}</StateValue>
        </RecordBlock>)}
      </WorkspaceSection>)}
      {!row.semantic_runs?.length && !row.semantic_work?.some(work => work.error_detail) &&
        <Status tone={row.semantic_error_code ? 'critical' : 'missing'}>{row.semantic_error_code || 'No extraction details were recorded.'}</Status>}
    </WorkspaceSection>}
  </Dialog>
}
