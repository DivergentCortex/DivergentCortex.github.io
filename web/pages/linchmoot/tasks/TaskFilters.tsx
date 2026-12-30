import { useId, useState } from 'react'
import { ChartNoAxesColumn, ChevronLeft, ChevronRight, ListChecks, Search } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { Input, Select } from '@/core/components/FormControls'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Well } from '@/core/components/Surface'
import { useTaskAttention } from './readers/taskAttentionReader'
import { useTaskFilterOptions } from './readers/taskFilterOptionsReader'
import { useTaskMatrix } from './readers/taskMatrixReader'
import { statusText } from './taskPresentation'
import type { ServedProject } from '../data/liveApi'
import type { TaskBoardLaneTotal, TaskListRequest, TaskListResponse } from './types'

interface TaskFiltersProps {
  request: TaskListRequest
  page: TaskListResponse | null
  projects: readonly ServedProject[]
  allShownTicked: boolean
  onRequest: (request: TaskListRequest) => void
  onTickShown: () => void
}

/** Operator attention counts that call for action carry the warning tone when the served value is not zero. */
const attentionCounts = new Set(['needs_attention', 'operator_action', 'blocked_rework'])
const allStatuses = '__all__'

function ServedTotal({ name, value, warn = false }: { name: string; value: number; warn?: boolean }) {
  return <RecessedWell tone={warn && value !== 0 ? 'warning' : 'quiet'}><span>{name}</span><strong>{value}</strong></RecessedWell>
}

function BoardLane({ lane }: { lane: TaskBoardLaneTotal }) {
  return <ServedTotal name={lane.board_lane} value={lane.task_count} />
}

/** The status filter, search and tick control of the list, with the served board lane and attention totals. */
export function TaskFilters({ request, page, projects, allShownTicked, onRequest, onTickShown }: TaskFiltersProps) {
  const [showBreakdown, setShowBreakdown] = useState(false)
  const breakdownId = useId()
  const project = request.project_path
  const projectOptions = projects.map(row => ({ value: row.project_path, label: row.display_name ?? row.project_path }))
  const statusOptions = [{ value: allStatuses, label: 'All statuses' }, ...(useTaskFilterOptions(project)?.statuses ?? []).map(status => ({ value: status, label: statusText(status) }))]
  const lanes = useTaskMatrix(project)?.items ?? null
  const attention = Object.entries(useTaskAttention(project)?.counts ?? {})
  return <>
    <Well className="cortex-task-view__filters">
      <Select compact fitTrigger label="Project" placeholder="Select project" options={projectOptions} value={project ?? ''}
        onValueChange={project_path => onRequest({ ...request, project_path, status: null, page: 1 })} />
      <Select compact fitTrigger label="Task status" options={statusOptions} value={request.status ?? allStatuses}
        onValueChange={status => onRequest({ ...request, status: status === allStatuses ? null : status, page: 1 })} />
      <Well className="cortex-task-view__search">
        <Search aria-hidden="true" size={15} className="cortex-task-view__search-mark" />
        <Input id="linchmoot-task-search" compact value={request.query} onChange={event => onRequest({ ...request, query: event.target.value, page: 1 })} placeholder="#id, title or owner" aria-label="Search tasks" />
      </Well>
      <Button variant="secondary" size="small" iconOnly aria-pressed={allShownTicked} disabled={!page?.items.length}
        aria-label={allShownTicked ? 'Clear shown tasks' : 'Select shown tasks'}
        title={allShownTicked ? 'Clear shown tasks' : 'Select shown tasks'} onClick={onTickShown}><ListChecks size={16} aria-hidden="true" /></Button>
    </Well>
    <div className="cortex-task-view__totals">
      {attention.filter(([name]) => attentionCounts.has(name)).map(([name, value]) =>
        <ServedTotal key={name} name={name.replaceAll('_', ' ')} value={value} warn />)}
      <Button variant="secondary" size="small" aria-expanded={showBreakdown} aria-controls={breakdownId}
        onClick={() => setShowBreakdown(previous => !previous)}><ChartNoAxesColumn size={15} aria-hidden="true" /> Breakdown</Button>
      {page !== null && <nav className="cortex-task-view__pager" aria-label="Task pages">
        {page.page > 1 && <Button variant="secondary" size="small" iconOnly aria-label="Previous page" title="Previous page"
          onClick={() => onRequest({ ...request, page: page.page - 1 })}><ChevronLeft size={16} aria-hidden="true" /></Button>}
        <RecessedWell tone="frost">{page.total.toLocaleString()} tasks · Page {page.page}</RecessedWell>
        {page.next_page != null && <Button variant="secondary" size="small" iconOnly aria-label="Next page" title="Next page"
          onClick={() => onRequest({ ...request, page: page.next_page ?? undefined })}><ChevronRight size={16} aria-hidden="true" /></Button>}
      </nav>}
    </div>
    <div id={breakdownId} hidden={!showBreakdown}>
      {showBreakdown && <Well className="cortex-task-view__totals" aria-label="Task totals breakdown">
        {lanes?.map(lane => <BoardLane key={lane.board_lane} lane={lane} />)}
        {lanes === null && <RecessedWell>Lane totals not reported</RecessedWell>}
        {attention.filter(([name]) => !attentionCounts.has(name)).map(([name, value]) =>
          <ServedTotal key={name} name={name.replaceAll('_', ' ')} value={value} />)}
      </Well>}
    </div>
  </>
}
