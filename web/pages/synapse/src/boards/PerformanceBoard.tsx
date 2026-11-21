import { providerColor } from '../threads/threadAppearance'
import '../styles/popouts.css'

interface Score {
  agent_persona: string | null
  model_provider: string | null
  board_rank: number | null
  output_tokens_per_resolved_task: number | null
  output_per_task_pct_of_max: number | null
  tasks_resolved: number | null
  first_pass_pct: number | null
  first_pass_band: string | null
  median_held_time_resolved: string | number | null
  no_task_output_pct: number | null
  no_task_band: string | null
  rework_submissions: number | null
}

const NOT_REPORTED = String.fromCodePoint(0x2014)
const value = (v: string | number | null) => v ?? NOT_REPORTED
const tone = (band: string | null) => 'cortex-badge cortex-tone--' + (band ?? 'quiet')

interface PerformanceCard { label: string; value: string; state: string; detail: string }

export function PerformanceBoard({ items, cards }: { items: Score[]; cards: readonly PerformanceCard[] }) {
  return <>
    <section className="status-card-grid synapse-popouts__fixed">
      {cards.map(card => <article className={`status-card status-card--${card.state}`} key={card.label}>
        <div className="status-card__head"><span className="status-card__label">{card.label}</span><span className="status-card__state">{card.state}</span></div>
        <span className="status-card__value">{card.value}</span>
        <p className="status-card__detail cortex-metric-list__face">{card.detail}</p>
      </article>)}
    </section>
    <div className="cortex-table-scroll synapse-popouts__fixed" role="region" aria-label="Scoreboard" tabIndex={0}>
    <table className="cortex-table">
      <caption>Coding leaderboard</caption>
      <thead><tr><th>#</th><th>agent</th><th className="synapse-popouts__score-bar">output tokens per resolved task</th><th>resolved</th><th>first-review pass</th><th>median time held</th><th>no-task output</th><th>rework</th></tr></thead>
      <tbody>{items.map((row, index) => <tr className="cortex-metric-list__face" key={index}>
        <td className="cortex-metric-list__face">{value(row.board_rank)}</td>
        <td className="cortex-metric-list__face synapse-popouts__nowrap"><span style={{ color: providerColor(row.model_provider) }}>{value(row.agent_persona)}</span> <span className="cortex-badge cortex-tone--quiet">{value(row.model_provider)}</span></td>
        <td className="cortex-metric-list__face"><span className="synapse-popouts__score-meter">
          {row.output_per_task_pct_of_max != null && <span className="cortex-meter" role="meter" aria-label="Output tokens per resolved task" aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.output_per_task_pct_of_max}><span className="cortex-meter__fill" style={{ inlineSize: `${row.output_per_task_pct_of_max}%` }} /></span>}
          <span className="synapse-popouts__score-value">{value(row.output_tokens_per_resolved_task)}</span>
        </span></td>
        <td className="cortex-metric-list__face synapse-popouts__nowrap">{value(row.tasks_resolved)}</td>
        <td className="cortex-metric-list__face">{row.first_pass_pct == null ? NOT_REPORTED : <span className={tone(row.first_pass_band)}>{row.first_pass_pct}%</span>}</td>
        <td className="cortex-metric-list__face synapse-popouts__nowrap">{value(row.median_held_time_resolved)}</td>
        <td className="cortex-metric-list__face">{row.no_task_output_pct == null ? NOT_REPORTED : <span className={tone(row.no_task_band)}>{row.no_task_output_pct}%</span>}</td>
        <td className="cortex-metric-list__face">{value(row.rework_submissions)}</td>
      </tr>)}</tbody>
    </table>
    {items.length === 0 && <p className="cortex-overview__empty">No performance records available.</p>}
  </div>
  </>
}
