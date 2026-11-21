interface Score {
  agent_persona: string | null
  model_provider: string | null
  board_rank: number | null
  output_tokens_per_resolved_task: number | null
  tasks_resolved: number | null
  first_pass_pct: number | null
  median_held_time_resolved: string | number | null
  no_task_output_pct: number | null
  rework_submissions: number | null
}

const value = (v: string | number | null) => v ?? '—'

export function PerformanceBoard({ items }: { items: Score[] }) {
  return <div className="cortex-table-scroll" role="region" aria-label="Scoreboard" tabIndex={0}>
    <table className="cortex-table">
      <caption>Coding leaderboard</caption>
      <thead><tr><th>#</th><th>Agent</th><th>Output tokens per resolved task</th><th>Resolved</th><th>First-review pass</th><th>Median time held</th><th>No-task output</th><th>Rework</th></tr></thead>
      <tbody>{items.map((row, index) => <tr key={index}>
        <td>{value(row.board_rank)}</td>
        <td>{value(row.agent_persona)} <span className="cortex-badge cortex-tone--quiet">{value(row.model_provider)}</span></td>
        <td>{value(row.output_tokens_per_resolved_task)}</td><td>{value(row.tasks_resolved)}</td>
        <td>{row.first_pass_pct == null ? '—' : <span className="cortex-badge cortex-tone--violet">{row.first_pass_pct}%</span>}</td>
        <td>{value(row.median_held_time_resolved)}</td>
        <td>{row.no_task_output_pct == null ? '—' : `${row.no_task_output_pct}%`}</td>
        <td>{value(row.rework_submissions)}</td>
      </tr>)}</tbody>
    </table>
    {items.length === 0 && <p className="cortex-overview__empty">No performance records available.</p>}
  </div>
}
