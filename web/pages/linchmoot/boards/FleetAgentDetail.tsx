import { useState, type ReactNode } from 'react'
import { Button } from '@/core/components/Button'
import { RecessedWell, type WellTone } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { UtilityIcon, type StatusKey } from '@/core/components/icons/VisageIcons'
import type { SourceValue } from '@/core/components/SourceDialog'
import { useSeatDetail } from '../data/fleetDetail'
import { seatModel, seatModelLabel } from '../data/seatModels'
import { useSeatSignals, useTerminalPanes } from '../data/seatSignals'
import { CompactSeatButton } from './CompactSeatButton'
import { CodexModelDialog } from './CodexModelDialog'
import type { AgentRow } from './FleetBoard'
import { SeatRelief } from './SeatRelief'
import { formatCount } from '../format/count'
import {
  NOT_REPORTED_TEXT,
  activityTone,
  roleUtilityIcon,
  stateTone,
  statusIconKey,
  surfaceTone,
} from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { ProjectSwatch } from '@/core/components/ProjectMark'
import { ProviderName } from '@/core/components/ProviderName'
import type { TaskRow } from './TaskBoard'
import { Pressable } from '@/core/components/Pressable'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { OPERATOR_SESSION_PATH, OperatorSession } from './OperatorSession'

interface FactRowProps {
  tourReading?: string
  label: string
  tone?: WellTone
  utilityIcon?: string
  statusIcon?: StatusKey
  children: ReactNode
}

function FactRow({ label, tone = 'quiet', utilityIcon, statusIcon, children, tourReading }: FactRowProps) {
  return (
    <div className="cortex-agent-detail__row" data-tour-reading={tourReading}>
      <span className="cortex-agent-detail__label cortex-field-label">{utilityIcon && <UtilityIcon name={utilityIcon} size={14} />}{label}</span>
      <RecessedWell tone={tone} statusIcon={statusIcon} className="cortex-agent-detail__value">{children}</RecessedWell>
    </div>
  )
}

/** A served value in the tone of its kind; a value the response does not report stays quiet. */
function ValueRow({ label, value, kind, utilityIcon }: { label: string; value: string | number | null | undefined; kind: WellTone; utilityIcon: string }) {
  const reported = value !== null && value !== undefined
  if (import.meta.env.VITE_SHOWCASE && !reported) return null
  return (
    <FactRow label={label} tone={reported ? kind : 'quiet'} utilityIcon={utilityIcon}>
      {reported ? value : NOT_REPORTED_TEXT}
    </FactRow>
  )
}

/** A served list of task ids, shown as sent. */
function taskRefs(task_ids: readonly number[] | undefined): string | null {
  if (task_ids === undefined) return null
  return task_ids.map(task_id => `#${task_id}`).join(', ') || 'none'
}

function GroupHead({ icon, title }: { icon: string; title: string }) {
  return (
    <span className="cortex-agent-detail__group-title">
      <UtilityIcon name={icon} size={16} />
      <span>{title}</span>
    </span>
  )
}

function toRecord(value: unknown): Readonly<Record<string, SourceValue>> | null {
  return value && typeof value === 'object' ? (value as Readonly<Record<string, SourceValue>>) : null
}

/** Where the operator is: the way back is the button, the current view is a marked label that is not a control. */
function DetailTrail({ onBack, help }: { onBack: () => void; help: ReactNode }) {
  return (
    <nav className="cortex-agent-detail__nav" aria-label="Fleet breadcrumb">
      <Button variant="quiet" size="small" data-tour-all-agents onClick={onBack}>All agents</Button>
      <span className="cortex-agent-detail__separator" aria-hidden="true">›</span>
      <span className="cortex-agent-detail__here" aria-current="page">
        <UtilityIcon name="agent" size={14} />
        <span>Agent detail</span>
      </span>
      <span className="cortex-fleet-toolbar__spacer" />
      {help}
    </nav>
  )
}

interface FleetAgentDetailProps {
  agent: AgentRow
  onBack: () => void
  onOpenTask: (task: TaskRow) => void
}

