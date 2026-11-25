import type { CSSProperties } from 'react'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { ProviderIcon, StatusIcon, UtilityIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { postApiCaptures } from '../data/postApi'
import { capturedSlice } from '../data/slices'
import { formatCount } from '../format/count'
import { formatDuration } from '../format/duration'
import { NOT_REPORTED_TEXT, bandTone, providerIconKey } from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { leaderboardColumns, performanceCards } from '../icons/glyphs'
import { UnservedState } from '../states/UnservedState'
import { providerColor } from '../threads/threadAppearance'
import '../styles/popouts.css'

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

function SummaryCard({ card }: { card: (typeof performanceCards)[number] }) {
  return <article className="status-card status-card--idle">
    <div className="status-card__head">
      <span className="synapse-perf__name"><UtilityIcon name={card.utility} size={16} /><span>{card.label}</span></span>
      <CardHelpButton entryKey={card.help} />
    </div>
    <UnservedState>not served</UnservedState>
  </article>
}

function ColumnHeader({ column }: { column: (typeof leaderboardColumns)[number] }) {
  return <span role="columnheader" className="synapse-perf__name">
    {column.status ? <StatusIcon status={column.status} /> : <UtilityIcon name={column.utility ?? 'agent'} size={16} />}
    <span>{column.label}</span>
    <CardHelpButton entryKey={column.help} />
  </span>
}

function LeaderboardRow({ row }: { row: Score }) {
  const providerKey = providerIconKey(row.model_provider)
  return <article className="cortex-row cortex-metric-list__row synapse-perf__row" role="row" data-plain="">
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={columns}>
      <RecessedWell tone="quiet" className="synapse-popouts__nowrap" role="cell" dataLabel={agentColumn.label}>
        <span style={{ color: providerColor(row.model_provider) }}>{row.agent_persona ?? NOT_REPORTED_TEXT}</span>
        {providerKey && <ProviderIcon provider={providerKey} />}
      </RecessedWell>
      <RecessedWell tone={row.output_tokens_per_resolved_task === null ? 'quiet' : 'frost'} className="synapse-perf__meter-cell" role="cell" dataLabel={outputColumn.label}>
        {row.output_per_task_pct_of_max !== null && <span className="cortex-meter" role="meter" aria-label="Output tokens per resolved task" aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.output_per_task_pct_of_max}><span className="cortex-meter__fill" style={{ inlineSize: `${row.output_per_task_pct_of_max}%` }} /></span>}
        <span className="synapse-popouts__score-value">{formatCount(row.output_tokens_per_resolved_task) ?? NOT_REPORTED_TEXT}</span>
      </RecessedWell>
      <ValueCell column={resolvedColumn} value={partOfTotal(row.tasks_resolved, row.tasks_measured)} tone="violet" />
      <ValueCell column={firstPassColumn} value={row.first_pass_pct === null ? null : partOfTotal(`${row.first_pass_pct}%`, row.tasks_reviewed)} tone={bandTone(row.first_pass_band)} />
      <ValueCell column={heldColumn} value={formatDuration(row.median_held_time_resolved)} />
      <ValueCell column={noTaskColumn} value={row.no_task_output_pct === null ? null : `${row.no_task_output_pct}%`} tone={bandTone(row.no_task_band)} />
      <ValueCell column={reworkColumn} value={row.rework_submissions} tone="violet" />
    </div></div>
  </article>
}

const renderCard = (card: (typeof performanceCards)[number]) => <SummaryCard key={card.label} card={card} />
const renderColumn = (column: (typeof leaderboardColumns)[number]) => <ColumnHeader key={column.label} column={column} />
const renderRow = (row: Score) => <LeaderboardRow key={`${row.agent_persona}:${row.model_provider}`} row={row} />

/** Agent performance: the fleet summary cards and the captured scoreboard, one row per agent and provider in served order. */
export function PerformanceBoard() {
  const scoreboard = capturedSlice(postApiCaptures, 'agents', 'scoreboard') as Scoreboard
  const served = { returned: scoreboard.returned, available: scoreboard.available, complete: scoreboard.complete }
  return <div className="cortex-metric-list">
    <section className="status-card-grid synapse-popouts__fixed" aria-label="Fleet summary">
      {performanceCards.map(renderCard)}
    </section>
    <UnservedState>UNSERVED: GET /api/synapse/agents?view=scoreboard-summary serves these five figures. It needs an operator session and is not captured.</UnservedState>
    <div className="synapse-popouts__section-head">
      <span className="synapse-perf__name"><UtilityIcon name="builder" size={16} /><h3 className="synapse-popouts__section-title">Leaderboard</h3></span>
      <RecessedWell tone="violet">{scoreboard.returned} of {scoreboard.available} · {scoreboard.complete ? 'complete' : 'partial'}</RecessedWell>
      <CardHelpButton entryKey="perf_leaderboard" served={served} />
    </div>
    <div className="synapse-perf__table" role="table" aria-label="Leaderboard">
      <div className="cortex-metric-list__columns" role="row" style={columns}>
        {leaderboardColumns.map(renderColumn)}
      </div>
      {scoreboard.items.map(renderRow)}
      {scoreboard.returned === 0 && <RecessedWell tone="quiet">0 rows returned</RecessedWell>}
    </div>
  </div>
}
