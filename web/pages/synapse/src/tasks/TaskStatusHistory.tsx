import '../styles/tasks.css'
import type { StatusHistoryRow } from './types'
import { statusText } from './taskPresentation'

/** The status transitions the status history response records, with the actor and rationale it supplies. */
export function TaskStatusHistory({ rows }: { rows: readonly StatusHistoryRow[] }) {
  return <details className="cortex-task-board__panel cortex-task-history">
    <summary className="cortex-task-history__heading">Status history</summary>
    <div className="cortex-task-history__list">
      {rows.map(row => <div className="cortex-task-history__row" key={row.history_id}>
        <span className="cortex-task-board__cell">{row.previous_status ? statusText(row.previous_status) : 'none'}</span>
        <span className="cortex-task-history__arrow" aria-hidden="true">→</span>
        <span className="cortex-task-board__cell">{statusText(row.new_status)}</span>
        <time className="cortex-task-history__time">{row.changed_at}</time>
        {(row.actor_id || row.rationale) && <span className="cortex-task-board__note synapse-tasks__history-note">{row.actor_id ?? 'unknown'}{row.rationale ? ` · ${row.rationale}` : ''}</span>}
      </div>)}
    </div>
  </details>
}
