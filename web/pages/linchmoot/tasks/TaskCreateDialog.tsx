import { useId, useRef, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { log, logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { Input, Select, Textarea } from '@/core/components/FormControls'
import { MessageDialog } from '@/core/components/MessageDialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { sendJson } from '@/core/runtime/useApiRows'
import { useLinchMootResponse, type ServedProject } from '../data/liveApi'
import { compactSeatName, type OnlineRoster } from '../data/rosterViews'
import { useTaskFilterOptions } from './readers/taskFilterOptionsReader'
import type { TaskRow } from './types'

const UNASSIGNED = '__unassigned__'
const DEFAULT_LANES = ['general', 'frontend', 'backend', 'platform', 'infrastructure', 'security', 'governance'] as const
const PRIORITY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => ({ value: String(level), label: `Priority ${level}` }))

interface TaskCreateDialogProps {
  initialProject: string | null
  projects: readonly ServedProject[]
  onCreated: (task: TaskRow) => void
  onClose: () => void
}

export function TaskCreateDialog({ initialProject, projects, onCreated, onClose }: TaskCreateDialogProps) {
  const [projectPath, setProjectPath] = useState(initialProject ?? projects[0]?.project_path ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [lane, setLane] = useState('general')
  const [priority, setPriority] = useState('4')
  const [ownerId, setOwnerId] = useState(UNASSIGNED)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const creating = useRef(false)
  const client = useQueryClient()
  const titleId = useId()
  const descriptionId = useId()

  const filterOptions = useTaskFilterOptions(projectPath || null)
  const roster = useLinchMootResponse<OnlineRoster>('agents', 'roster', { only_online: true, page_size: 100, page: 1 })
  const projectOptions = projects.map(project => ({ value: project.project_path, label: project.display_name ?? project.project_path }))
  const laneNames = [...new Set([...(filterOptions?.lanes ?? []), ...DEFAULT_LANES])]
  const laneOptions = laneNames.map(name => ({ value: name, label: name }))
  const activeAgents = (roster.data?.items ?? []).filter(seat => seat.lifecycle === 'active')
  const ownerOptions = [
    { value: UNASSIGNED, label: 'Unassigned (open)' },
    ...activeAgents.map(seat => ({
      value: seat.agent_id,
      label: [compactSeatName(seat, seat.name_project ?? null), seat.name_provider, seat.name_project].filter(Boolean).join(' · '),
    })),
  ]

  const canSubmit = Boolean(projectPath && title.trim() && !pending)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit || creating.current) return
    creating.current = true
    setPending(true)
    setError('')
    try {
      const result = await sendJson<{ ok: boolean; task_id: number; task: TaskRow }>('/api/linchmoot/tasks/demo-create', {
        project_path: projectPath,
        title: title.trim(),
        description: description.trim() || title.trim(),
        lane,
        priority: Number(priority),
        owner_id: ownerId === UNASSIGNED ? null : ownerId,
      })
      if (!result.ok || !result.task) throw new Error('LinchMoot did not confirm task creation.')
      log(`Demo sandbox created task #${result.task_id}`, 'info')
      await client.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === 'api-response'
          && typeof queryKey[1] === 'string'
          && queryKey[1].startsWith('/upstream/linchmoot/api/linchmoot/tasks?'),
      })
      onCreated(result.task)
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'The task could not be created.'
      logError(new Error(message), { source: 'LinchMoot demo create task' })
      setError(message)
    } finally {
      creating.current = false
      setPending(false)
    }
  }

  function close() {
    if (!creating.current) onClose()
  }

  return <MessageDialog open title="New task" onClose={close}>
    <form className="cortex-respond__form" onSubmit={event => void submit(event)}>
      <RecessedWell tone="frost">Creates a local demo task in browser session state until page refresh.</RecessedWell>
      <div className="cortex-respond__field">
        <span className="cortex-field-label">Project</span>
        <Select label="Project" fitTrigger value={projectPath} options={projectOptions} disabled={pending || projectOptions.length === 0}
          onValueChange={setProjectPath} />
      </div>
      <div className="cortex-respond__field">
        <label className="cortex-field-label" htmlFor={titleId}>Title</label>
        <Input id={titleId} autoFocus value={title} disabled={pending} placeholder="Short, actionable task title"
          onChange={event => setTitle(event.target.value)} />
      </div>
      <div className="cortex-respond__recipient-fields">
        <div className="cortex-respond__field">
          <span className="cortex-field-label">Lane</span>
          <Select label="Lane" compact fitTrigger value={lane} options={laneOptions} disabled={pending} onValueChange={setLane} />
        </div>
        <div className="cortex-respond__field">
          <span className="cortex-field-label">Priority</span>
          <Select label="Priority" compact fitTrigger value={priority} options={PRIORITY_OPTIONS} disabled={pending} onValueChange={setPriority} />
        </div>
        <div className="cortex-respond__field">
          <span className="cortex-field-label">Assign to</span>
          <Select label="Assign to" compact fitTrigger value={ownerId} options={ownerOptions} disabled={pending} onValueChange={setOwnerId} />
        </div>
      </div>
      <div className="cortex-respond__field">
        <label className="cortex-field-label" htmlFor={descriptionId}>Specification</label>
        <Textarea id={descriptionId} rows={4} value={description} disabled={pending} placeholder="Acceptance criteria and context for the task"
          onChange={event => setDescription(event.target.value)} />
      </div>
      {error && <RecessedWell tone="critical" role="alert">{error}</RecessedWell>}
      <div className="cortex-respond__actions">
        <Button variant="quiet" size="small" disabled={pending} onClick={close}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={!canSubmit}>{pending ? 'Creating…' : 'Create task'}</Button>
      </div>
    </form>
  </MessageDialog>
}
