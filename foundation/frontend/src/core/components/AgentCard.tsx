import { MonitorOff, SquareTerminal, Wrench, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ActivityStrip } from './ActivityStrip'
import { Meter } from './Meter'
import { ProjectSwatch } from './ProjectMark'
import { ProviderName } from './ProviderName'
import { Pressable } from './Pressable'
import { SelectBox } from './SelectBox'
import { StateValue, type ValueState } from './StateValue'
import { Tooltip } from './Tooltip'
import { StatusIcon, type StatusKey } from './icons/VisageIcons'
import './AgentCard.css'

/** The served parts of an agent's name. The card shows every part in its own place; none is dropped. */
export interface AgentNameParts {
  /** The full served agent id, read by assistive text and the select box. */
  agent_id: string
  name_project: string | null
  name_agent: string | null
  name_instance: string | null
  name_provider: string | null
}

/** One watched signal on a seat, as the view serves it: its label (Active, Unchanged, Observing), age, band and recent samples. */
export interface AgentSignal {
  label: string | null
  age: string | null
  state?: ValueState
  /** One served value per sample, oldest first: 1 changed, 0 still, null not observed. */
  samples: ReadonlyArray<0 | 1 | null> | null
  /** What the samples cover, read by assistive tech. */
  samplesLabel: string
  /** Hover text: what the signal watches and any served detail, such as the last tool. */
  tip: string
}

export interface AgentCardProps {
  name: AgentNameParts
  /** The served model provider; it picks the name's colour and animated mark. */
  provider: string | null
  role: string | null
  /** The served activity word; it picks the status icon and sits in the status tooltip. */
  activity: string | null
  status?: StatusKey
  /** Long served text the face does not print: the activity, the served reason and the last-seen time. */
  statusTip: string
  /** Served working or silent counter beside the status, as display text, and its band. */
  quiet: { display: string; state?: ValueState } | null
  /** The task the seat holds: its number, served status and review count. No title; the detail opens the task. */
  task: { id: number; status: string | null; reviews: number | null } | null
  terminal: AgentSignal | null
  tools: AgentSignal | null
  /** Served token rate and total, as display text. */
  tokensRate: string | null
  tokensTotal: string | null
  /** The live context reading may report either used or remaining capacity. */
  context: { percent: number | null; display: string | null; remaining?: boolean; details?: string; state?: ValueState } | null
  /** Help for the context row: what it measures and the view field it reads. */
  contextHelp: string
  weekly_left_pct?: number | null
  usage_5h_pct?: number | null
  model?: { label: string; help: string; warning?: boolean }
  /** Marks the absence of terminal monitoring independently of tool and context telemetry. */
  unmonitored?: { label: string; tip: string } | null
  selected: boolean
  onToggle?: () => void
  onOpen: () => void
  actions?: ReactNode
}

/** An empty slot drawn as a quiet dashed mark, so a missing value reads as a gap and never as a sentence. */
function Empty({ label }: { label: string }) {
  return <span className="cortex-agent-card__empty" role="img" aria-label={label} />
}

function signalLabel(name: string, signal: AgentSignal): string {
  return [name, signal.label, signal.age, signal.tip].filter(Boolean).join(' · ')
}

function SignalRow({ icon: Icon, name, signal }: { icon: LucideIcon; name: string; signal: AgentSignal }) {
  const label = signalLabel(name, signal)
  return <Tooltip text={label}>
    <span className="cortex-agent-card__signal" role="img" aria-label={label}>
      <Icon size={13} aria-hidden className="cortex-agent-card__signal-icon" />
      {signal.samples?.length
        ? <ActivityStrip values={signal.samples} tone={signal.state === 'missing' ? 'muted' : 'active'} label={signal.samplesLabel} compact />
        : signal.label || signal.age ? null : <Empty label={`${name} history not reported`} />}
      {(signal.label || signal.age) && <span className="cortex-agent-card__signal-text" data-value-state={signal.state}>{[signal.label, signal.age].filter(Boolean).join(' · ')}</span>}
    </span>
  </Tooltip>
}

