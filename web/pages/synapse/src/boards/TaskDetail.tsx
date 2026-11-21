import type { TaskRow } from './TaskBoard'

interface Detail {
  accountability?: { original_builder_id?: string | null; current_owner_id?: string | null; review_executor_ids?: string[]; documentation_executor_ids?: string[]; sync_executor_ids?: string[] } | null
  status_history?: { status_history?: { history_id: number; previous_status: string | null; new_status: string; changed_at: string | null }[] } | null
}

export function TaskDetail({ task, detail, onBack }: { task: TaskRow; detail?: Detail; onBack: () => void }) {
  const accountability = detail?.accountability
  return <>
    <div className="cortex-row__head">
      <div><button className="cortex-overview__back" type="button" onClick={onBack}>← All tasks</button>
        <h2>#{task.task_id} {task.title}</h2>
      </div>
    </div>
    <div className="synapse-detail-columns">
      <div className="synapse-detail-column">
        <section className="cortex-task-board__panel" aria-label="Accountability">
          <h3>Accountability</h3>
          {accountability ? <div className="synapse-detail-facts">
            <div className="cortex-fact"><span className="cortex-fact__label">Builder</span>{accountability.original_builder_id ?? 'Not reported'}</div>
            <div className="cortex-fact"><span className="cortex-fact__label">Owner</span>{accountability.current_owner_id ?? 'Not reported'}</div>
            <div className="cortex-fact"><span className="cortex-fact__label">Review</span>{accountability.review_executor_ids?.join(', ') || 'Not reported'}</div>
            <div className="cortex-fact"><span className="cortex-fact__label">Documentation</span>{accountability.documentation_executor_ids?.join(', ') || 'Not reported'}</div>
            <div className="cortex-fact"><span className="cortex-fact__label">Sync</span>{accountability.sync_executor_ids?.join(', ') || 'Not reported'}</div>
          </div> : <p className="cortex-overview__empty">Accountability details are not in this capture.</p>}
        </section>
        {detail?.status_history?.status_history && <details className="cortex-task-board__panel"><summary>Status history</summary>
          {detail.status_history.status_history.map(row => <div key={row.history_id}>{row.previous_status ?? '—'} → {row.new_status} · {row.changed_at ?? '—'}</div>)}
        </details>}
        <section className="cortex-task-board__panel" aria-label="Specification">
          <h3>Specification</h3><p className="synapse-detail-description">{task.description ?? 'Not reported'}</p>
        </section>
      </div>
      <section className="cortex-task-board__panel synapse-detail-column" aria-label="Task details">
        <h3>Task details</h3>
        <div className="cortex-fact"><span className="cortex-fact__label">Status</span>{task.status}</div>
        <div className="cortex-fact"><span className="cortex-fact__label">Owner</span>{task.owner_id ?? 'Not reported'}</div>
        <div className="cortex-fact"><span className="cortex-fact__label">Project</span>{task.project_path}</div>
        <div className="cortex-fact"><span className="cortex-fact__label">Lane</span>{task.lane ?? 'Not reported'}</div>
        <div className="cortex-fact"><span className="cortex-fact__label">Milestone</span>{task.milestone ?? 'Not reported'}</div>
      </section>
    </div>
  </>
}
