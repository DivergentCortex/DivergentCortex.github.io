import type { CSSProperties, ReactNode } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { ProviderIcon, UtilityIcon, type StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import type { SourceValue } from '../../../../../foundation/frontend/src/core/components/SourceDialog'
import { readSeatDetail, readSeatRow } from '../data/fleetDetail'
import { readProjectDisplayName } from '../data/postApi'
import { formatCount } from '../format/count'
import {
  NOT_REPORTED_TEXT,
  activityTone,
  providerIconKey,
  roleUtilityIcon,
  stateTone,
  statusIconKey,
  surfaceTone,
} from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedState } from '../states/UnservedState'
import { projectColor, providerColor } from '../threads/threadAppearance'
import type { TaskRow } from './TaskBoard'

interface FactRowProps {
  label: string
  tone?: WellTone
  utilityIcon?: string
  statusIcon?: StatusKey
  children: ReactNode
}

function FactRow({ label, tone = 'quiet', utilityIcon, statusIcon, children }: FactRowProps) {
  return (
    <div className="synapse-fleet-detail__row">
      <RecessedWell tone="quiet" utilityIcon={utilityIcon} className="synapse-fleet-detail__label">{label}</RecessedWell>
      <RecessedWell tone={tone} statusIcon={statusIcon} className="synapse-fleet-detail__value">{children}</RecessedWell>
    </div>
  )
}

/** A served value in the tone of its kind; a value the response does not report stays quiet. */
function ValueRow({ label, value, kind, utilityIcon }: { label: string; value: string | number | null | undefined; kind: WellTone; utilityIcon: string }) {
  const reported = value !== null && value !== undefined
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
    <span className="synapse-fleet-detail__group-title">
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
    <nav className="synapse-fleet-detail__nav" aria-label="Fleet breadcrumb">
      <Button variant="quiet" size="small" onClick={onBack}>All agents</Button>
      <span className="synapse-fleet-detail__separator" aria-hidden="true">›</span>
      <span className="synapse-fleet-detail__here" aria-current="page">
        <UtilityIcon name="agent" size={14} />
        <span>Agent detail</span>
      </span>
      <span className="synapse-fleet-toolbar__spacer" />
      {help}
    </nav>
  )
}

interface FleetAgentDetailProps {
  agent_id: string
  onBack: () => void
  onOpenTask: (task: TaskRow) => void
}

