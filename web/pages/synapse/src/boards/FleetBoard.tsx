import { useState, type CSSProperties } from 'react'
import { projectColor, providerColor } from '../threads/threadAppearance'
import type { TaskRow } from './TaskBoard'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Input } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { Meter } from '../../../../../foundation/frontend/src/core/components/Meter'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FleetToolbar } from './FleetToolbar'
import { FleetAgentDetail } from './FleetAgentDetail'
import '../styles/fleet.css'
import type { FleetFilter, FleetScope } from './fleetFilter'
import { rosterViewKey, type AgentDetails, type OnlineRoster, type RosterViews } from '../data/rosterViews'
import { formatCount } from '../format/count'
import { NOT_REPORTED_TEXT, providerIconKey, statusIconKey } from '../format/stateTone'
import { ProviderIcon, StatusIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'

function statusIcon(agent: AgentRow) {
  const status = statusIconKey(agent.activity) ?? statusIconKey(agent.status)
  return status ? <StatusIcon status={status} /> : null
}

export interface AgentRow {
  agent_id: string
  display_name: string | null
  role: string | null
  activity: string | null
  activity_group: string | null
  last_seen_display: string | null
  model_provider: string | null
  project_path: string | null
  last_activity_tool: string | null
  activity_reason: { code: string | null; summary: string | null; task_id: number | null } | null
  status: string | null
  lifecycle: string | null
  runtime_presence: string | null
  running_version: string | null
  surface: string | null
  seat_key?: string | null
  instance_no?: number | null
  diverged_count?: number | null
  advisor_reachable?: boolean | null
  relief?: { eligible: boolean; refused_reason: string | null; holds_work: boolean; task_ids: readonly number[] } | null
}
export interface AgentTokens {
  agent_id: string
  assigned_total_tokens_observed_sum: string | number | null
  assigned_output_tokens_observed_sum: string | number | null
  tasks_worked: number | null
  tasks_resolved: number | null
  tasks_reviewed: number | null
  rework_submissions: number | null
  work_submissions?: number | null
  active_work_seconds?: number | null
  measured_sessions?: number | null
  measured_segments?: number | null
}
interface FleetBoardProps { roster: OnlineRoster; rosterViews: RosterViews; details: AgentDetails; scope: FleetScope | null; initialAgent?: AgentRow | null; onClearScope: () => void; onOpenTask: (task: TaskRow) => void }

/** The roster and each agent's detail are supplied responses; the board looks one up by its key and renders it as returned. A drill-down from a project lane opens on that agent's detail. */
export function FleetBoard({ roster, rosterViews, details, scope, initialAgent = null, onClearScope, onOpenTask }: FleetBoardProps) {
  const [agent, setAgent] = useState<AgentRow | null>(initialAgent)
  const [filter, setFilter] = useState<FleetFilter>(scope?.activity ?? 'all')
  const [motionPaused, setMotionPaused] = useState(false)
  const view = rosterViews[rosterViewKey(filter, scope?.project_path ?? null)]
  const online = filter === 'all' && scope === null ? roster : null
  const displayGroups = online
    ? [{ project_path: '', display_name: 'Online agents', items: online.items }]
    : view?.groups ?? []
  const displayedView = online ?? view
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set())
  const [command, setCommand] = useState<string | null>(null)
  const [commandText, setCommandText] = useState('')
  const [commandNote, setCommandNote] = useState('')
  const suppliedIds = displayGroups.flatMap(group => group.items.map(item => item.agent_id))
  const allSelected = suppliedIds.length > 0 && suppliedIds.every(id => selected.has(id))
  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(suppliedIds))
  }
  function toggle(agent_id: string) {
    setSelected(previous => {
      const next = new Set(previous)
      if (next.has(agent_id)) next.delete(agent_id)
      else next.add(agent_id)
      return next
    })
  }
  if (agent) return <FleetAgentDetail agent_id={agent.agent_id} onBack={() => setAgent(null)} onOpenTask={onOpenTask} />
  return <>
    <FleetToolbar filter={filter} onFilter={setFilter} motionPaused={motionPaused} onToggleMotion={() => setMotionPaused(previous => !previous)}
      allSelected={allSelected} onToggleSelectAll={toggleAll} scopeLabel={scope?.project_path ?? null} onClearScope={onClearScope} />
    {scope && <div className="cortex-fleet-detail__context"><span className="cortex-fleet-detail__indicator">{scope.project_path}</span></div>}
    <div className="synapse-fleet" data-motion={motionPaused ? 'paused' : 'running'}>
    {displayedView && <span className="cortex-overview__subtitle" role="status">{displayedView.available === undefined ? `${displayedView.returned ?? 0} agents returned` : `${displayedView.returned ?? 0} of ${displayedView.available} agents returned`}{displayedView.complete ? '' : displayedView.available === undefined ? ', the total is not verified' : ', more available'}</span>}
    {displayGroups.map(group => <section className="cortex-overview__group" key={group.project_path || group.display_name} aria-label={group.display_name ?? group.project_path}>
      <div className="cortex-overview__group-head"><span className="cortex-overview__swatch" style={{ '--swatch': projectColor(group.display_name) } as CSSProperties} /><span className="cortex-overview__group-name">{group.display_name ?? group.project_path}</span><span className="cortex-overview__rule" /></div>
    <BalancedCardGrid>
      {group.items.map(item => {
        const providerKey = providerIconKey(item.model_provider)
        return <BalancedCardGridItem key={item.agent_id} size="normal">
        <article className="cortex-fleet-card" data-selected={selected.has(item.agent_id)} data-activity={item.activity ?? undefined} style={{ '--fleet-seat-color': providerColor(item.model_provider) } as CSSProperties}>
        <button type="button" className="cortex-select-box cortex-fleet-card__select" data-state={selected.has(item.agent_id) ? 'staged' : 'empty'} aria-pressed={selected.has(item.agent_id)} aria-label={'Select ' + item.agent_id} onClick={() => toggle(item.agent_id)} />
        <button type="button" className="cortex-fleet-card__open" onClick={() => setAgent(item)}>
          <span className="cortex-fleet-card__head"><span className="cortex-fleet-card__name">{item.display_name ?? item.agent_id}</span><span className="cortex-fleet-card__status">{statusIcon(item)} {item.activity ?? NOT_REPORTED_TEXT}</span></span>
          {item.activity_reason?.code === 'showcase_sample' && <span className="cortex-fleet-detail__indicator">{item.activity_reason.summary}</span>}
          <span className="cortex-fleet-card__identity-icons">{providerKey && <ProviderIcon provider={providerKey} />}<span className="cortex-fleet-card__identity" data-role={item.role ?? undefined}>{item.role ?? NOT_REPORTED_TEXT}</span></span>
          <span className="cortex-fleet-card__tasks"><span className="cortex-fleet-card__task-ref">{item.activity_reason?.task_id != null ? `#${item.activity_reason.task_id}` : 'Task not reported'}</span></span>
          <span className="cortex-fleet-card__stats"><span className="cortex-fleet-card__activity-label">Last seen</span><span>{item.last_seen_display ?? NOT_REPORTED_TEXT}</span></span>
          {details[item.agent_id]?.tokens && <span className="cortex-fleet-card__stats"><span className="cortex-fleet-card__activity-label">Assigned tokens</span><span>{formatCount(details[item.agent_id].tokens?.assigned_total_tokens_observed_sum ?? null) ?? NOT_REPORTED_TEXT}</span></span>}
          <span className="cortex-fleet-card__context"><Meter label="Context reading unavailable" /><span>{NOT_REPORTED_TEXT}</span></span>
        </button>
        </article>
      </BalancedCardGridItem>})}
    </BalancedCardGrid>
    </section>)}
    </div>
    {!online && view === undefined && <p className="cortex-overview__empty">No roster response is supplied for this selection.</p>}
    {!online && view !== undefined && displayGroups.length === 0 && <p className="cortex-overview__empty">The roster response for this selection returned no agents{view.complete ? '' : ', and does not verify that there are none'}.</p>}
    {online && online.items.length === 0 && <p className="cortex-overview__empty">The roster response returned no agents{online.complete ? '' : ', and does not verify that there are none'}.</p>}
    <div className="cortex-agent-actions" aria-label="Agent controls"><span>{selected.size ? `${selected.size} selected for commands` : 'Select agents to open commands'}</span>
      {selected.size > 0 && <>{['Skill', 'Slash command', 'MCP reload', 'Whisper', 'Relieve'].map(label => <Button key={label} variant="secondary" size="small" onClick={() => { setCommand(label); setCommandText(''); setCommandNote('') }}>{label}</Button>)}<Button variant="quiet" size="small" onClick={() => setSelected(new Set())}>Clear selection</Button></>}
    </div>
    {command && <section className="cortex-task-board__panel" aria-label={command}>
      <h3>{command}</h3><p>Selected: {[...selected].join(', ')}</p>
      <label className="cortex-field-label" htmlFor="agent-command">{command === 'Relieve' ? 'Reason' : command}</label>
      <Input id="agent-command" value={commandText} onChange={event => setCommandText(event.target.value)} />
      <div><Button variant="primary" size="small" disabled={!commandText.trim()} onClick={() => { setCommandNote(`Showcase: ${command} prepared for the selected agents; no command was sent.`); setCommand(null) }}>Confirm</Button> <Button variant="quiet" size="small" onClick={() => setCommand(null)}>Cancel</Button></div>
    </section>}
    {commandNote && <p role="status">{commandNote}</p>}
  </>
}
