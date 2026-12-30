import { FactStrip } from '@/core/layout/FactStrip'
import { FormattedText } from '@/core/components/FormattedText'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import type { TaskAccountability as Accountability, TaskRow } from './types'

interface Step { label: string; value: string | null; absent: string; kind?: 'resolved' }

function joined(ids: readonly string[] | undefined): string | null {
  return ids && ids.length > 0 ? ids.join(', ') : null
}

function steps(task: TaskRow, accountability: Accountability | null): Step[] {
  const none = accountability ? 'none recorded' : 'not reported'
  return [
    { label: 'built by', value: accountability?.original_builder_id ?? null, absent: none },
    { label: 'owner', value: accountability?.current_owner_id ?? task.owner_id, absent: 'unassigned' },
    { label: 'review', value: joined(accountability?.review_executor_ids), absent: none },
    { label: 'documentation', value: joined(accountability?.documentation_executor_ids), absent: none },
    { label: 'sync', value: joined(accountability?.sync_executor_ids), absent: none },
    { label: 'resolved', value: accountability?.resolved_at ?? task.completed_at, absent: 'not resolved', kind: 'resolved' },
  ]
}

/** Who built, owns, reviewed, documented, synced and resolved the task, from the accountability response. */
export function TaskAccountability({ task, accountability }: { task: TaskRow; accountability: Accountability | null }) {
  const transfers = accountability?.ownership_transfers ?? []
  return <section aria-label="Accountability" className="cortex-task-board__panel">
    <SectionHeader title="Accountability" />
    <FactStrip size="compact" className="cortex-task-view__steps">
      {steps(task, accountability).map(step => <div className="cortex-task-view__step" key={step.label} data-kind={step.kind} data-set={step.value ? '' : undefined}>
        <span className="cortex-task-view__step-track"><span className="cortex-task-view__step-dot" /><span className="cortex-task-view__step-rail" /></span>
        <span className="cortex-task-view__step-label">{step.label}</span>
        <span className="cortex-task-view__step-value">{step.value ?? step.absent}</span>
      </div>)}
    </FactStrip>
    {accountability && <>
      {accountability.resolved_by_id && <RecessedWell tone="ok" title="Resolved by">resolved by {accountability.resolved_by_id}</RecessedWell>}
      {transfers.length === 0
        ? <RecessedWell tone="quiet" title="Ownership transfers">ownership transfers: none recorded</RecessedWell>
        : <details><summary className="cortex-task-history__heading">Ownership transfers</summary>
          <div className="cortex-task-history__list">{transfers.map(transfer => <div className="cortex-task-history__row" key={transfer.transfer_id}>
            <span className="cortex-task-board__cell">{transfer.previous_owner_id ?? 'unassigned'}</span><span className="cortex-task-history__arrow" aria-hidden="true">→</span><span className="cortex-task-board__cell">{transfer.new_owner_id ?? 'unassigned'}</span><RecessedWell title="Transferred at"><time dateTime={transfer.transferred_at}>{transfer.transferred_at}</time></RecessedWell>
            {transfer.note && <div className="cortex-task-board__note cortex-task-view__history-note">
              <RecessedWell tone="quiet" title="Transferred by">{transfer.transferred_by_id ?? 'unknown'}</RecessedWell>
              <FormattedText text={transfer.note} />
            </div>}
          </div>)}</div></details>}
    </>}
  </section>
}
