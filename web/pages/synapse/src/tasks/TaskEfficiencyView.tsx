import { useState, type CSSProperties } from 'react'
import { ProviderName } from '../../../../../foundation/frontend/src/core/components/ProviderName'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell, type ValueState, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { servedValueState } from '../../../../../foundation/frontend/src/core/components/StateValue'
import { showcasePageConfig } from '../data/showcaseData'
import { projectColor } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { readAgentPerformance } from './readers/agentPerformanceReader'
import { EfficiencyHelp } from './EfficiencyHelp'
import type { AgentPerformanceRow } from './types'
import { Pressable } from '../../../../../foundation/frontend/src/core/components/Pressable'

const columns = ['Agent', 'First-pass rate', 'Completed', 'Reviewed', 'First pass', 'Rework rounds', 'Avg. reviews', 'Avg. completion']
const missing = '-'
const gridColumns = { '--cortex-metric-list-columns': 'minmax(11rem, 1.7fr) repeat(7, minmax(0, 1fr))' } as CSSProperties
const helpButton = showcasePageConfig.help.efficiency.button

function Pill({ label, tone, value, valueState }: { label: string; tone: WellTone; value: string | number | null; valueState?: ValueState }) {
  return <RecessedWell tone={tone} valueState={valueState} dataLabel={label} ariaLabel={`${label}: ${value ?? 'not reported'}`}>{value ?? missing}</RecessedWell>
}

function EfficiencyRow({ row, onShowProject }: { row: AgentPerformanceRow; onShowProject: (project_path: string) => void }) {
  const tone = projectColor(row.project_name)
  return <article className="cortex-row cortex-metric-list__row" data-plain="" style={{ '--row-hue': tone } as CSSProperties}>
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={gridColumns}>
      <Pressable className="cortex-chip-bar__chip" disabled={row.project_path === null} title={`Show this project's tasks: ${row.project_name ?? row.project_path ?? 'not reported'}`} onClick={() => row.project_path && onShowProject(row.project_path)}>
        <span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': tone } as CSSProperties} /><ProviderName provider={row.model_provider}>{row.agent_persona ?? 'not reported'} · {row.model_provider ?? 'unknown'}</ProviderName>
      </Pressable>
      <Pill label={columns[1]} tone="violet" value={row.first_pass_rate_pct === null ? null : `${row.first_pass_rate_pct}%`} valueState={servedValueState(row.first_pass_rate_pct_state)} />
      <Pill label={columns[2]} tone="quiet" value={row.tasks_completed} />
      <Pill label={columns[3]} tone="quiet" value={row.reviewed_completed_tasks} />
      <Pill label={columns[4]} tone="ok" value={row.first_pass_tasks} />
      <Pill label={columns[5]} tone="warning" value={row.rework_rounds} />
      <Pill label={columns[6]} tone="quiet" value={row.avg_review_iterations} />
      <Pill label={columns[7]} tone="quiet" value={row.avg_completion_time} />
    </div></div>
  </article>
}

/** Task outcomes by agent and provider, from the agent performance response, presented as the efficiency mockup does. */
export function TaskEfficiencyView({ project_path, onShowProject }: { project_path: string | null; onShowProject: (project_path: string) => void }) {
  const performance = readAgentPerformance(project_path)
  const [helpOpen, setHelpOpen] = useState(false)
  if (performance === null) return <section className="cortex-metric-list" aria-label="Task efficiency">
    <RecessedWell tone="quiet">No agent performance response is captured for this project.</RecessedWell>
  </section>
  return <section className="cortex-metric-list" aria-label="Task efficiency">
    <div className="cortex-metric-list__toolbar">
      <RecessedWell tone="quiet">Task outcomes by agent and provider</RecessedWell>
      <RecessedWell tone="quiet">Compare review outcomes and completion times. Select an agent to see its project's tasks.</RecessedWell>
      <RecessedWell tone="quiet">{performance.returned} of {performance.available} records{performance.complete ? '' : ' · more available'}</RecessedWell>
      <Button variant="secondary" size="small" aria-label={helpButton} aria-haspopup="dialog" onClick={() => setHelpOpen(true)}>?</Button>
    </div>
    <div className="cortex-metric-list__columns" style={gridColumns} aria-hidden="true">{columns.map(column => <span key={column}>{column}</span>)}</div>
    {performance.items.map((row, index) => <EfficiencyRow key={`${row.project_path}-${row.agent_persona}-${row.model_provider}-${index}`} row={row} onShowProject={onShowProject} />)}
    {performance.items.length === 0 && <RecessedWell tone="quiet">No efficiency records in this capture.</RecessedWell>}
    {helpOpen && <EfficiencyHelp performance={performance} onClose={() => setHelpOpen(false)} />}
  </section>
}
