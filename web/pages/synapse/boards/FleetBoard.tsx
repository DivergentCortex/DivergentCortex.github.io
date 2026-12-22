import { readPreviewSeats } from '../../myelindrite/data/fleetPreview'
import { useState } from 'react'
import { CompactSeatButton } from './CompactSeatButton'
import '@/core/components/Fleet.css'
import { RecessedWell } from '@/core/components/RecessedWell'
import { AgentCard } from '@/core/components/AgentCard'
import type { TaskRow } from './TaskBoard'
import { Button } from '@/core/components/Button'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FleetToolbar } from './FleetToolbar'
import { DirectMessageDialog } from '../threads/DirectMessageDialog'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { useModalHistory } from '@/core/runtime/modalHistory'
import { OPERATOR_SESSION_PATH, operatorWriteHeaders } from './OperatorSession'
import { SeatReliefDialog } from './SeatRelief'
import { FleetAgentDetail } from './FleetAgentDetail'
import { FleetCommandDialog, type FleetCommandId } from './FleetCommandDialog'
import { CodexModelDialog } from './CodexModelDialog'
import { uploadAttachments } from '../threads/uploadAttachments'
import { SectionHeader } from '@/core/components/SectionHeader'
import type { FleetFilter, FleetScope } from './fleetFilter'
import { compactSeatName, presentRosterSeat, useRoster } from '../data/rosterViews'
import { useSeatSignals, withServedSignals } from '../data/seatSignals'
import { seatModelLabel } from '../data/seatModels'
import type { ServedProject } from '../data/liveApi'
import { Loader } from '@/core/loading/Loader'
import { NOT_REPORTED_TEXT, statusIconKey } from '../format/stateTone'
import { servedValueState } from '@/core/components/StateValue'

const commandActions = [
  ['skill', 'Skill'], ['mcp', 'MCP reconnect'], ['whisper', 'Whisper'], ['model', 'Select model'], ['relieve', 'Relieve'],
] as const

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
  /** Served kind of seat: monitored seats are watched by LinchMoot; marauder seats (desktop and VS Code) are not. */
  seat_kind?: string | null
  /** False when the served terminal inventory does not list the seat: LinchMoot's watcher does not watch it. */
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
  tmux_session?: string | null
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
interface FleetBoardProps { onTourAction?: (action: string) => void; projects: readonly ServedProject[]; scope: FleetScope | null; initialAgent?: AgentRow | null; onClearScope: () => void; onOpenTask: (task: TaskRow) => void }


