import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/tasks.css'
import { readTaskAttention } from './readers/taskAttentionReader'
import { readTaskFilterOptions } from './readers/taskFilterOptionsReader'
import { readTaskMatrix } from './readers/taskMatrixReader'
import { statusText } from './taskPresentation'
import type { TaskBoardLaneTotal, TaskListRequest } from './types'

interface TaskFiltersProps {
  request: TaskListRequest
  page: { page: number; page_size: number; total: number }
  allShownTicked: boolean
  onRequest: (request: TaskListRequest) => void
  onTickShown: () => void
}

/** Operator attention counts that call for action carry the warning tone when the served value is not zero. */
const attentionCounts = new Set(['needs_attention', 'operator_action', 'blocked_rework'])

function ServedTotal({ name, value, warn = false }: { name: string; value: number; warn?: boolean }) {
  return <span className={'cortex-metric-pill cortex-tone--' + (warn && value !== 0 ? 'warning' : 'quiet')} title="Total as served">{name} · {value}</span>
}

function BoardLane({ lane }: { lane: TaskBoardLaneTotal }) {
  return <ServedTotal name={lane.board_lane} value={lane.task_count} />
}

/** The status filter, search and tick control of the list, with the served board lane and attention totals. */
export function TaskFilters({ request, page, allShownTicked, onRequest, onTickShown }: TaskFiltersProps) {
  const statuses = readTaskFilterOptions().statuses
  const lanes = readTaskMatrix().board_lane_totals
  const attention = Object.entries(readTaskAttention().counts)
  return <>
    <div className="synapse-tasks__filters">
      <div role="radiogroup" aria-label="Task status" data-segmented="true" className="cortex-radio-group">
        {[null, ...statuses].map(status => <label className="cortex-choice" key={status ?? 'all'}>
          <button type="button" role="radio" className="cortex-radio" data-state={request.status === status ? 'checked' : 'unchecked'} aria-checked={request.status === status} onClick={() => onRequest({ ...request, status })}><span className="cortex-radio__indicator" /></button>
          <span>{status === null ? 'all' : statusText(status)}</span>
        </label>)}
      </div>
      <div className="synapse-tasks__search">
        <span aria-hidden="true" className="synapse-tasks__search-mark">⌕</span>
        <input className="cortex-input" data-slot="input" data-compact="true" value={request.query} onChange={event => onRequest({ ...request, query: event.target.value })} placeholder="#id, title or owner" aria-label="Search tasks" />
      </div>
      <Button variant="quiet" size="small" onClick={onTickShown} title="Tick every task in this view">{allShownTicked ? 'untick shown' : 'tick shown'}</Button>
    </div>
    <div className="synapse-tasks__totals" aria-label="Board lane totals and attention counts as served">
      {lanes.map(lane => <BoardLane key={lane.board_lane} lane={lane} />)}
      <details className="synapse-tasks__attention">
        <summary className="cortex-task-history__heading">Attention counts</summary>
        <div className="synapse-tasks__totals">{attention.map(([name, value]) => <ServedTotal key={name} name={name.replaceAll('_', ' ')} value={value} warn={attentionCounts.has(name)} />)}</div>
      </details>
      <span className="synapse-tasks__served">Captured page {page.page} · {page.page_size} per page · {page.total} tasks in the project</span>
    </div>
  </>
}
