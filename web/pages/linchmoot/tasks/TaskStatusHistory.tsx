import { FormattedText } from '@/core/components/FormattedText'
import { RecessedWell } from '@/core/components/RecessedWell'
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
        <RecessedWell title="Changed at"><time dateTime={row.changed_at}>{row.changed_at}</time></RecessedWell>
        {(row.actor_id || row.rationale) && <div className="cortex-task-board__note cortex-task-view__history-note">
          <RecessedWell tone="quiet" title="Actor">{row.actor_id ?? 'unknown'}</RecessedWell>
          {row.rationale && <FormattedText text={row.rationale} />}
        </div>}
      </div>)}
    </div>
  </details>
}