/** One seat's detail from the grouped-read captures: identity, liveness, current work, version, tokens, owned tasks and thread activity. */
export function FleetAgentDetail({ agent_id, onBack, onOpenTask }: FleetAgentDetailProps) {
  const agent = readSeatRow(agent_id)
  if (!agent) {
    return (
      <div className="synapse-fleet-detail">
        <DetailTrail onBack={onBack} help={<CardHelpButton entryKey="fleet_detail_overview" />} />
        <Card title={agent_id}>
          <UnservedState>UNSERVED in capture: no GET /api/synapse/agents?view=roster row for agent_id={agent_id} (config/data/post_api/agents.json)</UnservedState>
        </Card>
      </div>
    )
  }

  const detail = readSeatDetail(agent_id)
  const providerAccent = providerColor(agent.model_provider)
  const providerKey = providerIconKey(agent.model_provider)
  const agentRecord = toRecord(agent)
  const tokens = detail?.tokens ?? null
  const readiness = detail?.readiness ?? null
  const tasks = detail?.tasks ?? null
  const heldTasks = taskRefs(agent.relief?.task_ids)
  const activity = agent.activity ?? NOT_REPORTED_TEXT
  const status = agent.status ?? NOT_REPORTED_TEXT
  const lifecycle = agent.lifecycle ?? NOT_REPORTED_TEXT
  const runtimePresence = agent.runtime_presence ?? NOT_REPORTED_TEXT
  const surface = agent.surface ?? NOT_REPORTED_TEXT
  const reach = agent.advisor_reachable == null ? NOT_REPORTED_TEXT : agent.advisor_reachable ? 'reachable' : 'not reachable'
  const overviewHelp = <CardHelpButton entryKey="fleet_detail_overview" served={agentRecord} />

  return (
    <div className="synapse-fleet-detail">
      <DetailTrail onBack={onBack} help={overviewHelp} />

      <Card
        title={agent.display_name ?? agent.agent_id}
        accent={providerAccent}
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
        <div className="synapse-fleet-detail__hero-strip">
          <RecessedWell tone="quiet" className="synapse-fleet-detail__provider" style={{ color: providerAccent }}>
            {providerKey && <ProviderIcon provider={providerKey} size={16} />}
            <span>Provider: {agent.model_provider ?? NOT_REPORTED_TEXT}</span>
          </RecessedWell>
          <RecessedWell tone="violet" utilityIcon={roleUtilityIcon(agent.role)}>
            <span>Role: {agent.role ?? NOT_REPORTED_TEXT}</span>
          </RecessedWell>
          <RecessedWell tone="quiet">
            <span className="cortex-overview__swatch" style={{ '--swatch': projectColor(readProjectDisplayName(agent.project_path)) } as CSSProperties} />
            <span className="synapse-fleet-detail__path">Project: {agent.project_path ?? NOT_REPORTED_TEXT}</span>
          </RecessedWell>
          <RecessedWell tone={surfaceTone(agent.surface)} utilityIcon="terminal">
            <span>Surface: {surface}</span>
          </RecessedWell>
        </div>
      </Card>

      <BalancedCardGrid>
        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="agent" title="Identity" />}
          actions={<CardHelpButton entryKey="fleet_detail_identity" served={agentRecord} />}
        >
          <div className="synapse-fleet-detail__facts">
            <FactRow label="Agent ID" utilityIcon="agent">{agent.agent_id}</FactRow>
            <FactRow label="Provider" utilityIcon="skill">
              <span className="synapse-fleet-detail__provider" style={{ color: providerAccent }}>
                {providerKey && <ProviderIcon provider={providerKey} size={14} />}
                <span>{agent.model_provider ?? NOT_REPORTED_TEXT}</span>
              </span>
            </FactRow>
            <ValueRow label="Role" value={agent.role} kind="violet" utilityIcon={roleUtilityIcon(agent.role)} />
            <FactRow label="Surface" tone={surfaceTone(agent.surface)} utilityIcon="terminal">{surface}</FactRow>
            <FactRow label="Advisor reach" tone={agent.advisor_reachable ? 'ok' : 'quiet'} utilityIcon="advisor">{reach}</FactRow>
          </div>
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="heartbeat" title="Liveness" />}
          actions={<CardHelpButton entryKey="fleet_detail_liveness" served={readiness ? { ...agentRecord, ...toRecord(readiness) } : agentRecord} />}
        >
          <div className="synapse-fleet-detail__facts">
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
                UNSERVED in capture: GET /api/synapse/agents?view=readiness&agent_id={agent.agent_id}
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
          <div className="synapse-fleet-detail__facts">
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
          <div className="synapse-fleet-detail__facts">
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
              {tokens ? 'captured post_api' : 'UNSERVED for seat'}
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
          <UnservedState>UNSERVED in capture: GET /api/synapse/agents?view=tokens&agent_id={agent.agent_id} (config/data/post_api/agents.json)</UnservedState>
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
              <CardHelpButton entryKey="fleet_detail_tasks" served={tasks ? { returned: tasks.returned, total: tasks.total, complete: tasks.complete } : null} />
            </>
          }
        >
          {tasks ? (
            <div className="synapse-fleet-detail__list">
              {tasks.items.map(task => (
                <button key={task.task_id} type="button" className="cortex-row cortex-row--button synapse-fleet-detail__task-row" data-plain="" onClick={() => onOpenTask(task)}>
                  <RecessedWell tone="violet" utilityIcon="task">#{task.task_id}</RecessedWell>
                  <span className="synapse-fleet-detail__task-title">{task.title}</span>
                  <RecessedWell tone={stateTone(task.status)} statusIcon={statusIconKey(task.status)}>{task.status}</RecessedWell>
                </button>
              ))}
              {tasks.returned === 0 && (
                <RecessedWell tone="quiet" utilityIcon="task">0 tasks returned ({tasks.complete ? 'complete' : 'partial'})</RecessedWell>
              )}
            </div>
          ) : (
            <UnservedState>UNSERVED in capture: GET /api/synapse/tasks?view=list&project_path={agent.project_path ?? NOT_REPORTED_TEXT}&owner_id={agent.agent_id} (config/data/post_api/tasks.json)</UnservedState>
          )}
        </Card>
        </BalancedCardGridItem>

        <BalancedCardGridItem>
        <Card
          title={<GroupHead icon="thread" title="Recent thread activity" />}
          actions={<CardHelpButton entryKey="fleet_detail_thread" />}
        >
          <UnservedState>UNSERVED: no grouped read serves both directions of this seat's thread activity. GET /api/synapse/thread?view=messages&sender_id={agent.agent_id} returns authored posts only and is not captured (config/data/post_api/messages.json).</UnservedState>
        </Card>
        </BalancedCardGridItem>
      </BalancedCardGrid>
    </div>
  )
}
