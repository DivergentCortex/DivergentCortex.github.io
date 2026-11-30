import { MonitorOff, SquareTerminal, Wrench, type LucideIcon } from 'lucide-react'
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
  /** Served share of the seat's context window in use, its display text and its band. */
  context: { percent: number | null; display: string | null; state?: ValueState }
  /** Help for the context row: what it measures and the view field it reads. */
  contextHelp: string
  /** Set for a seat Synapse does not watch (a desktop or VS Code seat): the card shows identity and this marker, and no signal, token or context rows. */
  unmonitored?: { label: string; tip: string } | null
  selected: boolean
  onToggle: () => void
  onOpen: () => void
}

/** An empty slot drawn as a quiet dashed mark, so a missing value reads as a gap and never as a sentence. */
function Empty({ label }: { label: string }) {
  return <span className="cortex-agent-card__empty" role="img" aria-label={label} />
}

function SignalRow({ icon: Icon, name, signal }: { icon: LucideIcon; name: string; signal: AgentSignal | null }) {
  const row = (
    <span className="cortex-agent-card__signal">
      <Icon size={13} aria-hidden className="cortex-agent-card__signal-icon" />
      <span className="cortex-agent-card__signal-name">{name}</span>
      {signal?.samples ? <ActivityStrip values={signal.samples} tone={signal.state === 'good' ? 'active' : 'muted'} label={signal.samplesLabel} compact /> : <span />}
      <span className="cortex-agent-card__signal-value">
        {signal?.label ? <StateValue state={signal.state}>{signal.age ? `${signal.label} · ${signal.age}` : signal.label}</StateValue> : <Empty label={`${name} not reported`} />}
      </span>
    </span>
  )
  return signal ? <Tooltip text={signal.tip}>{row}</Tooltip> : row
}

/** A compact agent card. The head carries the name, the status icon and the served working or silent counter; then identity, the task number with its status, the Terminal and Tools signals with their samples, and the context window in use. A seat Synapse does not watch shows identity and a not-monitored marker only. */
export function AgentCard({ name, provider, role, activity, status, statusTip, quiet, task, terminal, tools, tokensRate, tokensTotal, context, contextHelp, unmonitored, selected, onToggle, onOpen }: AgentCardProps) {
  const selectLabel = `Select ${name.agent_id}`
  return (
    <article className="cortex-agent-card" data-selected={selected} data-activity={activity ?? undefined} data-unmonitored={unmonitored ? true : undefined}>
      <SelectBox state={selected ? 'staged' : 'empty'} onToggle={onToggle} labels={{ empty: selectLabel, staged: selectLabel, done: selectLabel }} />
      <Pressable className="cortex-agent-card__open" onClick={onOpen} aria-label={`${name.agent_id}, ${unmonitored ? unmonitored.label : activity ?? 'activity not reported'}`}>
        <span className="cortex-agent-card__head">
          <span className="cortex-agent-card__name"><ProviderName provider={provider}>{name.name_agent ?? name.agent_id}</ProviderName></span>
          {name.name_instance && <span className="cortex-agent-card__instance">{name.name_instance}</span>}
          {unmonitored
            ? <Tooltip text={unmonitored.tip}><span className="cortex-agent-card__state cortex-agent-card__unmonitored"><MonitorOff size={14} aria-hidden />{unmonitored.label}</span></Tooltip>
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
          {name.name_provider && <span className="cortex-agent-card__chip"><ProviderName provider={provider} size={12} live={false}>{name.name_provider}</ProviderName></span>}
        </span>
        {task && (
          <span className="cortex-agent-card__task">
            <span className="cortex-agent-card__task-id">#{task.id}</span>
            {task.status && <span className="cortex-agent-card__chip" data-task-status={task.status}>{task.status}</span>}
            {task.reviews ? <span className="cortex-agent-card__chip">review {task.reviews}</span> : null}
          </span>
        )}
        {!unmonitored && (
          <span className="cortex-agent-card__signals">
            <SignalRow icon={SquareTerminal} name="Terminal" signal={terminal} />
            {(tools || terminal) && <SignalRow icon={Wrench} name="Tools" signal={tools} />}
          </span>
        )}
        {!unmonitored && (
          <Tooltip text={contextHelp}>
            <span className="cortex-agent-card__context">
              <span className="cortex-agent-card__context-label">Context</span>
              {context.percent !== null && context.display
                ? <><Meter label={`Context used ${context.display}`} percent={context.percent} valueState={context.state} /><StateValue state={context.state}>{context.display}</StateValue></>
                : <Empty label="context used not reported" />}
              {tokensRate && <span className="cortex-agent-card__tokens" title={tokensTotal ? `${tokensTotal} tokens in total` : undefined}>{tokensRate}</span>}
            </span>
          </Tooltip>
        )}
      </Pressable>
    </article>
  )
}
