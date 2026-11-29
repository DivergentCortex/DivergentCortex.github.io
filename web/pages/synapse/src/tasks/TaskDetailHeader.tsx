import type { CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import type { TaskRow } from './types'
import { statusText } from './taskPresentation'

interface TaskDetailHeaderProps {
  task: TaskRow
  project_tone: string
  revision: string
  onBack: () => void
  onStep: (direction: 'previous' | 'next') => void
}

const chevron = (path: string) => <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}><path d={path} /></svg>

/** The mockup's task header: back, identity flags, title and previous or next task. */
export function TaskDetailHeader({ task, project_tone, revision, onBack, onStep }: TaskDetailHeaderProps) {
  return <div className="cortex-task-view__detail-head">
    <div className="cortex-task-view__detail-main">
      <Button variant="quiet" size="small" onClick={onBack} title="Back to all tasks (Esc)">All tasks</Button>
      <div className="cortex-task-view__meta">
        <span className="cortex-task-view__meta-id">#{task.task_id}</span>
        <span className="cortex-task-board__flag" data-status={task.status} style={{ '--cell-tone': 'var(--status-tone)' } as CSSProperties}>{statusText(task.status)}</span>
        <span className="cortex-task-board__flag" title={task.project_path} style={{ '--cell-tone': project_tone } as CSSProperties}>{task.project_name ?? task.project_path}</span>
        <span className="cortex-tag">lane {task.lane ?? 'none'}</span>
        <span className="cortex-tag">milestone {task.milestone ?? 'unassigned'}</span>
        <span className="cortex-tag" data-tone="violet" title="Current specification revision">spec {revision}</span>
        {task.needs_operator && <span className="cortex-task-board__flag" style={{ '--cell-tone': 'var(--cortex-status-critical-bright)' } as CSSProperties}>operator action</span>}
        {task.age_severity_label && <span className="cortex-task-board__flag" data-severity={task.age_severity} title={`Age severity: ${task.age_severity_label}`}>{task.age_severity_label}</span>}
      </div>
      <h2 className="cortex-task-view__title">{task.title}</h2>
    </div>
    <div className="cortex-task-view__nav">
      <Button variant="quiet" size="small" iconOnly onClick={() => onStep('previous')} title="Previous task (left arrow)" aria-label="Previous task">{chevron('M15 6l-6 6 6 6')}</Button>
      <Button variant="quiet" size="small" iconOnly onClick={() => onStep('next')} title="Next task (right arrow)" aria-label="Next task">{chevron('M9 6l6 6-6 6')}</Button>
    </div>
  </div>
}
