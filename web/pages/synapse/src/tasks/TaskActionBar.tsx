import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/tasks.css'
import { taskLabels } from './taskPresentation'
import type { TaskActionMode } from './useShowcaseTasks'

interface TaskActionBarProps {
  selectionLine: string
  selectionCount: number
  detail: boolean
  result: string
  onAction: (mode: TaskActionMode) => void
  onClear: () => void
}

const listModes: readonly (readonly [TaskActionMode, string])[] = [['reconcile', 'Reconcile'], ['release', 'Release claim'], ['remove', 'Remove']]
const detailModes: readonly (readonly [TaskActionMode, string])[] = [['reconcile', 'Status'], ['reassign', 'Reassign'], ['release', 'Release claim'], ['remove', 'Remove']]

/** The mockup's action bar: what the selection can do, and the outcome of the last showcase action. */
export function TaskActionBar({ selectionLine, selectionCount, detail, result, onAction, onClear }: TaskActionBarProps) {
  return <div aria-label="Task actions" className="cortex-task-action-bar">
    {selectionCount === 0 && <span className="cortex-metric-pill cortex-tone--quiet">{taskLabels.idle}</span>}
    {selectionCount > 0 && <div className="cortex-task-action-bar__buttons">
      {(detail ? detailModes : listModes).map(([mode, label]) => <Button key={mode} variant={mode === 'remove' ? 'consequential' : 'secondary'} size="small" onClick={() => onAction(mode)}>{label}</Button>)}
      <span className="cortex-metric-pill cortex-tone--quiet">{selectionLine}</span>
      {!detail && <Button variant="quiet" size="small" onClick={onClear}>Clear selection</Button>}
    </div>}
    {result !== '' && <span className="cortex-metric-pill cortex-tone--ok" role="status">{result}</span>}
  </div>
}
