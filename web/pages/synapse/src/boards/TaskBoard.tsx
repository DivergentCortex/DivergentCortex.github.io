import { useState, type CSSProperties } from 'react'

export interface TaskRow {
  task_id: number
  title: string
  status: string
  owner_id: string | null
  project_path: string
  updated_age: string | null
  description: string | null
  lane: string | null
  milestone: string | null
}

const statusTokens: Record<string, string> = {
  open: 'var(--cortex-steel-bright)',
  claimed: 'var(--cortex-threshold-bloom)',
  in_progress: 'var(--cortex-threshold-luminous)',
  review: 'var(--cortex-data-frost)',
  reviewing: 'var(--cortex-data-frost)',
  documentation: 'var(--cortex-steel-bright)',
  resolved: 'var(--cortex-status-ok)',
  rework: 'var(--cortex-status-warning)',
  invalid: 'var(--cortex-status-critical)',
}

export function TaskBoard({ tasks, onOpen }: { tasks: readonly TaskRow[]; onOpen: (task: TaskRow) => void }) {
  const [query, setQuery] = useState('')
  const visible = tasks.filter(task => String(task.task_id).includes(query) || task.title.toLowerCase().includes(query.toLowerCase()) || (task.owner_id ?? '').toLowerCase().includes(query.toLowerCase()))
  return <>
    <div className="synapse-task-toolbar">
      <div className="cortex-radio-group" data-segmented="true" aria-label="Tasks view">
        <label className="cortex-choice"><button className="cortex-radio" type="button" role="radio" aria-checked="true" data-state="checked" /><span>Tasks</span></label>
        <label className="cortex-choice"><button className="cortex-radio" type="button" role="radio" aria-checked="false" disabled /><span>Efficiency</span></label>
      </div>
      <input className="cortex-input" data-compact="true" placeholder="#id, title or owner" aria-label="Search tasks" value={query} onChange={event => setQuery(event.target.value)} />
    </div>
    <div className="cortex-task-board" aria-label="Tasks">
      <div className="cortex-task-board__columns" aria-hidden="true"><span /><span>Task</span><span>Status</span><span>Project</span><span>Owner</span><span>Activity</span></div>
      {visible.length === 0 && <p>No matching tasks in this capture.</p>}
      {visible.map(task => <article className="cortex-row cortex-metric-list__row cortex-task-board__row" data-plain="" key={task.task_id}
        style={{ '--task-status': statusTokens[task.status] ?? 'var(--cortex-steel-bright)' } as CSSProperties}>
        <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-task-board__face">
          <button type="button" className="cortex-select-box" aria-label={'Select task ' + task.task_id} disabled />
          <div role="button" tabIndex={0} className="cortex-task-board__open" onClick={() => onOpen(task)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(task) } }}>
            <span className="cortex-task-board__identity"><span className="cortex-task-board__id">#{task.task_id}</span><span className="cortex-task-board__title">{task.title}</span></span>
            <span className="cortex-task-board__cell" data-label="Status" style={{ '--cell-tone': statusTokens[task.status] ?? 'var(--cortex-steel-bright)' } as CSSProperties}>{task.status}</span>
            <span className="cortex-task-board__cell" data-label="Project">{task.project_path}</span>
            <span className="cortex-task-board__cell" data-label="Owner">{task.owner_id ?? 'Not reported'}</span>
            <span className="cortex-task-board__cell cortex-task-board__activity" data-label="Activity">{task.updated_age ?? 'Not reported'}<span className="cortex-task-board__chevron">›</span></span>
          </div>
        </div></div>
      </article>)}
    </div>
  </>
}