/** A compact agent card with independently available terminal, tool, and context readings. */
export function AgentCard({ name, provider, role, activity, status, statusTip, quiet, task, terminal, tools, tokensRate, tokensTotal, context, contextHelp, weekly_left_pct, usage_5h_pct, model, unmonitored, selected, onToggle, onOpen, actions }: AgentCardProps) {
  const selectLabel = `Select ${name.agent_id}`
  const tokenHelp = ['Context', context?.display, contextHelp, context?.details, tokensRate && `${tokensRate} tokens per minute`, tokensTotal && `${tokensTotal} tokens in total`]
    .filter(Boolean).join(' · ')
  const providerLabel = [name.name_provider, model?.label].filter(Boolean).join(' · ')
  const providerHelp = [providerLabel, model?.help].filter(Boolean).join('. ')
  const description = [providerHelp, terminal && signalLabel('Terminal', terminal),
    tools && signalLabel('Tools', tools), context && tokenHelp].filter(Boolean).join('. ')
  return (
    <article className="cortex-agent-card" data-selected={selected} data-activity={activity ?? undefined} data-unmonitored={unmonitored ? true : undefined}>
      {onToggle && <SelectBox state={selected ? 'staged' : 'empty'} onToggle={onToggle} labels={{ empty: selectLabel, staged: selectLabel, done: selectLabel }} />}
      <Pressable className="cortex-agent-card__open" onClick={onOpen} aria-label={`${name.agent_id}, ${unmonitored ? unmonitored.label : activity ?? 'activity not reported'}`}
        aria-description={description || undefined}>
        <span className="cortex-agent-card__head">
          <span className="cortex-agent-card__name" title={name.agent_id}><ProviderName provider={provider}>{name.name_agent ?? name.agent_id}</ProviderName></span>
          {name.name_instance && <span className="cortex-agent-card__instance">{name.name_instance}</span>}
          {unmonitored
            ? <span className="cortex-agent-card__state">
                <Tooltip text={statusTip}><span>{status && <StatusIcon status={status} size={16} />}</span></Tooltip>
                <Tooltip text={unmonitored.tip}><span className="cortex-agent-card__unmonitored"><MonitorOff size={14} aria-label={unmonitored.label} /></span></Tooltip>
              </span>
            : <Tooltip text={statusTip}>
                <span className="cortex-agent-card__state">
                  {status && <StatusIcon status={status} size={16} />}
                  {quiet && <StateValue state={quiet.state}>{quiet.display}</StateValue>}
                </span>
              </Tooltip>}
        </span>
        <span className="cortex-agent-card__identity">
          {name.name_project && <span className="cortex-agent-card__chip"><ProjectSwatch project={name.name_project} />{name.name_project}</span>}
          {role && <span className="cortex-agent-card__chip" data-role={role}>{role}</span>}
        </span>
        {providerLabel && <Tooltip text={providerHelp}>
          <span className="cortex-agent-card__chip cortex-agent-card__provider">
            <ProviderName provider={provider} size={12} live={false}>{providerLabel}</ProviderName>
            {model?.warning && <StatusIcon status="attention" size={13} />}
          </span>
        </Tooltip>}
        {task && (
          <span className="cortex-agent-card__task">
            <span className="cortex-agent-card__chip">#{task.id}</span>
            {task.status && <span className="cortex-agent-card__chip" data-task-status={task.status}>{task.status}</span>}
            {task.reviews ? <span className="cortex-agent-card__chip">review {task.reviews}</span> : null}
          </span>
        )}
        {(terminal || tools) && (
          <span className="cortex-agent-card__signals">
            {terminal && <SignalRow icon={SquareTerminal} name="Terminal" signal={terminal} />}
            {tools && <SignalRow icon={Wrench} name="Tools" signal={tools} />}
          </span>
        )}
        <span className="cortex-agent-card__meters">
          <Tooltip text={tokenHelp}>
            <span className="cortex-agent-card__context">
              <span>Context</span>
              {context?.percent != null && context.display
                ? <><StateValue state={context.state}>{context.display}</StateValue><Meter label={context.remaining ? 'Context remaining' : 'Context used'} percent={context.percent} valueState={context.state} /></>
                : <StateValue state="missing">Unavailable</StateValue>}
            </span>
          </Tooltip>
          <span className="cortex-agent-card__context">
            <span>5-hour</span>
            {usage_5h_pct != null ? <><StateValue>{usage_5h_pct}%</StateValue><Meter label="5-hour usage" percent={usage_5h_pct} /></> : <StateValue state="missing">Unavailable</StateValue>}
          </span>
          <span className="cortex-agent-card__context">
            <span>Weekly</span>
            {weekly_left_pct != null ? <><StateValue>{weekly_left_pct}% left</StateValue><Meter label="Weekly remaining" percent={weekly_left_pct} /></> : <StateValue state="missing">Unavailable</StateValue>}
          </span>
        </span>
      </Pressable>
      {actions}
    </article>
  )
}
