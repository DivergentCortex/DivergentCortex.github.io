import type { CSSProperties } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Button } from '@/core/components/Button'
import { projectColor } from '@/core/components/ProjectMark'
import type { TaskRow } from './types'
import { statusText } from './taskPresentation'

interface TaskDetailHeaderProps {
  task: TaskRow
  revision: string
  onBack: () => void
  onStep?: (direction: 'previous' | 'next') => void
}

const chevron = (path: string) => <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="cortex-task-view__chevron"><path d={path} /></svg>

/** The mockup's task header: back, identity flags, title and previous or next task. */
export function TaskDetailHeader({ task, revision, onBack, onStep }: TaskDetailHeaderProps) {
  const project = task.project_name ?? task.project_path
  return <div className="cortex-task-view__detail-head">
    <div className="cortex-task-view__detail-main">
      <Button variant="quiet" size="small" onClick={onBack} title="Back to all tasks (Esc)">All tasks</Button>
      <div className="cortex-task-view__meta">
        <span className="cortex-task-view__meta-id">#{task.task_id}</span>
        <span className="cortex-task-board__flag cortex-task-view__status" data-status={task.status}>{statusText(task.status)}</span>
        <span className="cortex-task-board__flag" title={task.project_path} style={{ '--cell-tone': projectColor(project) } as CSSProperties}>{project}</span>
        <RecessedWell>lane {task.lane ?? 'none'}</RecessedWell>
        <RecessedWell title="Revision, work receipts and verdicts recorded on this task">ledger {task.execution_milestone ?? 'not recorded'}</RecessedWell>
        <RecessedWell tone="violet" title="Current specification revision">spec {revision}</RecessedWell>
        {task.needs_operator && <span className="cortex-task-board__flag" data-tone="critical">operator action</span>}
        {task.age_severity_label && <span className="cortex-task-board__flag" data-severity={task.age_severity} title={`Age severity: ${task.age_severity_label}`}>{task.age_severity_label}</span>}
      </div>
      <h2 className="cortex-task-view__title">{task.title}</h2>
    </div>
    {onStep && <div className="cortex-task-view__nav">
      <Button variant="quiet" size="small" iconOnly onClick={() => onStep('previous')} title="Previous task (left arrow)" aria-label="Previous task">{chevron('M15 6l-6 6 6 6')}</Button>
      <Button variant="quiet" size="small" iconOnly onClick={() => onStep('next')} title="Next task (right arrow)" aria-label="Next task">{chevron('M9 6l6 6-6 6')}</Button>
    </div>}
  </div>
}
