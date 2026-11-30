import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { RadioGroup, type RadioOption } from '../controls/RadioGroup'
import { TaskActionBar } from '../tasks/TaskActionBar'
import { TaskActionDialog } from '../tasks/TaskActionDialog'
import { TaskDetailView } from '../tasks/TaskDetailView'
import { TaskEfficiencyView } from '../tasks/TaskEfficiencyView'
import { TaskFilters } from '../tasks/TaskFilters'
import { TaskListRow } from '../tasks/TaskListRow'
import { readProjectAgents } from '../tasks/readers/agentRosterReader'
import { readTaskDetail } from '../tasks/readers/taskDetailReader'
import { readCapturedTaskRows, readTaskList } from '../tasks/readers/taskListReader'
import { readCapturedProjectPaths } from '../data/postApi'
import { taskLabels } from '../tasks/taskPresentation'
import type { TaskListRequest, TaskRow } from '../tasks/types'
import { useEscapeLayer } from '@/core/components/useEscapeLayer'
import { useShowcaseTasks, type TaskActionInput, type TaskActionMode } from '../tasks/useShowcaseTasks'

export type { TaskRow } from '../tasks/types'

type View = 'tasks' | 'efficiency'
const views: readonly RadioOption<View>[] = [{ id: 'tasks', label: 'Tasks' }, { id: 'efficiency', label: 'Efficiency' }]
/** The list opens on the first project the capture read, since the service serves task lists per project. */
const firstProject: TaskListRequest = { status: null, project_path: readCapturedProjectPaths()[0] ?? null, query: '' }
const listedSelection = 6

function isTextEntry(target: EventTarget): boolean {
  return target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** The Tasks overlay: list, filters, selection, efficiency, task detail and the showcase task actions. */
export function TaskBoard({ initialTask, onClose }: { initialTask: TaskRow | null; onClose: () => void }) {
  const [view, setView] = useState<View>('tasks')
  const [selectedId, setSelectedId] = useState<number | null>(initialTask?.task_id ?? null)
  const [request, setRequest] = useState<TaskListRequest>(() => initialTask ? { ...firstProject, project_path: initialTask.project_path } : firstProject)
  const [ticked, setTicked] = useState<ReadonlySet<number>>(() => new Set())
  const [action, setAction] = useState<TaskActionMode | null>(null)
  const [result, setResult] = useState('')
  const showcase = useShowcaseTasks()
  const root = useRef<HTMLDivElement>(null)

  const { response, reason } = readTaskList(request)
  const shown = (response?.items ?? []).flatMap(task => showcase.apply(task) ?? [])
  const reachable = [...readCapturedTaskRows(), ...(response?.items ?? []), ...(initialTask ? [initialTask] : [])]
  const known = new Map(reachable.flatMap(task => showcase.apply(task) ?? []).map(task => [task.task_id, task]))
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
    setRequest({ ...firstProject, project_path })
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
  const assignees = selected ? readProjectAgents(selected.project_path) : []
  const detail = selected ? readTaskDetail(selected.task_id, selected.project_path) : null
  const showingTasks = selected !== null || view === 'tasks'

  return <div ref={root} className="cortex-task-view" tabIndex={-1} onKeyDown={selected ? onDetailKey : undefined}>
    {selected === null && <div className="cortex-task-view__bar">
      <RadioGroup label="Tasks view" options={views} value={view} onChange={id => { setView(id); setResult('') }} />
    </div>}
    {selected !== null && <TaskDetailView task={selected} detail={detail} showcase={showcase}
      onBack={() => { setSelectedId(null); setResult('') }} onStep={step}
      onRevise={edit => setResult(showcase.reviseSpecification(selected.task_id, edit))} onSaveMeta={(lane, milestone) => setResult(showcase.saveMeta(selected.task_id, lane, milestone))} />}
    {selected === null && view === 'efficiency' && <div className="cortex-task-view__scroll"><TaskEfficiencyView project_path={request.project_path} onShowProject={showProject} /></div>}
    {selected === null && view === 'tasks' && <>
      <TaskFilters request={request} page={response} allShownTicked={allShownTicked} onRequest={setRequest} onTickShown={tickShown} />
      <div className="cortex-task-view__scroll">
        <div className="cortex-task-board" aria-label="Tasks">
          <div className="cortex-task-board__columns" aria-hidden="true"><span /><span>{taskLabels.task}</span><span>{taskLabels.status}</span><span>{taskLabels.project}</span><span>{taskLabels.owner}</span><span>{taskLabels.activity}</span></div>
          {response === null && <RecessedWell tone="quiet" title={reason ?? undefined}>{reason ?? taskLabels.no_response}</RecessedWell>}
          {response !== null && shown.length === 0 && <RecessedWell tone="quiet">{taskLabels.no_matches}</RecessedWell>}
          {shown.map(task => <TaskListRow key={task.task_id} task={task} selected={ticked.has(task.task_id)} onToggle={() => toggle(task.task_id)} onOpen={() => open(task.task_id)} />)}
        </div>
      </div>
    </>}
    {showingTasks && <TaskActionBar selectionLine={selectionLine} selectionCount={selection.length} detail={selected !== null} result={action === null ? result : ''} onAction={setAction} onClear={() => { setTicked(new Set()); setResult('') }} />}
    {action !== null && <TaskActionDialog mode={action} ids={selection} selectionLine={selectionLine} assignees={assignees} onApply={perform} onClose={() => setAction(null)} onEscapeDismiss={onClose} />}
  </div>
}
