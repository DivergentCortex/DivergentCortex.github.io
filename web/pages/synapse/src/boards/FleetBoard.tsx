import { useState, type CSSProperties } from 'react'
import { ProjectSwatch } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { ProviderName } from '../../../../../foundation/frontend/src/core/components/ProviderName'
import { SelectBox } from '../../../../../foundation/frontend/src/core/components/SelectBox'
import type { TaskRow } from './TaskBoard'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Meter } from '../../../../../foundation/frontend/src/core/components/Meter'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FleetToolbar } from './FleetToolbar'
import { FleetAgentDetail } from './FleetAgentDetail'
import { FleetCommandDialog, type FleetCommandAction } from './FleetCommandDialog'
import { readCommandOptions } from '../data/commandOptions'
import { showcaseCaptures, showcasePageConfig } from '../data/showcaseData'
import type { FleetFilter, FleetScope } from './fleetFilter'
import { rosterViewKey, type AgentDetails, type OnlineRoster, type RosterViews } from '../data/rosterViews'
import { formatCount } from '../format/count'
import { NOT_REPORTED_TEXT, statusIconKey } from '../format/stateTone'
import { StatusIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { Pressable } from '../../../../../foundation/frontend/src/core/components/Pressable'
import { SnapshotStamp } from '../../../../../foundation/frontend/src/core/components/SnapshotStamp'
import { servedValueState } from '../../../../../foundation/frontend/src/core/components/StateValue'

const commandActions = showcasePageConfig.strings.fleet.actions as readonly FleetCommandAction[]
const commandOptions = readCommandOptions(showcaseCaptures)

function statusIcon(agent: AgentRow) {
  const status = statusIconKey(agent.activity) ?? statusIconKey(agent.status)
  return status ? <StatusIcon status={status} /> : null
}

/** The card's task line: the served task number, else the served reason text (a showcase sample already prints it above), else "Task not reported". */
function taskLine(agent: AgentRow): string {
  const reason = agent.activity_reason
  if (reason?.task_id != null) return `#${reason.task_id}`
  if (reason?.summary && reason.code !== 'showcase_sample') return reason.summary
  return 'Task not reported'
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
  /** Served share of the seat's context window in use, and its band; the card draws the meter only when the view serves it. */
  context_used_percent?: number | null
  context_used_percent_value_state?: string | null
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
interface FleetBoardProps { roster: OnlineRoster; rosterViews: RosterViews; details: AgentDetails; scope: FleetScope | null; initialAgent?: AgentRow | null; onClearScope: () => void; onOpenTask: (task: TaskRow) => void; onClose: () => void }

/** The roster and each agent's detail are supplied responses; the board looks one up by its key and renders it as returned. A drill-down from a project lane opens on that agent's detail. */
export function FleetBoard({ roster, rosterViews, details, scope, initialAgent = null, onClearScope, onOpenTask, onClose }: FleetBoardProps) {
  const [agent, setAgent] = useState<AgentRow | null>(initialAgent)
  const [filter, setFilter] = useState<FleetFilter>(scope?.activity ?? 'all')
  const [motionPaused, setMotionPaused] = useState(false)
  const view = rosterViews[rosterViewKey(filter, scope?.project_path ?? null)]
  const online = filter === 'all' && scope === null ? roster : null
  const displayGroups = online
    ? [{ project_path: '', display_name: 'Online at capture', items: online.items }]
    : view?.groups ?? []
  const displayedView = online ?? view
  const [selected, setSelected] = useState<ReadonlyMap<string, AgentRow>>(() => new Map())
  const [command, setCommand] = useState<FleetCommandAction | null>(null)
  const suppliedRows = displayGroups.flatMap(group => group.items)
  const allSelected = suppliedRows.length > 0 && suppliedRows.every(item => selected.has(item.agent_id))
  function toggleAll() {
    setSelected(allSelected ? new Map() : new Map(suppliedRows.map(item => [item.agent_id, item] as const)))
  }
  function toggle(item: AgentRow) {
    setSelected(previous => {
      const next = new Map(previous)
      if (next.has(item.agent_id)) next.delete(item.agent_id)
      else next.set(item.agent_id, item)
      return next
    })
  }
  function remove(agent_id: string) {
    setSelected(previous => {
      const next = new Map(previous)
      next.delete(agent_id)
      return next
    })
  }
  if (agent) return <FleetAgentDetail agent_id={agent.agent_id} onBack={() => setAgent(null)} onOpenTask={onOpenTask} />
  return <>
    <FleetToolbar filter={filter} onFilter={setFilter} motionPaused={motionPaused} onToggleMotion={() => setMotionPaused(previous => !previous)}
      allSelected={allSelected} onToggleSelectAll={toggleAll} scopeLabel={scope?.project_path ?? null} onClearScope={onClearScope} />
    {scope && <div className="cortex-fleet-detail__context"><span className="cortex-fleet-detail__indicator">{scope.project_path}</span></div>}
    <div className="cortex-fleet" data-motion={motionPaused ? 'paused' : 'running'}>
    {displayedView && <span className="cortex-overview__subtitle" role="status">{displayedView.available === undefined ? `${displayedView.returned ?? 0} agents returned` : `${displayedView.returned ?? 0} of ${displayedView.available} agents returned`}{displayedView.complete ? '' : displayedView.available === undefined ? ', the total is not verified' : ', more available'} · <SnapshotStamp capturedAt={displayedView.captured_at_local} ageSeconds={displayedView.captured_age_seconds} /></span>}
    {displayGroups.map(group => <section className="cortex-overview__group" key={group.project_path || group.display_name} aria-label={group.display_name ?? group.project_path}>
      <div className="cortex-overview__group-head"><ProjectSwatch project={group.display_name} /><span className="cortex-overview__group-name">{group.display_name ?? group.project_path}</span><span className="cortex-overview__rule" /></div>
    <BalancedCardGrid>
      {group.items.map(item => {
        return <BalancedCardGridItem key={item.agent_id} size="normal">
        <article className="cortex-fleet-card" data-selected={selected.has(item.agent_id)} data-activity={item.activity ?? undefined}>
        <SelectBox state={selected.has(item.agent_id) ? 'staged' : 'empty'} onToggle={() => toggle(item)} labels={{ empty: 'Select ' + item.agent_id, staged: 'Select ' + item.agent_id, done: 'Select ' + item.agent_id }} />
        <Pressable className="cortex-fleet-card__open" onClick={() => setAgent(item)}>
          <span className="cortex-fleet-card__head"><span className="cortex-fleet-card__name"><ProviderName provider={item.model_provider}>{item.display_name ?? item.agent_id}</ProviderName></span><span className="cortex-fleet-card__status">{statusIcon(item)} {item.activity ?? NOT_REPORTED_TEXT}</span></span>
          {item.activity_reason?.code === 'showcase_sample' && <span className="cortex-fleet-detail__indicator">{item.activity_reason.summary}</span>}
          <span className="cortex-fleet-card__identity-icons"><span className="cortex-fleet-card__identity" data-role={item.role ?? undefined}>{item.role ?? NOT_REPORTED_TEXT}</span></span>
          <span className="cortex-fleet-card__tasks"><span className="cortex-fleet-card__task-ref">{taskLine(item)}</span></span>
          <span className="cortex-fleet-card__stats"><span className="cortex-fleet-card__activity-label">Last seen</span><span>{item.last_seen_display ?? NOT_REPORTED_TEXT}</span></span>
          {details[item.agent_id]?.tokens && <span className="cortex-fleet-card__stats"><span className="cortex-fleet-card__activity-label">Assigned tokens</span><span>{formatCount(details[item.agent_id].tokens?.assigned_total_tokens_observed_sum ?? null) ?? NOT_REPORTED_TEXT}</span></span>}
          {item.context_used_percent != null && <span className="cortex-fleet-card__context"><Meter label={`Context used ${item.context_used_percent}%`} percent={item.context_used_percent} valueState={servedValueState(item.context_used_percent_value_state)} /><span>{item.context_used_percent}%</span></span>}
        </Pressable>
        </article>
      </BalancedCardGridItem>})}
    </BalancedCardGrid>
    </section>)}
    </div>
    {!online && view === undefined && <p className="cortex-overview__empty">No roster response is supplied for this selection.</p>}
    {!online && view !== undefined && displayGroups.length === 0 && <p className="cortex-overview__empty">The roster response for this selection returned no agents{view.complete ? '' : ', and does not verify that there are none'}.</p>}
    {online && online.items.length === 0 && <p className="cortex-overview__empty">The roster response returned no agents{online.complete ? '' : ', and does not verify that there are none'}.</p>}
    <div className="cortex-agent-actions" aria-label="Agent controls"><span>{selected.size ? `${selected.size} selected for commands` : 'Select agents to open commands'}</span>
      {selected.size > 0 && <>{commandActions.map(action => <Button key={action.id} variant="secondary" size="small" onClick={() => setCommand(action)}>{action.label}</Button>)}<Button variant="quiet" size="small" onClick={() => setSelected(new Map())}>Clear selection</Button></>}
    </div>
    {command && <FleetCommandDialog key={command.id} action={command} agents={[...selected.values()]} options={commandOptions} onRemove={remove} onClose={() => setCommand(null)} onEscapeDismiss={onClose} />}
  </>
}
