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

export interface AgentCardProps {
  name: AgentNameParts
  /** The served model provider; it picks the name's colour and animated mark. */
  provider: string | null
  role: string | null
  /** The served activity word and its icon; the word sits in the status tooltip. */
  activity: string | null
  status?: StatusKey
  /** Served time since the agent last moved, as display text, and its band. */
  sinceMoved: string | null
  motionState?: ValueState
  /** Long served text the face does not print: the activity, any sample note and the last-seen time. */
  statusTip: string
  /** One served value per 15-second sample, oldest first: 1 moved, 0 still. */
  motion: ReadonlyArray<0 | 1 | null> | null
  motionLabel: string
  /** Served token rate and total, as display text. */
  tokensRate: string | null
  tokensTotal: string | null
  task: { id: number; title: string | null } | null
  /** Served share of the seat's context window in use, its display text and its band. */
  context: { percent: number | null; display: string | null; state?: ValueState }
  /** Help for the context row: what it measures and the view field it reads. */
  contextHelp: string
  selected: boolean
  onToggle: () => void
  onOpen: () => void
}

/** An empty slot drawn as a quiet dashed mark, so a missing value reads as a gap and never as a sentence. */
function Empty({ label }: { label: string }) {
  return <span className="cortex-agent-card__empty" role="img" aria-label={label} />
}

/** A compact agent card: the name split into agent, instance, project and provider, state as an icon and a served age, motion as bars, then the task, tokens and the context window in use. */
export function AgentCard({ name, provider, role, activity, status, sinceMoved, motionState, statusTip, motion, motionLabel, tokensRate, tokensTotal, task, context, contextHelp, selected, onToggle, onOpen }: AgentCardProps) {
  const selectLabel = `Select ${name.agent_id}`
  return (
    <article className="cortex-agent-card" data-selected={selected} data-activity={activity ?? undefined}>
      <SelectBox state={selected ? 'staged' : 'empty'} onToggle={onToggle} labels={{ empty: selectLabel, staged: selectLabel, done: selectLabel }} />
      <Pressable className="cortex-agent-card__open" onClick={onOpen} aria-label={`${name.agent_id}, ${activity ?? 'activity not reported'}`}>
        <span className="cortex-agent-card__head">
          <span className="cortex-agent-card__name"><ProviderName provider={provider}>{name.name_agent ?? name.agent_id}</ProviderName></span>
          {name.name_instance && <span className="cortex-agent-card__instance">{name.name_instance}</span>}
          <Tooltip text={statusTip}>
            <span className="cortex-agent-card__state">
              {status && <StatusIcon status={status} size={16} />}
              {sinceMoved ? <StateValue state={motionState}>{sinceMoved}</StateValue> : <Empty label="time since moved not reported" />}
            </span>
          </Tooltip>
        </span>
        <span className="cortex-agent-card__identity">
          {name.name_project && <span className="cortex-agent-card__chip"><ProjectSwatch project={name.name_project} />{name.name_project}</span>}
          {role && <span className="cortex-agent-card__chip" data-role={role}>{role}</span>}
          {name.name_provider && <span className="cortex-agent-card__chip"><ProviderName provider={provider} size={12} live={false}>{name.name_provider}</ProviderName></span>}
        </span>
        <span className="cortex-agent-card__task" title={task?.title ? `#${task.id} ${task.title}` : undefined}>
          {task ? <><span className="cortex-agent-card__task-id">#{task.id}</span>{task.title && <span className="cortex-agent-card__task-title">{task.title}</span>}</> : <Empty label="task not reported" />}
        </span>
        <span className="cortex-agent-card__motion">
          {motion ? <ActivityStrip values={motion} tone={motionState && motionState !== 'info' && motionState !== 'missing' ? 'active' : 'muted'} label={motionLabel} compact /> : <Empty label="motion not reported" />}
          <span className="cortex-agent-card__tokens">
            {tokensRate && tokensTotal ? `${tokensRate} · ${tokensTotal}` : <Empty label="tokens not reported" />}
          </span>
        </span>
        <Tooltip text={contextHelp}>
          <span className="cortex-agent-card__context">
            <span className="cortex-agent-card__context-label">Context</span>
            {context.percent !== null && context.display
              ? <><Meter label={`Context used ${context.display}`} percent={context.percent} valueState={context.state} /><StateValue state={context.state}>{context.display}</StateValue></>
              : <Empty label="context used not reported" />}
          </span>
        </Tooltip>
      </Pressable>
    </article>
  )
}
