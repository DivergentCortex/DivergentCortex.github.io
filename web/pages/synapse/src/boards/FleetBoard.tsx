import { useState, type CSSProperties } from 'react'
import { ProjectSwatch } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { AgentCard } from '../../../../../foundation/frontend/src/core/components/AgentCard'
import type { TaskRow } from './TaskBoard'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FleetToolbar } from './FleetToolbar'
import { FleetAgentDetail } from './FleetAgentDetail'
import { FleetCommandDialog, type FleetCommandAction } from './FleetCommandDialog'
import { readCommandOptions } from '../data/commandOptions'
import { showcasePageConfig } from '../data/showcaseData'
import type { FleetFilter, FleetScope } from './fleetFilter'
import { rosterViewKey, type OnlineRoster, type RosterViews } from '../data/rosterViews'
import { NOT_REPORTED_TEXT, statusIconKey } from '../format/stateTone'
import { SnapshotStamp } from '../../../../../foundation/frontend/src/core/components/SnapshotStamp'
import { servedValueState } from '../../../../../foundation/frontend/src/core/components/StateValue'
import { viewingLabel } from '../data/postApi'

const commandActions = showcasePageConfig.strings.fleet.actions as readonly FleetCommandAction[]
const commandOptions = readCommandOptions()

/** What the card face does not print, read on hover of the status: the served activity, the served reason and the last-seen time. */
function statusTip(agent: AgentRow): string {
  return [agent.activity ?? NOT_REPORTED_TEXT, agent.activity_reason?.summary, `last seen ${agent.last_seen_display ?? NOT_REPORTED_TEXT}`]
    .filter(Boolean).join(' · ')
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
  /** The served parts of agent_id; the card shows each in its own place. */
  name_project: string | null
  name_agent: string | null
  name_instance: string | null
  name_provider: string | null
  /** Served kind of seat: monitored seats are watched by Synapse; marauder seats (desktop and VS Code) are not. */
  seat_kind?: string | null
  /** False when the served terminal inventory does not list the seat: Synapse's watcher does not watch it. */
  terminal_watched?: boolean
  /** Served working or silent counter: the state, its display text and its band. */
  seconds_since_moved?: number | null
  quiet_state?: string | null
  quiet_display?: string | null
  quiet_value_state?: string | null
  /** Served terminal movement from the tmux watcher: state, label, age, band and recent frame-change samples. */
  terminal_movement_state?: string | null
  terminal_movement_label?: string | null
  terminal_movement_age_display?: string | null
  terminal_movement_value_state?: string | null
  terminal_frame_samples?: ReadonlyArray<0 | 1 | null> | null
  /** Served tool activity from the tool-call watcher: state, label, age, band, recent tool-call samples and the last tool. */
  tool_activity_state?: string | null
  tool_activity_label?: string | null
  tool_activity_age_display?: string | null
  tool_activity_value_state?: string | null
  tool_call_samples?: ReadonlyArray<0 | 1 | null> | null
  tool_last_name?: string | null
  /** Served status and review count of the task the seat holds. */
  task_status?: string | null
  task_review_attempts?: number | null
  tokens_per_minute?: number | null
  tokens_per_minute_display?: string | null
  tokens_total?: number | null
  tokens_total_display?: string | null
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
  context_used_percent_display?: string | null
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
interface FleetBoardProps { roster: OnlineRoster | null; rosterViews: RosterViews; scope: FleetScope | null; initialAgent?: AgentRow | null; onClearScope: () => void; onOpenTask: (task: TaskRow) => void; onClose: () => void }

/** The roster and each agent's detail are supplied responses; the board looks one up by its key and renders it as returned. A drill-down from a project lane opens on that agent's detail. */
export function FleetBoard({ roster, rosterViews, scope, initialAgent = null, onClearScope, onOpenTask, onClose }: FleetBoardProps) {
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
      allSelected={allSelected} onToggleSelectAll={toggleAll} scopeLabel={scope ? viewingLabel(scope.project_path) : null} onClearScope={onClearScope} />
    <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{viewingLabel(scope?.project_path ?? null)}</span>
    <div className="cortex-fleet" data-motion={motionPaused ? 'paused' : 'running'}>
    {displayedView && <span className="cortex-overview__subtitle" role="status">{displayedView.available === undefined ? `${displayedView.returned ?? 0} agents returned` : `${displayedView.returned ?? 0} of ${displayedView.available} agents returned`}{displayedView.complete ? '' : displayedView.available === undefined ? ', the total is not verified' : ', more available'} · <SnapshotStamp capturedAt={displayedView.captured_at_local} ageSeconds={displayedView.captured_age_seconds} /></span>}
    {displayGroups.map(group => <section className="cortex-overview__group" key={group.project_path || group.display_name} aria-label={group.display_name ?? group.project_path}>
      <div className="cortex-overview__group-head"><ProjectSwatch project={group.display_name} /><span className="cortex-overview__group-name">{group.display_name ?? group.project_path}</span><span className="cortex-overview__rule" /></div>
    <BalancedCardGrid>
      {group.items.map(item => {
        return <BalancedCardGridItem key={item.agent_id} size="normal">
        <AgentCard
          name={item} provider={item.model_provider} role={item.role} activity={item.activity}
          status={statusIconKey(item.activity) ?? statusIconKey(item.status)}
          statusTip={statusTip(item)}
          quiet={item.quiet_display ? { display: item.quiet_display, state: servedValueState(item.quiet_value_state) } : null}
          task={item.activity_reason?.task_id != null ? { id: item.activity_reason.task_id, status: item.task_status ?? null, reviews: item.task_review_attempts ?? null } : null}
          terminal={item.terminal_movement_state ? { label: item.terminal_movement_label ?? null, age: item.terminal_movement_age_display ?? null, state: servedValueState(item.terminal_movement_value_state), samples: item.terminal_frame_samples ?? null, samplesLabel: 'Terminal frame changes over the last two minutes, one bar per 15-second sample', tip: `Terminal: whether the tmux frame changed, from the terminal watcher's terminal_movement_state. ${item.terminal_movement_label ?? ''} ${item.terminal_movement_age_display ?? ''}`.trim() } : null}
          tools={item.tool_activity_state ? { label: item.tool_activity_label ?? null, age: item.tool_activity_age_display ?? null, state: servedValueState(item.tool_activity_value_state), samples: item.tool_call_samples ?? null, samplesLabel: 'Tool calls over the last two minutes, one bar per 15-second sample', tip: `Tools: whether the seat made a tool call, from tool_activity_state.${item.tool_last_name ? ` Last tool ${item.tool_last_name}.` : ''}` } : null}
          tokensRate={item.tokens_per_minute_display ?? null} tokensTotal={item.tokens_total_display ?? null}
          context={{ percent: item.context_used_percent ?? null, display: item.context_used_percent_display ?? null, state: servedValueState(item.context_used_percent_value_state) }}
          contextHelp="Context: the share of this seat's context window in use, from the context view's percent_used, coloured by its served band. The rate beside it is tokens per minute."
          unmonitored={item.seat_kind === 'marauder' || item.terminal_watched === false ? { label: 'Not monitored', tip: 'Desktop or VS Code seat. The terminal watcher\'s served inventory does not list it, so Synapse does not watch its terminal, tool calls or context window, and the card shows identity only.' } : null}
          selected={selected.has(item.agent_id)} onToggle={() => toggle(item)} onOpen={() => setAgent(item)}
        />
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
