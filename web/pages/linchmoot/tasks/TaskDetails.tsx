import { FactStrip } from '@/core/layout/FactStrip'
import { SectionHeader } from '@/core/components/SectionHeader'
import type { TaskRow } from './types'

const notRecorded = 'not recorded'

function text(value: string | number | null): string | null {
  return value === null || value === '' ? null : String(value)
}

function facts(task: TaskRow): readonly (readonly [string, string | null])[] {
  return [
    ['priority', `P${task.priority}`],
    ['queue position', text(task.queue_position) ?? 'not queued'],
    ['review attempts', String(task.review_attempts)],
    ['created', task.created_at],
    ['last activity', task.last_activity_age],
    ['creator', task.creator_id],
    ['owner', task.owner_presentation?.display_name ?? task.owner_id],
    ['lane', task.lane],
    ['ledger (revision, receipts, verdicts)', task.execution_milestone],
    ['roadmap milestone', task.milestone],
    ['target phase', task.target_phase],
    ['artifact', task.artifact_path],
    ['needs operator', task.needs_operator ? 'yes' : 'no'],
    // A fresh task is served a null label on purpose, so its served severity is what it has to report.
    ['age severity', task.age_severity_label ?? task.age_severity],
    ['stage executor', task.stage_executor_presentation],
    ['claimed', task.claimed_at],
    ['completed', task.completed_at],
    ['updated', task.updated_at],
  ]
}

export function TaskDetails({ task }: { task: TaskRow }) {
  return <section aria-label="Details" className="cortex-task-board__panel">
    <SectionHeader title="Details" />
    <FactStrip size="compact">
      {facts(task).map(([label, value]) => <div className="cortex-task-board__fact" key={label}><span className="cortex-task-view__fact-label">{label}</span><span className="cortex-task-view__fact-value" data-missing={value ? undefined : ''}>{value ?? notRecorded}</span></div>)}
    </FactStrip>
  </section>
}
