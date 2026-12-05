import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Input } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Well } from '../../../../../foundation/frontend/src/core/components/Surface'
import { RadioGroup, type RadioOption } from '../controls/RadioGroup'
import { readTaskAttention } from './readers/taskAttentionReader'
import { readTaskFilterOptions } from './readers/taskFilterOptionsReader'
import { readTaskListProjects } from './readers/taskListReader'
import { readTaskMatrix } from './readers/taskMatrixReader'
import { statusText } from './taskPresentation'
import { readProjectDisplayName } from '../data/postApi'
import type { TaskBoardLaneTotal, TaskListRequest, TaskListResponse } from './types'

interface TaskFiltersProps {
  request: TaskListRequest
  page: Pick<TaskListResponse, 'page' | 'page_size' | 'total'> | null
  allShownTicked: boolean
  onRequest: (request: TaskListRequest) => void
  onTickShown: () => void
}

/** Operator attention counts that call for action carry the warning tone when the served value is not zero. */
const attentionCounts = new Set(['needs_attention', 'operator_action', 'blocked_rework'])

function ServedTotal({ name, value, warn = false }: { name: string; value: number; warn?: boolean }) {
  return <RecessedWell tone={warn && value !== 0 ? 'warning' : 'quiet'} title="Total as served">{name} · {value}</RecessedWell>
}

function BoardLane({ lane }: { lane: TaskBoardLaneTotal }) {
  return <ServedTotal name={lane.board_lane} value={lane.task_count} />
}

/** The status filter, search and tick control of the list, with the served board lane and attention totals. */
export function TaskFilters({ request, page, allShownTicked, onRequest, onTickShown }: TaskFiltersProps) {
  const project = request.project_path
  const projectOptions: readonly RadioOption<string | null>[] = readTaskListProjects().map(path => ({ id: path, label: readProjectDisplayName(path) ?? path }))
  const statusOptions: readonly RadioOption<string | null>[] = [{ id: null, label: 'all' }, ...(readTaskFilterOptions(project)?.statuses ?? []).map(status => ({ id: status, label: statusText(status) }))]
  const lanes = readTaskMatrix(project)?.items ?? null
  const attention = Object.entries(readTaskAttention(project)?.counts ?? {})
  return <>
    <div className="cortex-task-view__filters">
      <RadioGroup label="Project" options={projectOptions} value={project} onChange={project_path => onRequest({ ...request, project_path, status: null })} />
      <RadioGroup label="Task status" options={statusOptions} value={request.status} onChange={status => onRequest({ ...request, status })} />
      <Well className="cortex-task-view__search">
        <span aria-hidden="true" className="cortex-task-view__search-mark">⌕</span>
        <Input id="synapse-task-search" compact value={request.query} onChange={event => onRequest({ ...request, query: event.target.value })} placeholder="#id, title or owner" aria-label="Search tasks" />
      </Well>
      <Button variant="quiet" size="small" onClick={onTickShown} title="Tick every task in this view">{allShownTicked ? 'untick shown' : 'tick shown'}</Button>
    </div>
    <div className="cortex-task-view__totals" aria-label="Board lane totals and attention counts as served">
      {lanes !== null && lanes.map(lane => <BoardLane key={lane.board_lane} lane={lane} />)}
      {lanes === null && <RecessedWell tone="quiet" title="Not supplied by this capture">Board lane totals · not reported</RecessedWell>}
      {attention.map(([name, value]) => <ServedTotal key={name} name={name.replaceAll('_', ' ')} value={value} warn={attentionCounts.has(name)} />)}
      {page !== null && <span className="cortex-task-view__served">Captured page {page.page} · {page.page_size} per page · {page.total} matching</span>}
    </div>
  </>
}
