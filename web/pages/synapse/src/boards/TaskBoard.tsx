import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import '../styles/tasks.css'
import { TaskActionBar } from '../tasks/TaskActionBar'
import { TaskActionDialog } from '../tasks/TaskActionDialog'
import { TaskDetailView } from '../tasks/TaskDetailView'
import { TaskEfficiencyView } from '../tasks/TaskEfficiencyView'
import { TaskFilters } from '../tasks/TaskFilters'
import { TaskListRow } from '../tasks/TaskListRow'
import { projectNameOf } from '../tasks/projectName'
import { readAgentRoster } from '../tasks/readers/agentRosterReader'
import { readTaskDetail } from '../tasks/readers/taskDetailReader'
import { readTaskList } from '../tasks/readers/taskListReader'
import { taskLabels } from '../tasks/taskPresentation'
import type { TaskListRequest } from '../tasks/types'
import { useEscapeLayer } from '../tasks/useEscapeLayer'
import { useShowcaseTasks, type TaskActionInput, type TaskActionMode } from '../tasks/useShowcaseTasks'

export type { TaskRow } from '../tasks/types'

type View = 'tasks' | 'efficiency'
const views: readonly (readonly [View, string])[] = [['tasks', 'Tasks'], ['efficiency', 'Efficiency']]
const everyTask: TaskListRequest = { status: null, project_path: null, query: '' }
const listedSelection = 6