export function FleetAgentDetail({ agent: seat, onBack, onOpenTask }: FleetAgentDetailProps) {
  const [modelOpen, setModelOpen] = useState(false)
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const detail = useSeatDetail(seat, authenticated)
  const agent = detail.agent
  const panes = useTerminalPanes(agent.project_path, Boolean(agent.tmux_session))
  const pane = panes.data?.rows.find(row => row.agent_id === agent.agent_id && row.session === agent.tmux_session)
  const model = pane ? seatModel({ ...agent, name_provider: agent.name_provider ?? seat.name_provider }, pane) : undefined
  const signals = useSeatSignals(agent.project_path, [agent], true)
  const context = signals.context.get(agent.agent_id)
  const terminal = signals.watched.get(agent.agent_id)
  const codexTerminal = authenticated && pane?.harness === 'codex'
  const worker = useLiveResponse<{ ok: boolean }>('/api/linchmoot/settings/codex-compaction', 15000, codexTerminal)
  const agentRecord = toRecord(agent)
  const { tokens, readiness, tasks } = detail
  const heldTasks = taskRefs(agent.relief?.task_ids)
  const activity = agent.activity ?? NOT_REPORTED_TEXT
  const status = agent.status ?? NOT_REPORTED_TEXT
  const lifecycle = agent.lifecycle ?? NOT_REPORTED_TEXT
  const runtimePresence = agent.runtime_presence ?? NOT_REPORTED_TEXT
  const surface = agent.surface ?? NOT_REPORTED_TEXT
  const reach = agent.advisor_reachable == null ? NOT_REPORTED_TEXT : agent.advisor_reachable ? 'reachable' : 'not reachable'
  const overviewHelp = <CardHelpButton entryKey="fleet_detail_overview" served={agentRecord} />

  return (
    <div className="cortex-agent-detail">
      <DetailTrail onBack={onBack} help={overviewHelp} />
      <SeatRelief agent={agent} onRelieved={onBack} />

      <Card
        title={agent.display_name ?? agent.agent_id}
        headingTreatment="elevated"
        provider={agent.model_provider}
        actions={
          <>
            <RecessedWell tone={activityTone(agent.activity)} statusIcon={statusIconKey(agent.activity)}>
              <span>Activity: {activity}</span>
            </RecessedWell>
            <RecessedWell tone={stateTone(agent.status)} statusIcon={statusIconKey(agent.status)}>
              <span>Status: {status}</span>
            </RecessedWell>
            <CardHelpButton entryKey="fleet_detail_overview" served={agentRecord} />
          </>
        }
      >
        <div className="cortex-agent-detail__hero-strip">
          <RecessedWell tone="quiet" className="cortex-agent-detail__provider">
            <ProviderName provider={agent.model_provider} size={16}>Provider: {agent.model_provider ?? NOT_REPORTED_TEXT}</ProviderName>
          </RecessedWell>
          <RecessedWell tone={model?.warning ? 'warning' : 'quiet'}>
            <span>{panes.pending ? 'Reading model…' : seatModelLabel(model)}</span>
            {model?.warning && <span>{model.warning}</span>}
          </RecessedWell>
          {codexTerminal && <>
            <Button variant="secondary" size="small" onClick={() => setModelOpen(true)}>Select model</Button>
            <CompactSeatButton agentId={agent.agent_id} available={worker.data?.ok === true} />
          </>}
          <RecessedWell tone="violet" utilityIcon={roleUtilityIcon(agent.role)}>
            <span>Role: {agent.role ?? NOT_REPORTED_TEXT}</span>
          </RecessedWell>
          <RecessedWell tone="quiet">
            <ProjectSwatch project={seat.name_project} />
            <span className="cortex-agent-detail__path">Project: {agent.name_project ?? seat.name_project ?? NOT_REPORTED_TEXT}</span>
          </RecessedWell>
          <RecessedWell tone={surfaceTone(agent.surface)} utilityIcon="terminal">
            <span>Surface: {surface}</span>
          </RecessedWell>
        </div>
      </Card>
      {modelOpen && <CodexModelDialog agents={[{ ...agent, name_provider: agent.name_provider ?? seat.name_provider }]} onClose={() => setModelOpen(false)} />}

      <BalancedCardGrid>
        <BalancedCardGridItem>
          <Card data-tour-context title={<GroupHead icon="terminal" title="Terminal and context" />}>
            <div className="cortex-agent-detail__facts">
              <FactRow tourReading="window" label="Context window" utilityIcon="tokens">{typeof context?.window === 'number' ? formatCount(context.window) : context?.window ?? NOT_REPORTED_TEXT}</FactRow>
              <FactRow tourReading="usage" label="Context" utilityIcon="tokens">{context ? `${Math.round(context.percent)}% ${context.remaining ? 'left' : 'used'}` : NOT_REPORTED_TEXT}</FactRow>
              <FactRow tourReading="movement" label="Terminal movement" utilityIcon="terminal" tone={terminal?.terminal_movement_state === 'fresh' ? 'ok' : 'quiet'}>
                {terminal?.terminal_movement_label ?? NOT_REPORTED_TEXT}
              </FactRow>
              <FactRow tourReading="tools" label="Tool activity" utilityIcon="evidence">{terminal?.tool_activity_label ?? NOT_REPORTED_TEXT}</FactRow>
            </div>
          </Card>
        </BalancedCardGridItem>
        <BalancedCardGridItem>
        <Card
          data-tour-identity title={<GroupHead icon="agent" title="Identity" />}
          actions={<CardHelpButton entryKey="fleet_detail_identity" served={agentRecord} />}
        >
          <div className="cortex-agent-detail__facts">
            <FactRow tourReading="agent-name" label="Agent name" utilityIcon="agent">{agent.name_agent ?? seat.name_agent ?? agent.agent_id}</FactRow>
            <FactRow label="Agent ID" utilityIcon="agent">{agent.agent_id}</FactRow>
            <FactRow tourReading="agent-project" label="Project" utilityIcon="agent">{agent.name_project ?? seat.name_project ?? NOT_REPORTED_TEXT}</FactRow>
            <FactRow label="Provider" utilityIcon="skill">
              <ProviderName provider={agent.model_provider}>{agent.model_provider ?? NOT_REPORTED_TEXT}</ProviderName>
            </FactRow>
            <FactRow tourReading="agent-role" label="Role" tone="violet" utilityIcon={roleUtilityIcon(agent.role)}>{agent.role ?? NOT_REPORTED_TEXT}</FactRow>
            <FactRow tourReading="agent-surface" label="Surface" tone={surfaceTone(agent.surface)} utilityIcon="terminal">{surface}</FactRow>
            {(!import.meta.env.VITE_SHOWCASE || agent.advisor_reachable != null) &&
              <FactRow label="Advisor reach" tone={agent.advisor_reachable ? 'ok' : 'quiet'} utilityIcon="advisor">{reach}</FactRow>}
          </div>
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="heartbeat" title="Liveness" />}
          actions={<CardHelpButton entryKey="fleet_detail_liveness" served={readiness ? { ...agentRecord, ...toRecord(readiness) } : agentRecord} />}
        >
          <div className="cortex-agent-detail__facts">
            <FactRow label="Status" tone={stateTone(agent.status)} statusIcon={statusIconKey(agent.status)}>{status}</FactRow>
            <FactRow label="Lifecycle" tone={stateTone(agent.lifecycle)} utilityIcon="sync">{lifecycle}</FactRow>
            <FactRow label="Runtime presence" tone={stateTone(agent.runtime_presence)} utilityIcon="heartbeat">{runtimePresence}</FactRow>
            <ValueRow label="Last seen" value={agent.last_seen_display} kind="frost" utilityIcon="history" />
            {readiness ? (
              <>
                <FactRow label="Readiness" tone={readiness.ready ? 'ok' : 'warning'} utilityIcon="complete">
                  {readiness.ready ? 'ready' : 'not ready'}
                </FactRow>
                <ValueRow label="Readiness reason" value={readiness.reason} kind="frost" utilityIcon="evidence" />
                <ValueRow label="Reservation" value={readiness.reservation_id} kind="violet" utilityIcon="ownership" />
              </>
            ) : (
              <FactRow label="Readiness" tone="warning" utilityIcon="noCapture">
                {detail.readinessError ?? 'Readiness unavailable'}
              </FactRow>
            )}
          </div>
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="task" title="Current work" />}
          actions={<CardHelpButton entryKey="fleet_detail_work" served={agentRecord} />}
        >
          <div className="cortex-agent-detail__facts">
            <FactRow label="Activity" tone={activityTone(agent.activity)} statusIcon={statusIconKey(agent.activity)}>{activity}</FactRow>
            <FactRow label="Activity group" tone={activityTone(agent.activity_group)} utilityIcon="queue">
              {agent.activity_group ?? NOT_REPORTED_TEXT}
            </FactRow>
            <ValueRow label="Last activity tool" value={agent.last_activity_tool} kind="frost" utilityIcon="skill" />
            <ValueRow label="Activity reason" value={agent.activity_reason?.summary} kind={activityTone(agent.activity)} utilityIcon="evidence" />
            <ValueRow label="Activity task" value={agent.activity_reason?.task_id != null ? `#${agent.activity_reason.task_id}` : null} kind="violet" utilityIcon="task" />
            <ValueRow label="Held tasks" value={heldTasks} kind="violet" utilityIcon="ownership" />
          </div>
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="docs" title="Version" />}
          actions={<CardHelpButton entryKey="fleet_detail_version" served={agentRecord} />}
        >
          <div className="cortex-agent-detail__facts">
            <ValueRow label="Running version" value={agent.running_version} kind="violet" utilityIcon="docs" />
            <ValueRow label="Seat key" value={agent.seat_key} kind="quiet" utilityIcon="ownership" />
            <ValueRow label="Instance" value={agent.instance_no} kind="violet" utilityIcon="agent" />
            <ValueRow label="Diverged count" value={agent.diverged_count} kind="violet" utilityIcon="evidence" />
          </div>
        </Card>
        </BalancedCardGridItem>
      </BalancedCardGrid>

      <Card
        title={<GroupHead icon="tokens" title="Observed work and tokens" />}
        actions={
          <>
            <RecessedWell tone={tokens ? 'frost' : 'warning'} utilityIcon={tokens ? 'tokens' : 'noCapture'}>
              {tokens ? 'Live' : 'Unavailable'}
            </RecessedWell>
            <CardHelpButton entryKey="fleet_detail_tokens" served={toRecord(tokens)} />
          </>
        }
      >
        {tokens ? (
          <BalancedCardGrid>
            <BalancedCardGridItem><ValueRow label="Assigned total tokens" value={formatCount(tokens.assigned_total_tokens_observed_sum)} kind="frost" utilityIcon="tokens" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Assigned output tokens" value={formatCount(tokens.assigned_output_tokens_observed_sum)} kind="frost" utilityIcon="tokens" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Tasks worked" value={tokens.tasks_worked} kind="violet" utilityIcon="task" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Tasks resolved" value={tokens.tasks_resolved} kind="violet" utilityIcon="complete" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Tasks reviewed" value={tokens.tasks_reviewed} kind="violet" utilityIcon="reviewer" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Rework submissions" value={tokens.rework_submissions} kind="violet" utilityIcon="reviewAttempts" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Work submissions" value={tokens.work_submissions} kind="violet" utilityIcon="evidence" /></BalancedCardGridItem>
            <BalancedCardGridItem><ValueRow label="Active work seconds" value={formatCount(tokens.active_work_seconds ?? null)} kind="violet" utilityIcon="history" /></BalancedCardGridItem>
          </BalancedCardGrid>
        ) : (
          session.isPending || detail.tokenPending ? <RecessedWell>Loading token data…</RecessedWell> :
            authenticated ? <UnservedNotice>{detail.tokenError ?? 'No token record reported'}</UnservedNotice> : <>
              <UnservedNotice>{session.error?.message ?? 'Sign in to read token data.'}</UnservedNotice>
              <OperatorSession />
            </>
        )}
      </Card>

      <BalancedCardGrid>
        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="task" title="Owned tasks" />}
          actions={
            <>
              {tasks && (
                <RecessedWell tone="violet" utilityIcon="task">
                  {tasks.returned} of {tasks.total} · {tasks.complete ? 'complete' : 'partial'}
                </RecessedWell>
              )}
              <CardHelpButton entryKey="fleet_detail_tasks" served={tasks ? { returned: tasks.returned ?? null, total: tasks.total, complete: tasks.complete ?? null } : null} />
            </>
          }
        >
          {tasks ? (
            <div className="cortex-agent-detail__list">
              {tasks.items.map(task => (
                <Pressable key={task.task_id} className="cortex-row cortex-row--button cortex-agent-detail__task-row" data-plain="" onClick={() => onOpenTask(task)}>
                  <RecessedWell tone="violet" utilityIcon="task">#{task.task_id}</RecessedWell>
                  <span className="cortex-agent-detail__task-title">{task.title}</span>
                  <RecessedWell tone={stateTone(task.status)} statusIcon={statusIconKey(task.status)}>{task.status}</RecessedWell>
                </Pressable>
              ))}
              {tasks.returned === 0 && (
                <RecessedWell tone="quiet" utilityIcon="task">0 tasks returned ({tasks.complete ? 'complete' : 'partial'})</RecessedWell>
              )}
            </div>
          ) : (
            <UnservedNotice>{detail.taskError ?? 'Loading owned tasks…'}</UnservedNotice>
          )}
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="thread" title="Recent thread activity" />}
          actions={<CardHelpButton entryKey="fleet_detail_thread" />}
        >
          {detail.thread ? <ol className="cortex-feed">
            {detail.thread.items.map(message => <li key={message.message_id} className="cortex-feed__item">
              <RecessedWell>{message.created_at}</RecessedWell> {message.body}
            </li>)}
            {detail.thread.items.length === 0 && <li>No authored posts returned.</li>}
          </ol> : <UnservedNotice>{detail.threadError ?? 'Loading authored posts…'}</UnservedNotice>}
        </Card>
        </BalancedCardGridItem>
      </BalancedCardGrid>
    </div>
  )
}
