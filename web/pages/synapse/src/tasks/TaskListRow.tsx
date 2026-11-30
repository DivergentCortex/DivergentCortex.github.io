import type { CSSProperties, KeyboardEvent } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { StatusIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { projectColor } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { ProviderName } from '../../../../../foundation/frontend/src/core/components/ProviderName'
import { SelectBox } from '../../../../../foundation/frontend/src/core/components/SelectBox'
import type { TaskRow } from './types'
import { statusGlyph, statusText, taskLabels } from './taskPresentation'

interface TaskListRowProps {
  task: TaskRow
  selected: boolean
  onToggle: () => void
  onOpen: () => void
}

function openOnKey(open: () => void) {
  return (event: KeyboardEvent<HTMLElement>) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) { event.preventDefault(); open() }
  }
}

/** One task of the list, with the mockup's select box, status, project, owner and activity cells. */
export function TaskListRow({ task, selected, onToggle, onOpen }: TaskListRowProps) {
  const glyph = statusGlyph(task.status)
  const idLabel = `#${task.task_id}`
  const projectTone = projectColor(task.project_name)
  const owner = task.owner_presentation?.display_name ?? task.owner_id
  const onKey = openOnKey(onOpen)
  return <article className="cortex-row cortex-metric-list__row cortex-task-board__row cortex-task-view__row" data-plain="" data-selected={selected} data-status={task.status}
    style={{ '--row-hue': projectTone } as CSSProperties}>
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-task-board__face">
      <SelectBox state={selected ? 'staged' : 'empty'} onToggle={onToggle} labels={{ empty: `Select task ${idLabel}`, staged: `Select task ${idLabel}`, done: `Select task ${idLabel}` }} />
      <div role="button" tabIndex={0} className="cortex-task-board__open" title={`Open task ${idLabel}`} onClick={onOpen} onKeyDown={onKey}>
        <span className="cortex-task-board__identity"><span className="cortex-task-board__id">{idLabel}</span><span className="cortex-task-board__title">{task.title}</span></span>
        <span className="cortex-task-board__cell cortex-task-view__status" data-label={taskLabels.status} aria-label={statusText(task.status)} title={statusText(task.status)}>{glyph && <StatusIcon status={glyph} />}<span>{statusText(task.status)}</span></span>
        <span className="cortex-task-board__cell" data-label={taskLabels.project} title={task.project_path} style={{ '--cell-tone': projectTone } as CSSProperties}>{task.project_name ?? task.project_path}</span>
        <span className="cortex-task-board__cell cortex-task-view__owner" data-label={taskLabels.owner} data-unassigned={owner ? undefined : ''}>{owner ? <ProviderName provider={task.owner_presentation?.provider}>{owner}</ProviderName> : 'unassigned'}</span>
        <span className="cortex-task-board__cell cortex-task-board__activity" data-label={taskLabels.activity}>{task.last_activity_age}<span className="cortex-task-board__chevron" aria-hidden="true">›</span></span>
      </div>
      <div className="cortex-task-board__context" role="button" tabIndex={0} aria-label={`Open task ${idLabel} context`} onClick={onOpen} onKeyDown={onKey}>
        <RecessedWell tone="violet">Priority {task.priority}</RecessedWell>
        {task.lane && <RecessedWell tone="frost">{task.lane}</RecessedWell>}
        {task.milestone && <RecessedWell>{task.milestone}</RecessedWell>}
        {task.needs_operator && <span className="cortex-task-board__flag" data-tone="critical">operator action</span>}
        {task.age_severity_label && <span className="cortex-task-board__flag" data-severity={task.age_severity} title={`Age severity: ${task.age_severity_label}`}>{task.age_severity_label}</span>}
        {task.review_attempts !== 0 && <span className="cortex-task-board__flag">review attempts {task.review_attempts}</span>}
      </div>
    </div></div>
  </article>
}