function isTextEntry(target: EventTarget): boolean {
  return target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** The Tasks overlay: list, filters, selection, efficiency, task detail and the showcase task actions. */
export function TaskBoard({ initialTaskId }: { initialTaskId: number | null }) {
  const [view, setView] = useState<View>('tasks')
  const [selectedId, setSelectedId] = useState<number | null>(initialTaskId)
  const [request, setRequest] = useState<TaskListRequest>(everyTask)
  const [ticked, setTicked] = useState<ReadonlySet<number>>(() => new Set())
  const [action, setAction] = useState<TaskActionMode | null>(null)
  const [result, setResult] = useState('')
  const showcase = useShowcaseTasks()
  const root = useRef<HTMLDivElement>(null)

  const response = readTaskList(request)
  const shown = response.items.flatMap(task => showcase.apply(task) ?? [])
  const known = new Map(readTaskList(everyTask).items.flatMap(task => showcase.apply(task) ?? []).map(task => [task.task_id, task]))
  const selected = selectedId === null ? null : known.get(selectedId) ?? null
  const order = shown.map(task => task.task_id)
  const selection: readonly number[] = selected ? [selected.task_id] : [...ticked].filter(id => known.has(id))
  const allShownTicked = shown.length > 0 && shown.every(task => ticked.has(task.task_id))

  useEffect(() => { if (selectedId !== null) root.current?.focus({ preventScroll: true }) }, [selectedId])
  useEscapeLayer(selected !== null && action === null, () => { setSelectedId(null); setResult('') })

  function open(task_id: number) { setSelectedId(task_id); setResult('') }
  function step(direction: 'previous' | 'next') {
    const index = selectedId === null ? -1 : order.indexOf(selectedId)
    if (index < 0) return
    const offset = direction === 'next' ? 1 : order.length - 1
    setSelectedId(order[(index + offset) % order.length])
    setResult('')
  }
  function toggle(task_id: number) {
    setTicked(previous => { const next = new Set(previous); if (next.has(task_id)) next.delete(task_id); else next.add(task_id); return next })
    setResult('')
  }
  function tickShown() {
    setTicked(previous => {
      const next = new Set(previous)
      for (const task of shown) { if (allShownTicked) next.delete(task.task_id); else next.add(task.task_id) }
      return next
    })
    setResult('')
  }
  function perform(input: TaskActionInput) {
    setResult(showcase.perform(input, known))
    setTicked(new Set())
    setAction(null)
    if (input.mode === 'remove') setSelectedId(null)
  }
  function showProject(project_path: string) {
    setRequest({ ...everyTask, project_path })
    setView('tasks')
    setResult('')
  }
  function onDetailKey(event: KeyboardEvent<HTMLDivElement>) {
    if (isTextEntry(event.target) || action !== null) return
    if (event.key === 'ArrowLeft') { event.preventDefault(); step('previous') }
    if (event.key === 'ArrowRight') { event.preventDefault(); step('next') }
  }

  const selectionLine = selected
    ? `#${selected.task_id} · ${selected.owner_id ?? 'unassigned'}`
    : `${selection.length} selected: ${selection.slice(0, listedSelection).map(id => `#${id}`).join(' ')}${selection.length > listedSelection ? ' and more' : ''}`
  const assignees = readAgentRoster().items.filter(agent => selected !== null && agent.project_path === selected.project_path)
  const detail = selected ? readTaskDetail(selected.task_id) : null
  const position = selectedId !== null && order.includes(selectedId) ? `${order.indexOf(selectedId) + 1} / ${order.length}` : ''
  const showingTasks = selected !== null || view === 'tasks'

  return <div ref={root} className="synapse-tasks" tabIndex={-1} onKeyDown={selected ? onDetailKey : undefined}>
    {selected === null && <div className="synapse-tasks__bar">
      <div role="radiogroup" aria-label="Tasks view" data-segmented="true" className="cortex-radio-group">
        {views.map(([id, label]) => <label className="cortex-choice" key={id}>
          <button type="button" role="radio" className="cortex-radio" data-state={view === id ? 'checked' : 'unchecked'} aria-checked={view === id} onClick={() => { setView(id); setResult('') }}><span className="cortex-radio__indicator" /></button><span>{label}</span>
        </label>)}
      </div>
    </div>}
    {selected !== null && <TaskDetailView task={selected} detail={detail} showcase={showcase} project_name={projectNameOf(selected.project_path)} position={position}
      onBack={() => { setSelectedId(null); setResult('') }} onStep={step}
      onRevise={edit => setResult(showcase.reviseSpecification(selected.task_id, edit))} onSaveMeta={(lane, milestone) => setResult(showcase.saveMeta(selected.task_id, lane, milestone))} />}
    {selected === null && view === 'efficiency' && <div className="synapse-tasks__scroll"><TaskEfficiencyView onShowProject={showProject} /></div>}
    {selected === null && view === 'tasks' && <>
      <TaskFilters request={request} page={response} allShownTicked={allShownTicked} onRequest={setRequest} onTickShown={tickShown} />
      {request.project_path !== null && <button type="button" className="cortex-chip-bar__chip synapse-tasks__result" onClick={() => setRequest({ ...request, project_path: null })}>project · {projectNameOf(request.project_path) ?? request.project_path} ×</button>}
      <div className="synapse-tasks__scroll">
        <div className="cortex-task-board" aria-label="Tasks">
          <div className="cortex-task-board__columns" aria-hidden="true"><span /><span>{taskLabels.task}</span><span>{taskLabels.status}</span><span>{taskLabels.project}</span><span>{taskLabels.owner}</span><span>{taskLabels.activity}</span></div>
          {shown.length === 0 && <span className="cortex-metric-pill cortex-tone--quiet">{taskLabels.no_matches}</span>}
          {shown.map(task => <TaskListRow key={task.task_id} task={task} project_name={projectNameOf(task.project_path)} selected={ticked.has(task.task_id)} onToggle={() => toggle(task.task_id)} onOpen={() => open(task.task_id)} />)}
        </div>
      </div>
    </>}
    {showingTasks && <TaskActionBar selectionLine={selectionLine} selectionCount={selection.length} detail={selected !== null} result={action === null ? result : ''} onAction={setAction} onClear={() => { setTicked(new Set()); setResult('') }} />}
    {action !== null && <TaskActionDialog mode={action} ids={selection} selectionLine={selectionLine} assignees={assignees} onApply={perform} onClose={() => setAction(null)} />}
  </div>
}
