import type { CSSProperties } from 'react'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { StatusIcon, UtilityIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { Meter } from '../../../../../foundation/frontend/src/core/components/Meter'
import { readPrimaryView } from '../data/postApi'
import { formatCount } from '../format/count'
import { formatDuration } from '../format/duration'
import { NOT_REPORTED_TEXT, bandTone } from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { leaderboardColumns, performanceCards } from '../icons/glyphs'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { ProviderName } from '../../../../../foundation/frontend/src/core/components/ProviderName'

interface Score {
  agent_persona: string | null
  model_provider: string | null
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

interface Scoreboard { items: Score[]; returned: number; available: number; complete: boolean }

const columns = { '--cortex-metric-list-columns': 'minmax(12rem, 1.8fr) minmax(11rem, 1.8fr) repeat(5, minmax(0, 1fr))' } as CSSProperties

const [agentColumn, outputColumn, resolvedColumn, firstPassColumn, heldColumn, noTaskColumn, reworkColumn] = leaderboardColumns

/** A served cell in its served band's tone; a missing value reads "not reported" in the quiet tone. The column name labels the cell where the columns are hidden. */
function ValueCell({ column, value, tone = 'quiet' }: { column: (typeof leaderboardColumns)[number]; value: string | number | null; tone?: WellTone }) {
  return <RecessedWell tone={value === null ? 'quiet' : tone} role="cell" dataLabel={column.label}>{value ?? NOT_REPORTED_TEXT}</RecessedWell>
}

/** A served part and its served total, shown together as sent. */
function partOfTotal(part: string | number | null, total: number | null): string | null {
  return part === null || total === null ? null : `${part} of ${total}`
}

type ScoreboardSummary = Readonly<Record<string, string | number | null>>

/** One fleet summary figure as the scoreboard-summary view serves it, in its served band's tone when the view serves one. */
function SummaryCard({ card, summary }: { card: (typeof performanceCards)[number]; summary: ScoreboardSummary | null }) {
  const value = summary?.[card.field] ?? null
  const band = card.band ? summary?.[card.band] ?? null : null
  const shown = value === null ? null : card.percent ? `${value}%` : typeof value === 'number' ? formatCount(value) : value
  return <article className="status-card status-card--idle">
    <div className="status-card__head">
      <span className="cortex-perf__name"><UtilityIcon name={card.utility} size={16} /><span>{card.label}</span></span>
      <CardHelpButton entryKey={card.help} served={summary === null ? undefined : { [card.field]: value, ...(card.band ? { [card.band]: band } : {}) }} />
    </div>
    {summary === null ? <UnservedNotice>not served</UnservedNotice>
      : <RecessedWell tone={shown === null ? 'quiet' : card.band ? bandTone(typeof band === 'string' ? band : null) : 'violet'}>{shown ?? NOT_REPORTED_TEXT}</RecessedWell>}
  </article>
}

function ColumnHeader({ column }: { column: (typeof leaderboardColumns)[number] }) {
  return <span role="columnheader" className="cortex-perf__name">
    {column.status ? <StatusIcon status={column.status} /> : <UtilityIcon name={column.utility ?? 'agent'} size={16} />}
    <span>{column.label}</span>
    <CardHelpButton entryKey={column.help} />
  </span>
}

function LeaderboardRow({ row }: { row: Score }) {
  return <article className="cortex-row cortex-metric-list__row cortex-perf__row" role="row" data-plain="">
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={columns}>
      <RecessedWell tone="quiet" className="cortex-popout__nowrap" role="cell" dataLabel={agentColumn.label}>
        <ProviderName provider={row.model_provider}>{row.agent_persona ?? NOT_REPORTED_TEXT}</ProviderName>
      </RecessedWell>
      <RecessedWell tone={row.output_tokens_per_resolved_task === null ? 'quiet' : 'frost'} className="cortex-perf__meter-cell" role="cell" dataLabel={outputColumn.label}>
        {row.output_per_task_pct_of_max !== null && <Meter percent={row.output_per_task_pct_of_max} label="Output tokens per resolved task" />}
        <span className="cortex-popout__score-value">{formatCount(row.output_tokens_per_resolved_task) ?? NOT_REPORTED_TEXT}</span>
      </RecessedWell>
      <ValueCell column={resolvedColumn} value={partOfTotal(row.tasks_resolved, row.tasks_measured)} tone="violet" />
      <ValueCell column={firstPassColumn} value={row.first_pass_pct === null ? null : partOfTotal(`${row.first_pass_pct}%`, row.tasks_reviewed)} tone={bandTone(row.first_pass_band)} />
      <ValueCell column={heldColumn} value={formatDuration(row.median_held_time_resolved)} />
      <ValueCell column={noTaskColumn} value={row.no_task_output_pct === null ? null : `${row.no_task_output_pct}%`} tone={bandTone(row.no_task_band)} />
      <ValueCell column={reworkColumn} value={row.rework_submissions} tone="violet" />
    </div></div>
  </article>
}

const renderColumn = (column: (typeof leaderboardColumns)[number]) => <ColumnHeader key={column.label} column={column} />
const renderRow = (row: Score) => <LeaderboardRow key={`${row.agent_persona}:${row.model_provider}`} row={row} />

/** Agent performance: the fleet summary cards and the captured scoreboard, one row per agent and provider in served order. */
export function PerformanceBoard() {
  const scoreboard = readPrimaryView<Scoreboard>('agents', 'scoreboard')
  const summary = readPrimaryView<{ items?: readonly ScoreboardSummary[] }>('agents', 'scoreboard-summary')?.items?.[0] ?? null
  const served = { returned: scoreboard?.returned ?? null, available: scoreboard?.available ?? null, complete: scoreboard?.complete ?? null }
  return <div className="cortex-metric-list">
    <section className="status-card-grid cortex-popout__fixed" aria-label="Fleet summary">
      {performanceCards.map(card => <SummaryCard key={card.label} card={card} summary={summary} />)}
    </section>
    {summary === null && <UnservedNotice>UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard-summary response (config/data/post_api/agents.json)</UnservedNotice>}
    <div className="cortex-popout__section-head">
      <span className="cortex-perf__name"><UtilityIcon name="builder" size={16} /><h3 className="cortex-popout__section-title">Leaderboard</h3></span>
      {scoreboard && <RecessedWell tone="violet">{scoreboard.returned} of {scoreboard.available} · {scoreboard.complete ? 'complete' : 'partial'}</RecessedWell>}
      <CardHelpButton entryKey="perf_leaderboard" served={served} />
    </div>
    {scoreboard ? <div className="cortex-perf__table" role="table" aria-label="Leaderboard">
      <div className="cortex-metric-list__columns" role="row" style={columns}>
        {leaderboardColumns.map(renderColumn)}
      </div>
      {scoreboard.items.map(renderRow)}
      {scoreboard.returned === 0 && <RecessedWell tone="quiet">0 rows returned</RecessedWell>}
    </div> : <UnservedNotice>UNSERVED in capture: no GET /api/synapse/agents?view=scoreboard response (config/data/post_api/agents.json)</UnservedNotice>}
  </div>
}
