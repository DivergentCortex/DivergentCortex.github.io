import { useState, type CSSProperties } from 'react'
import { StatusIcon, type StatusKey } from '../../../../../foundation/frontend/src/core/components/animated-icons/visage-icon-set-attempt-4/VisageIcons'
import { TaskEfficiency } from './TaskEfficiency'
import { projectColor } from '../threads/threadAppearance'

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
  priority: string | number | null
  target_phase: string | null
  artifact_path: string | null
  needs_operator: boolean | null
  last_activity_age: string | null
  revision_seq: number | null
  stage_executor_id: string | null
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
const statusIcons: Record<string, StatusKey> = { open: 'queued', claimed: 'starting', in_progress: 'working', review: 'reviewing', reviewing: 'reviewing', resolved: 'completed', rework: 'rework', deferred: 'paused', invalid: 'blocked' }

export function TaskBoard({ tasks, performance, onOpen }: { tasks: readonly TaskRow[]; performance: Parameters<typeof TaskEfficiency>[0]['items']; onOpen: (task: TaskRow) => void }) {
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'tasks' | 'efficiency'>('tasks')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set())
  const visible = tasks.filter(task => (status === 'all' || task.status === status) && (String(task.task_id).includes(query) || task.title.toLowerCase().includes(query.toLowerCase()) || (task.owner_id ?? '').toLowerCase().includes(query.toLowerCase())))
  return <>
    <div className="synapse-task-toolbar">
      <div className="cortex-radio-group" data-segmented="true" aria-label="Tasks view">
        {(['tasks', 'efficiency'] as const).map(item => <label className="cortex-choice" key={item}><button className="cortex-radio" type="button" role="radio" aria-checked={view === item} data-state={view === item ? 'checked' : 'unchecked'} onClick={() => setView(item)} /><span>{item === 'tasks' ? 'Tasks' : 'Efficiency'}</span></label>)}
      </div>
      {view === 'tasks' && <>
      <input className="cortex-input" data-compact="true" placeholder="#id, title or owner" aria-label="Search tasks" value={query} onChange={event => setQuery(event.target.value)} />
      <select className="cortex-select" data-compact="true" aria-label="Task status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All statuses</option>{[...new Set(tasks.map(task => task.status))].map(value => <option key={value} value={value}>{value}</option>)}</select>
      {selected.size > 0 && <button type="button" className="cortex-chip-bar__chip" onClick={() => setSelected(new Set())}>Clear selected · {selected.size}</button>}
      </>}
    </div>
    {view === 'efficiency' ? <TaskEfficiency items={performance} /> : <div className="cortex-task-board" aria-label="Tasks">
      <div className="cortex-task-board__columns" aria-hidden="true"><span /><span>Task</span><span>Status</span><span>Project</span><span>Owner</span><span>Activity</span></div>
      {visible.length === 0 && <p>No matching tasks in this capture.</p>}
      {visible.map(task => <article className="cortex-row cortex-metric-list__row cortex-task-board__row" data-plain="" key={task.task_id}
        data-selected={selected.has(task.task_id)} style={{ '--task-status': statusTokens[task.status] ?? 'var(--cortex-steel-bright)', '--row-hue': projectColor(task.project_path.split('/').filter(Boolean).at(-1) ?? null) } as CSSProperties}>
        <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-task-board__face">
          <button type="button" className="cortex-select-box" aria-label={'Select task ' + task.task_id} data-state={selected.has(task.task_id) ? 'staged' : 'empty'} aria-pressed={selected.has(task.task_id)} onClick={() => setSelected(previous => { const next = new Set(previous); if (next.has(task.task_id)) next.delete(task.task_id); else next.add(task.task_id); return next })} />
          <div role="button" tabIndex={0} className="cortex-task-board__open" onClick={() => onOpen(task)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(task) } }}>
            <span className="cortex-task-board__identity"><span className="cortex-task-board__id">#{task.task_id}</span><span className="cortex-task-board__title">{task.title}</span><span className="synapse-task-context">{task.priority != null && <span className="cortex-tag" data-tone="violet">Priority {task.priority}</span>}{task.lane && <span className="cortex-tag" data-tone="frost">{task.lane}</span>}{task.milestone && <span className="cortex-tag">{task.milestone}</span>}{task.needs_operator && <span className="cortex-tag" data-tone="warning">Needs operator</span>}</span></span>
            <span className="cortex-task-board__cell" data-label="Status" style={{ '--cell-tone': statusTokens[task.status] ?? 'var(--cortex-steel-bright)' } as CSSProperties}>{statusIcons[task.status] && <StatusIcon status={statusIcons[task.status]} />} {task.status}</span>
            <span className="cortex-task-board__cell" data-label="Project" title={task.project_path} style={{ '--cell-tone': projectColor(task.project_path.split('/').filter(Boolean).at(-1) ?? null) } as CSSProperties}>{task.project_path.split('/').filter(Boolean).at(-1)}</span>
            <span className="cortex-task-board__cell" data-label="Owner">{task.owner_id ?? 'Not reported'}</span>
            <span className="cortex-task-board__cell cortex-task-board__activity" data-label="Activity">{task.last_activity_age ?? task.updated_age ?? 'Not reported'}<span className="cortex-task-board__chevron">›</span></span>
          </div>
        </div></div>
      </article>)}
    </div>}
  </>
}