export function FleetBoard({ projects, scope, initialAgent = null, onClearScope, onOpenTask, onTourAction }: FleetBoardProps) {
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const signedIn = !session.isError && session.data?.authenticated === true
  const worker = useLiveResponse<{ ok: boolean; worker_state: string }>('/api/synapse/settings/codex-compaction', 15000, signedIn)
  const compactionAvailable = !worker.isError && worker.data?.ok === true
    && ['running', 'disabled', 'scanning'].includes(worker.data.worker_state)
  const compactionUnavailable = worker.isError || (worker.data !== undefined && !compactionAvailable)
  const [agent, setAgent] = useState<AgentRow | null>(initialAgent)
  const [drilled, setDrilled] = useState(false)
  function backToRoster() { setAgent(null); setDrilled(false); onTourAction?.('roster') }
  useModalHistory(drilled && agent ? 1 : 0, backToRoster)
  const [filter, setFilter] = useState<FleetFilter>(scope?.activity ?? 'all')
  const [modelSearch, setModelSearch] = useState('')
  const [motionPaused, setMotionPaused] = useState(false)
  const projectPath = scope?.project_path ?? null
  const projectName = (path: string | null) => projects.find(project => project.project_path === path)?.display_name ?? path
  const roster = useRoster(projectPath, filter === 'all' ? null : filter, agent === null)
  const displayName = projectName(projectPath) ?? 'Online agents'
  const displayedView = roster.data
  const rosterSeats = (displayedView?.items ?? []).map(item => presentRosterSeat(item, projectName(item.project_path)))
  const signals = useSeatSignals(projectPath, rosterSeats, agent === null && filter !== 'offline')
  const modelQuery = filter === 'offline' ? '' : modelSearch.trim().toLowerCase()
  const searchTerms = modelQuery.split(/[\s-]+/).filter(Boolean)
  const [launched] = useState(readPreviewSeats)
  const previews = launched.filter(row => (!projectPath || row.project_path === projectPath)
    && (filter === 'all' || filter === 'active'))
  const models = new Map(signals.models)
  const previewRows = previews.map((seat): AgentRow => {
    models.set(seat.agent_id, { model: seat.model, effort: seat.effort })
    return {
      agent_id: seat.agent_id, display_name: seat.name_agent, name_agent: seat.name_agent,
      name_project: seat.project_path.split('/').at(-1) ?? null, project_path: seat.project_path,
      name_provider: seat.provider, model_provider: seat.provider, name_instance: 'i1',
      activity: 'working', activity_group: 'active', status: 'active', role: null,
      quiet_display: seat.resumed ? 'Resumed in demo' : 'Started in demo',
      last_seen_display: null, last_activity_tool: null, activity_reason: null,
      lifecycle: null, runtime_presence: null, running_version: null, surface: null,
    }
  })
  const rows = [...previewRows, ...rosterSeats.filter(row => !previews.some(seat => seat.agent_id === row.agent_id))]
  const suppliedRows = rows
    .filter(item => searchTerms.every(term => seatModelLabel(models.get(item.agent_id)).toLowerCase().includes(term)))
    .map(item => withServedSignals(item, signals))
  const [selected, setSelected] = useState<ReadonlyMap<string, AgentRow>>(() => new Map())
  const [command, setCommand] = useState<FleetCommandId | null>(null)
  const selectedRows = suppliedRows.filter(item => selected.has(item.agent_id))
  const modelTargets = selectedRows.filter(item => item.name_provider === 'codex' && item.terminal_watched === true && item.tmux_session)
  const [modelSelection, setModelSelection] = useState<readonly AgentRow[]>([])
  const allSelected = suppliedRows.length > 0 && suppliedRows.length === selectedRows.length
  async function whisper(body: string, files: readonly File[]) {
    const headers = await operatorWriteHeaders()
    const agents = selectedRows
    const outcomes = await Promise.allSettled(agents.map(async agent => {
      if (files.length && !agent.project_path) throw new Error('No project is served for this seat, so the screenshot cannot be stored.')
      const attachments = files.length && agent.project_path ? await uploadAttachments(agent.project_path, files) : []
      const result = await sendJson<{ ok: boolean; message_id: number; attachments?: readonly unknown[] }>('/api/synapse/command/send-message', {
        recipient_id: agent.agent_id, body, ...(attachments.length ? { attachments } : {}),
      }, { headers })
      if (!result.ok || !Number.isInteger(result.message_id)) throw new Error('Delivery was not confirmed.')
      if (attachments.length && result.attachments?.length !== attachments.length) {
        throw new Error('LinchMoot delivered the message without the screenshot. The screenshot route is not live yet.')
      }
    }))
    const failures = outcomes.flatMap((outcome, index) => outcome.status === 'rejected'
      ? [`${agents[index].agent_id}: ${outcome.reason instanceof Error ? outcome.reason.message : 'Delivery failed'}`] : [])
    return { posted: `Sent to ${outcomes.length - failures.length} of ${outcomes.length} selected agents`, failures }
  }
  function toggleAll() {
    setSelected(allSelected ? new Map() : new Map(suppliedRows.map(item => [item.agent_id, item] as const)))
  }
  function toggle(item: AgentRow) {
    if (!selected.has(item.agent_id)) onTourAction?.('select')
    setSelected(previous => {
      const next = new Map(previous)
      if (next.has(item.agent_id)) next.delete(item.agent_id)
      else next.set(item.agent_id, item)
      return next
    })
  }
  const selectedAgent = selectedRows.length === 1 ? selectedRows[0] : undefined
  const reliefTargets = import.meta.env.VITE_SHOWCASE && filter !== 'offline'
    ? selectedRows
    : selectedAgent?.relief?.eligible ? [selectedAgent] : []
  if (agent) return <FleetAgentDetail agent={agent} onBack={backToRoster} onOpenTask={onOpenTask} />
  return <>
    <FleetToolbar filter={filter} onFilter={next => { setFilter(next); setSelected(new Map()) }} motionPaused={motionPaused} onToggleMotion={() => setMotionPaused(previous => !previous)}
      modelSearch={modelSearch} onModelSearch={next => { setModelSearch(next); setSelected(new Map()) }}
      allSelected={allSelected} hasAgents={suppliedRows.length > 0} onToggleSelectAll={toggleAll} scopeLabel={scope ? displayName : null} onClearScope={() => { onClearScope(); setFilter('all'); setSelected(new Map()) }} />
    <div className="cortex-fleet" data-motion={motionPaused ? 'paused' : 'running'}>
      <SectionHeader title={projectPath ? displayName : filter === 'offline' ? 'Offline agents' : 'Online agents'}
        meta={<>{displayedView && <RecessedWell tone="frost" role="status">
          {modelQuery ? `${suppliedRows.length} agents match` : displayedView.complete || previews.length ? `${rows.length} agents`
            : `${displayedView.returned ?? displayedView.items.length}${displayedView.available === undefined ? '' : ` of ${displayedView.available}`} agents shown`}
        </RecessedWell>}
        {signedIn && filter !== 'offline' && compactionUnavailable &&
          <RecessedWell tone="warning" statusIcon="attention" role="status">Codex compaction unavailable</RecessedWell>}
        {signedIn && filter !== 'offline' && compactionAvailable && worker.data?.worker_state === 'disabled' &&
          <RecessedWell tone="quiet" statusIcon="paused" role="status" tooltip="Manual compaction is available.">Automatic compaction off</RecessedWell>}
        </>} />
      <BalancedCardGrid>
        {suppliedRows.map(item => {
          const context = signals.context.get(item.agent_id)
          const model = models.get(item.agent_id)
          const contextDetails = context && [
            context.used == null ? null : `${context.estimated ? '≈' : ''}${typeof context.used === 'number' ? context.used.toLocaleString() : context.used} used`,
            context.window == null ? null : `${typeof context.window === 'number' ? context.window.toLocaleString() : context.window} window`,
          ].filter(Boolean).join(' · ')
          return <BalancedCardGridItem key={item.agent_id} size="normal">
        <AgentCard
          name={{ ...item, name_agent: compactSeatName(item, item.name_project) }} provider={item.model_provider} role={item.role} activity={item.activity}
          status={statusIconKey(item.activity) ?? statusIconKey(item.status)}
          statusTip={statusTip(item)}
          quiet={item.quiet_display ? { display: item.quiet_display, state: servedValueState(item.quiet_value_state) } : null}
          task={item.activity_reason?.task_id != null ? { id: item.activity_reason.task_id, status: item.task_status ?? null, reviews: item.task_review_attempts ?? null } : null}
          terminal={item.terminal_movement_state ? { label: item.terminal_movement_label ?? null, age: item.terminal_movement_age_display ?? null, state: servedValueState(item.terminal_movement_value_state), samples: item.terminal_frame_samples ?? null, samplesLabel: 'Recent terminal observations, oldest first', tip: 'Whether the terminal frame changed between samples.' } : null}
          tools={item.tool_activity_state
            ? { label: item.tool_activity_label ?? null, age: item.tool_activity_age_display ?? null, state: servedValueState(item.tool_activity_value_state), samples: item.tool_call_samples ?? null, samplesLabel: 'Recent tool observations, oldest first', tip: `LinchMoot tool watcher.${item.tool_last_name ? ` Last tool: ${item.tool_last_name}.` : ''}` }
            : item.last_activity_tool && filter !== 'offline'
              ? { label: item.last_activity_tool, age: null, samples: null, samplesLabel: '', tip: 'Last tool recorded by the LinchMoot roster.' }
              : null}
          tokensRate={item.tokens_per_minute_display ?? null} tokensTotal={item.tokens_total_display ?? null}
          context={filter === 'offline' ? null : {
            percent: context?.percent ?? null,
            display: context ? `${Math.round(context.percent)}% ${context.remaining ? 'left' : 'used'}` : null,
            remaining: context?.remaining,
            details: contextDetails || undefined,
          }}
          weekly_left_pct={signals.paneRows.get(item.agent_id)?.weekly_left_pct ?? null}
          usage_5h_pct={signals.paneRows.get(item.agent_id)?.usage_5h_pct ?? null}
          contextHelp={context ? `${context.source}. ${context.remaining ? 'Context remaining as reported by the provider.' : 'Context used as reported by the provider.'}` : 'No current context reading was reported for this seat.'}
          model={filter !== 'offline' && model ? { label: [model.model, model.effort].filter(Boolean).join(' · '),
            warning: Boolean(model.warning), help: model.warning ?? 'Model and effort for this session.' } : undefined}
          unmonitored={item.terminal_watched === false || (filter !== 'offline' && item.seat_kind === 'marauder' && !item.terminal_watched)
            ? { label: 'Terminal not monitored', tip: 'The LinchMoot terminal watcher has no session for this seat.' }
            : null}
          selected={selected.has(item.agent_id)} onToggle={() => toggle(item)} onOpen={() => { setAgent(item); setDrilled(true) }}
          actions={signedIn && item.name_provider === 'codex' && item.terminal_watched === true && filter !== 'offline'
            ? <CompactSeatButton agentId={item.agent_id} available={compactionAvailable} /> : null}
        />
        </BalancedCardGridItem>
        })}
      </BalancedCardGrid>
    </div>
    {roster.pending && <Loader />}
    {roster.error && <RecessedWell tone="warning" statusIcon="attention" role="status">{roster.error}</RecessedWell>}
    {displayedView && rows.length === 0 && <RecessedWell role="status">No agents for this selection.</RecessedWell>}
    {modelQuery && displayedView && rows.length > 0 && suppliedRows.length === 0 &&
      <RecessedWell tone="quiet" role="status">No agents match this model or effort.</RecessedWell>}
    {selectedRows.length > 0 && <div className="cortex-agent-actions" aria-label="Agent controls"><RecessedWell>{selectedRows.length} selected</RecessedWell>
      {commandActions.map(([id, label]) => <Button key={id} data-tour-fleet-command={id} variant="secondary" size="small"
        disabled={(id === 'relieve' && reliefTargets.length === 0) || (id === 'model' && (filter === 'offline' || modelTargets.length === 0))}
        title={id === 'relieve' ? reliefTargets.length ? 'Relieve selected agents' : selectedAgent?.relief?.refused_reason ?? 'Select an eligible agent to relieve'
          : id === 'model' ? 'Selected Codex sessions with watched terminals' : undefined}
        onClick={() => { if (id === 'model') setModelSelection(modelTargets); setCommand(id); onTourAction?.(id) }}>{label}</Button>)}<Button variant="quiet" size="small" onClick={() => setSelected(new Map())}>Clear selection</Button>
    </div>}
    {command === 'relieve' && reliefTargets.length > 0 && <SeatReliefDialog agent={reliefTargets[0]} agents={reliefTargets}
      onClose={() => setCommand(null)} onRelieved={() => { setSelected(new Map()); setCommand(null) }} />}
    {command === 'whisper' && <DirectMessageDialog title="Whisper"
      destination={selectedRows.map(item => `${item.display_name ?? item.agent_id} (${seatModelLabel(models.get(item.agent_id))})`).join(', ')}
      onSend={whisper} onClose={completed => { setCommand(null); onTourAction?.(completed ? 'whisper-close' : 'whisper-cancel') }} />}
    {command === 'model' && <CodexModelDialog agents={modelSelection} onClose={() => setCommand(null)} />}
    {(command === 'skill' || command === 'mcp') && <FleetCommandDialog key={command} action={command} agents={selectedRows} models={signals.models} onClose={completed => { setCommand(null); if (command === 'skill') onTourAction?.(completed ? 'skill-close' : 'skill-cancel') }} />}
  </>
}
