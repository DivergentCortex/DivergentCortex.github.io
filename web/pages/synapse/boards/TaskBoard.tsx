import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@/core/components/Button'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { RecessedWell } from '@/core/components/RecessedWell'
import { RadioGroup, type RadioOption } from '../controls/RadioGroup'
import { TaskCreateDialog } from '../tasks/TaskCreateDialog'
import { TaskDetailView } from '../tasks/TaskDetailView'
import { TaskEfficiencyView } from '../tasks/TaskEfficiencyView'
import { TaskFilters } from '../tasks/TaskFilters'
import { TaskListRow } from '../tasks/TaskListRow'
import { useTaskDetail } from '../tasks/readers/taskDetailReader'
import { useTaskList } from '../tasks/readers/taskListReader'
import { taskLabels } from '../tasks/taskPresentation'
import type { TaskListRequest, TaskRow } from '../tasks/types'
import { useModalHistory } from '@/core/runtime/modalHistory'
import { useProjectRegistry } from '../data/liveApi'
import '@/core/components/TaskBoard.css'

export type { TaskRow } from '../tasks/types'

type View = 'tasks' | 'efficiency'
const views: readonly RadioOption<View>[] = [{ id: 'tasks', label: 'Tasks' }, { id: 'efficiency', label: 'Efficiency' }]
/** An initial scope comes from a supplied task or the live registry. */
const initialRequest: TaskListRequest = { status: null, project_path: null, query: '' }

function isTextEntry(target: EventTarget): boolean {
  return target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** The Tasks overlay: list, filters, selection, efficiency and live task detail. */
export function TaskBoard({ initialTask, onExit, revisionDraft, onRevisionSaved }: { initialTask: TaskRow | null; onExit: () => void; revisionDraft?: string; onRevisionSaved?: () => void }) {
  const [view, setView] = useState<View>('tasks')
  const [creating, setCreating] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(initialTask?.task_id ?? null)
  const [selection, setSelection] = useState<TaskListRequest>(() => initialTask ? { ...initialRequest, project_path: initialTask.project_path } : initialRequest)
  const [ticked, setTicked] = useState<ReadonlySet<number>>(() => new Set())
  const root = useRef<HTMLDivElement>(null)

  const registry = useProjectRegistry()
  const projects = registry.data?.projects ?? []
  const request = { ...selection, project_path: selection.project_path ?? registry.data?.active_project ?? projects[0]?.project_path ?? null }
  const projectName = projects.find(project => project.project_path === request.project_path)?.display_name
  const { response, reason } = useTaskList(request, view === 'tasks')
  const shown = response?.items ?? []
  const selected = shown.find(task => task.task_id === selectedId) ?? (initialTask?.task_id === selectedId ? initialTask : null)
  const order = shown.map(task => task.task_id)
  const canStep = selectedId !== null && order.length > 1 && order.includes(selectedId)
  const selectionCount = shown.filter(task => ticked.has(task.task_id)).length
  const allShownTicked = shown.length > 0 && shown.every(task => ticked.has(task.task_id))

  useEffect(() => { if (selectedId !== null) root.current?.focus({ preventScroll: true }) }, [selectedId])
  function goBack() {
    if (initialTask) onExit()
    else setSelectedId(null)
  }
  useModalHistory(selected !== null && !initialTask ? 1 : 0, goBack)

  function step(direction: 'previous' | 'next') {
    const index = selectedId === null ? -1 : order.indexOf(selectedId)
    if (index < 0) return
    const offset = direction === 'next' ? 1 : order.length - 1
    setSelectedId(order[(index + offset) % order.length])
  }
  function toggle(task_id: number) {
    setTicked(previous => { const next = new Set(previous); if (next.has(task_id)) next.delete(task_id); else next.add(task_id); return next })
  }
  function tickShown() {
    setTicked(previous => {
      const next = new Set(previous)
      for (const task of shown) { if (allShownTicked) next.delete(task.task_id); else next.add(task.task_id) }
      return next
    })
  }
  function showProject(project_path: string) {
    setSelection({ ...initialRequest, project_path })
    setView('tasks')
  }
  function onDetailKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!canStep || isTextEntry(event.target)) return
    if (event.key === 'ArrowLeft') { event.preventDefault(); step('previous') }
    if (event.key === 'ArrowRight') { event.preventDefault(); step('next') }
  }

  const detail = useTaskDetail(selected?.task_id ?? null, selected?.project_path ?? null)

  return <div ref={root} className="cortex-task-view" tabIndex={-1} onKeyDown={selected ? onDetailKey : undefined}>
    {selected === null && <div className="cortex-task-view__bar">
      <RadioGroup label="Tasks view" options={views} value={view} onChange={setView} />
      {import.meta.env.VITE_SHOWCASE && view === 'tasks' && <>
        <span className="cortex-task-view__spacer" />
        <Button variant="primary" size="small" onClick={() => setCreating(true)}>New task</Button>
      </>}
    </div>}
    {selected !== null && <TaskDetailView key={selected.task_id} task={detail ? { ...selected, ...detail.task } : selected} detail={detail}
      onBack={goBack} revisionDraft={revisionDraft} onRevisionSaved={onRevisionSaved} onStep={canStep ? step : undefined} />}
    {selected === null && view === 'efficiency' && <div className="cortex-task-view__scroll"><TaskEfficiencyView project_path={request.project_path} onShowProject={showProject} /></div>}
    {selected === null && view === 'tasks' && <>
      <TaskFilters request={request} page={response} projects={projects} allShownTicked={allShownTicked}
        onRequest={next => { setTicked(new Set()); setSelection(next) }} onTickShown={tickShown} />
      <div className="cortex-task-view__scroll">
        <div className="cortex-task-board" aria-label="Tasks">
          <div className="cortex-task-board__columns" aria-hidden="true"><span /><ColumnHeading>{taskLabels.task}</ColumnHeading><ColumnHeading>{taskLabels.status}</ColumnHeading><ColumnHeading>{taskLabels.project}</ColumnHeading><ColumnHeading>{taskLabels.owner}</ColumnHeading><ColumnHeading>{taskLabels.activity}</ColumnHeading></div>
          {response === null && <RecessedWell tone="quiet">{reason ?? registry.error ?? (registry.pending ? 'Loading projects…' : 'Select a project to see tasks.')}</RecessedWell>}
          {response !== null && shown.length === 0 && <RecessedWell tone="quiet">{taskLabels.no_matches}</RecessedWell>}
          {shown.map(task => <TaskListRow key={task.task_id} task={task}
            projectName={task.project_path === request.project_path ? projectName : undefined}
            selected={ticked.has(task.task_id)} onToggle={() => toggle(task.task_id)} onOpen={() => setSelectedId(task.task_id)} />)}
        </div>
      </div>
    </>}
    {selected === null && view === 'tasks' && selectionCount > 0 && <div className="cortex-task-action-bar">
      <div className="cortex-task-action-bar__buttons">
        <RecessedWell tone="frost">{selectionCount} selected</RecessedWell>
        <Button variant="quiet" size="small" onClick={() => setTicked(new Set())}>Clear selection</Button>
      </div>
    </div>}
    {creating && <TaskCreateDialog initialProject={request.project_path} projects={projects}
      onCreated={task => { setSelection({ ...initialRequest, project_path: task.project_path }); setCreating(false) }}
      onClose={() => setCreating(false)} />}
  </div>
}
