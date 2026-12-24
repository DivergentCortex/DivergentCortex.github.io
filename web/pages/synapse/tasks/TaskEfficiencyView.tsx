import '@/core/components/Row.css'
import '@/core/components/MetricList.css'
import '@/core/components/ChipFilterBar.css'
import { useState, type CSSProperties } from 'react'
import { ProviderName } from '@/core/components/ProviderName'
import { Button } from '@/core/components/Button'
import { RecessedWell, type ValueState, type WellTone } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import helpConfig from '../config/help.config.json'
import { projectColor } from '@/core/components/ProjectMark'
import { useAgentPerformance } from './readers/agentPerformanceReader'
import { EfficiencyHelp } from './EfficiencyHelp'
import type { AgentPerformanceRow } from './types'
import { Pressable } from '@/core/components/Pressable'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { SectionHeader } from '@/core/components/SectionHeader'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { OPERATOR_SESSION_PATH, OperatorSession } from '../boards/OperatorSession'

const columns = ['Agent', 'First-pass rate', 'Completed', 'Reviewed', 'First pass', 'Rework rounds', 'Avg. reviews', 'Avg. completion']
const missing = '-'
const gridColumns = { '--cortex-metric-list-columns': 'minmax(11rem, 1.7fr) repeat(7, minmax(0, 1fr))' } as CSSProperties
const helpButton = helpConfig.efficiency.button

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
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const performanceRead = useAgentPerformance(project_path, authenticated)
  const performance = performanceRead.data
  const [helpOpen, setHelpOpen] = useState(false)
  return <section className="cortex-metric-list" aria-label="Task efficiency">
    <SectionHeader title="Task efficiency"
      meta={performance && <RecessedWell tone="frost">{performance.returned} of {performance.available}</RecessedWell>}
      actions={<Button variant="secondary" size="small" aria-label={helpButton} aria-haspopup="dialog" onClick={() => setHelpOpen(true)}>?</Button>} />
    {!authenticated && !session.isPending && <OperatorSession />}
    {performance ? <>
      <div className="cortex-metric-list__columns" style={gridColumns} aria-hidden="true">{columns.map(column => <ColumnHeading key={column}>{column}</ColumnHeading>)}</div>
      {performance.items.map((row, index) => <EfficiencyRow key={`${row.project_path}-${row.agent_persona}-${row.model_provider}-${index}`} row={row} onShowProject={onShowProject} />)}
      {performance.items.length === 0 && <ContentState status="empty" detail="LinchMoot returned no efficiency records." />}
    </> : <ContentState status={session.isPending || performanceRead.pending ? 'loading' : performanceRead.error || session.error ? 'error' : 'unavailable'}
      detail={performanceRead.error ?? session.error?.message ?? 'Sign in to read task efficiency.'} />}
    {helpOpen && <EfficiencyHelp performance={performance} project={project_path} onClose={() => setHelpOpen(false)} />}
  </section>
}
