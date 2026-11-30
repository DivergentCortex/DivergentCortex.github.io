import { useState } from 'react'
import { FactStrip } from '@/core/layout/FactStrip'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Input, Select } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { readTaskLanes } from './readers/taskLanesReader'
import type { TaskRow } from './types'

/** Radix Select reserves the empty value, so the no-lane choice carries its own key. */
const NO_LANE = '__none'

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
    ['milestone', task.milestone],
    ['roadmap milestone', task.roadmap_milestone],
    ['target phase', task.target_phase],
    ['artifact', task.artifact_path],
    ['needs operator', task.needs_operator ? 'yes' : 'no'],
    ['age severity', task.age_severity_label],
    ['stage executor', task.stage_executor_presentation],
    ['claimed', task.claimed_at],
    ['completed', task.completed_at],
    ['updated', task.updated_at],
  ]
}

interface TaskDetailsProps {
  task: TaskRow
  onSaveMeta: (lane: string, milestone: string) => void
}

/** The task's served fields; editing the lane and milestone is a showcase action that creates no revision. */
export function TaskDetails({ task, onSaveMeta }: TaskDetailsProps) {
  const [draft, setDraft] = useState<{ lane: string; milestone: string } | null>(null)
  const lanes = readTaskLanes(task.project_path)?.lanes ?? []
  const laneChoices = task.lane && !lanes.includes(task.lane) ? [task.lane, ...lanes] : lanes
  return <section aria-label="Details" className="cortex-task-board__panel">
    <div className="cortex-task-view__section-bar">
      <span className="cortex-task-view__section-label">Details</span>
      <span className="cortex-task-view__spacer" />
      {!draft && <Button variant="quiet" size="small" onClick={() => setDraft({ lane: task.lane ?? '', milestone: task.milestone ?? '' })} title="Lane and milestone. Does not create a specification revision.">Lane &amp; milestone</Button>}
    </div>
    {draft && <div className="cortex-task-view__edit-grid">
      <label className="cortex-task-view__edit-field">lane<Select compact label="lane" value={draft.lane || NO_LANE} onValueChange={value => setDraft({ ...draft, lane: value === NO_LANE ? '' : value })}
        options={[{ value: NO_LANE, label: 'none' }, ...laneChoices.map(lane => ({ value: lane, label: lane }))]} /></label>
      <label className="cortex-task-view__edit-field">milestone<Input compact value={draft.milestone} onChange={event => setDraft({ ...draft, milestone: event.target.value })} /></label>
      <Button variant="quiet" size="small" onClick={() => setDraft(null)}>Cancel</Button>
      <Button variant="primary" size="small" onClick={() => { onSaveMeta(draft.lane, draft.milestone.trim()); setDraft(null) }} title="Saves without creating a revision">Save</Button>
    </div>}
    <FactStrip size="compact">
      {facts(task).map(([label, value]) => <div className="cortex-task-board__fact" key={label}><span className="cortex-task-view__fact-label">{label}</span><span className="cortex-task-view__fact-value" data-missing={value ? undefined : ''}>{value ?? notRecorded}</span></div>)}
    </FactStrip>
  </section>
}
