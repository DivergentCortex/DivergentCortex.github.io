import type { CSSProperties } from 'react'
import { projectColor } from '../threads/threadAppearance'
import { projectNameOf } from './projectName'
import { readAgentPerformance } from './readers/agentPerformanceReader'
import type { AgentPerformanceRow } from './types'

const columns = ['Agent', 'First-pass rate', 'Completed', 'Reviewed', 'First pass', 'Rework rounds', 'Avg. reviews', 'Avg. completion']
const missing = '-'
const gridColumns = { '--cortex-metric-list-columns': 'minmax(11rem, 1.7fr) repeat(7, minmax(0, 1fr))' } as CSSProperties

function Pill({ label, tone, value }: { label: string; tone: string; value: string | number | null }) {
  return <span className={`cortex-metric-pill cortex-tone--${tone}`} data-label={label} aria-label={`${label}: ${value ?? 'not reported'}`}>{value ?? missing}</span>
}

function EfficiencyRow({ row, onShowProject }: { row: AgentPerformanceRow; onShowProject: (project_path: string) => void }) {
  const project_name = projectNameOf(row.project_path)
  const tone = projectColor(project_name)
  return <article className="cortex-row cortex-metric-list__row" data-plain="" style={{ '--row-hue': tone } as CSSProperties}>
    <div className="cortex-metric-list__jamb"><div className="cortex-metric-list__face cortex-metric-list__values" style={gridColumns}>
      <button type="button" className="cortex-chip-bar__chip" disabled={row.project_path === null} title={`Show this project's tasks: ${project_name ?? row.project_path ?? 'not reported'}`} onClick={() => row.project_path && onShowProject(row.project_path)}>
        <span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': tone } as CSSProperties} />{row.agent_persona ?? 'not reported'} · {row.model_provider ?? 'unknown'}
      </button>
      <Pill label={columns[1]} tone="violet" value={row.first_pass_rate_pct === null ? null : `${row.first_pass_rate_pct}%`} />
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
export function TaskEfficiencyView({ onShowProject }: { onShowProject: (project_path: string) => void }) {
  const performance = readAgentPerformance()
  return <section className="cortex-metric-list" aria-label="Task efficiency">
    <div className="cortex-metric-list__toolbar">
      <span className="cortex-metric-pill cortex-tone--quiet">Task outcomes by agent and provider</span>
      <span className="cortex-metric-pill cortex-tone--quiet">{performance.returned} of {performance.available} records{performance.complete ? '' : ' · more available'}</span>
      <details className="cortex-metric-list__help">
        <summary className="cortex-button" data-variant="secondary" data-size="small" aria-label="About task efficiency"><span className="cortex-button__face">?</span></summary>
        <div className="cortex-metric-list__help-body" role="region" aria-label="About task efficiency">
          <div className="cortex-metric-list__help-warning" role="status"><span aria-hidden="true">▲</span><span>Captured agent performance, not a live reading.</span></div>
          <p>The agent performance response supplies every figure and the first-pass rate. A dash means the response did not report the figure. The page calculates nothing.</p>
        </div>
      </details>
    </div>
    <div className="cortex-metric-list__columns" style={gridColumns} aria-hidden="true">{columns.map(column => <span key={column}>{column}</span>)}</div>
    {performance.items.map((row, index) => <EfficiencyRow key={`${row.project_path}-${row.agent_persona}-${row.model_provider}-${index}`} row={row} onShowProject={onShowProject} />)}
    {performance.items.length === 0 && <span className="cortex-metric-pill cortex-tone--quiet">No efficiency records in this capture.</span>}
  </section>
}
