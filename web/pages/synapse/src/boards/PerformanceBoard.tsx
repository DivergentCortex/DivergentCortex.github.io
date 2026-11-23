import type { CSSProperties } from 'react'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { ProviderIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { providerColor } from '../threads/threadAppearance'
import { formatCount } from '../format/count'
import { formatDuration } from '../format/duration'
import { IconTip } from '../icons/IconTip'
import { cardStateIcons, leaderboardColumns, performanceCardIcons } from '../icons/glyphs'
import '../styles/popouts.css'

interface Score {
  agent_persona: string | null
  model_provider: string | null
  board_rank: number | null
  output_tokens_per_resolved_task: number | null
  output_per_task_pct_of_max: number | null
  tasks_measured: number | null
  tasks_resolved: number | null
  tasks_reviewed: number | null
  first_pass_pct: number | null
  first_pass_band: string | null
  median_held_time_resolved: string | number | null
  no_task_output_pct: number | null
  no_task_band: string | null
  rework_submissions: number | null
}

const NOT_REPORTED = String.fromCodePoint(0x2014)
const value = (v: string | number | null) => v ?? NOT_REPORTED
const ofTotal = (part: string | number | null, total: number | null) => (part == null || total == null ? NOT_REPORTED : `${part} of ${total}`)
const asTone = (band: string | null): WellTone => (band === 'ok' || band === 'warning' || band === 'critical' || band === 'frost' || band === 'sodium' || band === 'violet' ? band : 'quiet')
const columns = { '--cortex-metric-list-columns': 'minmax(12rem, 1.8fr) minmax(11rem, 1.8fr) repeat(5, minmax(0, 1fr))' } as CSSProperties
const fallbackCard = { utility: 'agent', tone: 'quiet' } as const
const fallbackState = { status: 'idle', tone: 'quiet' } as const

interface PerformanceCard { label: string; value: string; state: string; detail: string }

function SummaryCard({ card }: { card: PerformanceCard }) {
  const glyph = performanceCardIcons[card.label] ?? fallbackCard
  const state = cardStateIcons[card.state] ?? fallbackState
  return <article className={`status-card status-card--${card.state}`}>
    <div className="status-card__head">
      <IconTip utility={glyph.utility} tone={glyph.tone} tip={`${card.label}: ${card.detail}`} />
      <IconTip status={state.status} tone={state.tone} tip={card.state} />
    </div>
    <div className={`cortex-metric-list__jamb synapse-perf__value cortex-tone--${glyph.tone}`}>
      <div className="cortex-metric-list__face status-card__value">{card.value}</div>
    </div>
  </article>
}

function ColumnHeader({ column }: { column: (typeof leaderboardColumns)[number] }) {
  return <span role="columnheader"><IconTip utility={column.utility} status={column.status} tip={column.tip} /></span>
}

function LeaderboardRow({ row }: { row: Score }) {
  const provider = row.model_provider ?? 'not reported'
  return <article className="cortex-row cortex-metric-list__row synapse-perf__row" role="row" data-plain="">
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={columns}>
      <RecessedWell tone="quiet" className="synapse-popouts__nowrap" role="cell">
        <span style={{ color: providerColor(row.model_provider) }}>{value(row.agent_persona)}</span>
        <ProviderIcon provider={provider} />
      </RecessedWell>
      <RecessedWell tone="quiet" className="synapse-perf__meter-cell" role="cell">
        {row.output_per_task_pct_of_max != null && <span className="cortex-meter" role="meter" aria-label="Output tokens per resolved task" aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.output_per_task_pct_of_max}><span className="cortex-meter__fill" style={{ inlineSize: `${row.output_per_task_pct_of_max}%` }} /></span>}
        <span className="synapse-popouts__score-value">{value(formatCount(row.output_tokens_per_resolved_task))}</span>
      </RecessedWell>
      <RecessedWell tone="quiet" className="synapse-popouts__nowrap" role="cell">{ofTotal(row.tasks_resolved, row.tasks_measured)}</RecessedWell>
      <RecessedWell tone={asTone(row.first_pass_band)} role="cell">{row.first_pass_pct == null ? NOT_REPORTED : ofTotal(`${row.first_pass_pct}%`, row.tasks_reviewed)}</RecessedWell>
      <RecessedWell tone="quiet" className="synapse-popouts__nowrap" role="cell">{value(formatDuration(row.median_held_time_resolved))}</RecessedWell>
      <RecessedWell tone={asTone(row.no_task_band)} role="cell">{row.no_task_output_pct == null ? NOT_REPORTED : `${row.no_task_output_pct}%`}</RecessedWell>
      <RecessedWell tone="quiet" role="cell">{value(row.rework_submissions)}</RecessedWell>
    </div></div>
  </article>
}

const renderCard = (card: PerformanceCard) => <SummaryCard key={card.label} card={card} />
const renderColumn = (column: (typeof leaderboardColumns)[number]) => <ColumnHeader key={column.tip} column={column} />
const renderRow = (row: Score) => <LeaderboardRow key={`${row.agent_persona}:${row.model_provider}`} row={row} />

export function PerformanceBoard({ items, cards }: { items: Score[]; cards: readonly PerformanceCard[] }) {
  return <div className="cortex-metric-list">
    <section className="status-card-grid synapse-popouts__fixed">
      {cards.map(renderCard)}
    </section>
    <div className="synapse-perf__table" role="table" aria-label="Leaderboard">
      <div className="synapse-perf__caption"><IconTip utility="builder" tone="violet" tip="Leaderboard" /></div>
      <div className="cortex-metric-list__columns" role="row" style={columns}>
        {leaderboardColumns.map(renderColumn)}
      </div>
      {items.map(renderRow)}
      {items.length === 0 && <RecessedWell tone="quiet">No performance records available.</RecessedWell>}
    </div>
  </div>
}
