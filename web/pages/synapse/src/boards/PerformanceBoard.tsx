import type { CSSProperties } from 'react'
import { providerColor } from '../threads/threadAppearance'
import { formatDuration } from '../format/duration'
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

const gridColumns = { '--cortex-metric-list-columns': 'minmax(2rem, .3fr) minmax(11rem, 1.7fr) minmax(14rem, 2fr) repeat(5, minmax(6rem, 1fr))' } as CSSProperties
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
    <h2 className="cortex-card__title">Coding leaderboard</h2>
    <div className="cortex-metric-list" role="table" aria-label="Coding leaderboard">
      <div className="cortex-metric-list__columns" role="row" style={gridColumns}>
        <span role="columnheader">#</span><span role="columnheader">agent</span><span role="columnheader">output tokens per resolved task</span><span role="columnheader">resolved</span><span role="columnheader">first-review pass</span><span role="columnheader">median time held</span><span role="columnheader">no-task output</span><span role="columnheader">rework</span>
      </div>
      {items.map((row, index) => <div className="cortex-row cortex-metric-list__row" data-plain="" role="row" key={index}>
        <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={gridColumns}>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="#">{value(row.board_rank)}</span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="agent"><span style={{ color: providerColor(row.model_provider) }}>{value(row.agent_persona)}</span> <span className="cortex-badge cortex-tone--quiet">{value(row.model_provider)}</span></span>
          <span className="cortex-metric-pill cortex-tone--quiet synapse-popouts__score-meter" role="cell" data-label="output tokens per resolved task">
            {row.output_per_task_pct_of_max != null && <span className="cortex-meter" role="meter" aria-label="Output tokens per resolved task" aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.output_per_task_pct_of_max}><span className="cortex-meter__fill" style={{ inlineSize: `${row.output_per_task_pct_of_max}%` }} /></span>}
            <span className="synapse-popouts__score-value">{value(row.output_tokens_per_resolved_task)}</span>
          </span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="resolved">{value(row.tasks_resolved)}</span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="first-review pass">{row.first_pass_pct == null ? NOT_REPORTED : <span className={tone(row.first_pass_band)}>{row.first_pass_pct}%</span>}</span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="median time held">{value(formatDuration(row.median_held_time_resolved))}</span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="no-task output">{row.no_task_output_pct == null ? NOT_REPORTED : <span className={tone(row.no_task_band)}>{row.no_task_output_pct}%</span>}</span>
          <span className="cortex-metric-pill cortex-tone--quiet" role="cell" data-label="rework">{value(row.rework_submissions)}</span>
        </div></div>
      </div>)}
    </div>
    {items.length === 0 && <p className="cortex-overview__empty">No performance records available.</p>}
  </div>
  </>
}
