interface Performance {
  agent_persona: string | null
  model_provider: string | null
  project_path: string | null
  tasks_completed: number | null
  reviewed_completed_tasks: number | null
  first_pass_tasks: number | null
  first_pass_rate_pct: string | number | null
  rework_rounds: number | null
  avg_review_iterations: string | number | null
  avg_completion_time: string | null
}

/** The capture supplies rates and counts; the page presents them without recalculation. */
export function TaskEfficiency({ items }: { items: readonly Performance[] }) {
  return <section className="cortex-metric-list synapse-efficiency" aria-label="Task efficiency">
    <div className="cortex-metric-list__toolbar"><span className="cortex-metric-pill cortex-tone--quiet">Task outcomes by agent and provider</span>
      <details className="cortex-metric-list__help"><summary className="cortex-button" data-variant="secondary" data-size="small" aria-label="About task efficiency"><span className="cortex-button__face">?</span></summary><div className="cortex-metric-list__help-body">Values come from the captured agent performance response. First-pass rate is provided by the source; a dash means it was not reported.</div></details>
    </div>
    <div className="synapse-efficiency__columns" aria-hidden="true"><span>Agent</span><span>Completed</span><span>Reviewed</span><span>First pass</span><span>First-pass rate</span><span>Rework</span><span>Avg. reviews</span><span>Avg. completion</span></div>
    {items.map((item, index) => <article className="cortex-row cortex-metric-list__row" data-plain="" key={`${item.project_path}-${item.agent_persona}-${item.model_provider}-${index}`}><div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face synapse-efficiency__columns">
      <span className="cortex-chip-bar__chip">{item.agent_persona ?? 'Not reported'} · {item.model_provider ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--quiet" data-label="Completed">{item.tasks_completed ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--quiet" data-label="Reviewed">{item.reviewed_completed_tasks ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--ok" data-label="First pass">{item.first_pass_tasks ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--violet" data-label="First-pass rate">{item.first_pass_rate_pct == null ? '—' : `${item.first_pass_rate_pct}%`}</span>
      <span className="cortex-metric-pill cortex-tone--warning" data-label="Rework">{item.rework_rounds ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--quiet" data-label="Avg. reviews">{item.avg_review_iterations ?? '—'}</span>
      <span className="cortex-metric-pill cortex-tone--quiet" data-label="Avg. completion">{item.avg_completion_time ?? '—'}</span>
    </div></div></article>)}
    {!items.length && <p className="cortex-overview__empty">No efficiency records in this capture.</p>}
  </section>
}
