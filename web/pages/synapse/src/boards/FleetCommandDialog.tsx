import { useState, type CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { ChoiceTile, ChoiceTiles } from '../../../../../foundation/frontend/src/core/components/ChoiceTile'
import { ContentState } from '../../../../../foundation/frontend/src/core/components/ContentState'
import { Dialog, DialogHeading } from '../../../../../foundation/frontend/src/core/components/Dialog'
import { Input, Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { SelectionList, type SelectionListItem } from '../../../../../foundation/frontend/src/core/components/SelectionList'
import { ProviderIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import type { CommandOptionList, CommandOptions } from '../data/commandOptions'
import { NOT_REPORTED_TEXT, providerIconKey } from '../format/stateTone'
import { providerColor } from '../threads/threadAppearance'
import type { AgentRow } from './FleetBoard'

export type FleetCommandId = 'skill' | 'command' | 'mcp' | 'whisper' | 'relieve'
export interface FleetCommandAction { id: FleetCommandId; label: string }

interface FleetCommandDialogProps {
  action: FleetCommandAction
  agents: readonly AgentRow[]
  options: CommandOptions | null
  onRemove: (agent_id: string) => void
  onClose: () => void
  onEscapeDismiss: () => void
}

const optionReads: Partial<Record<FleetCommandId, string>> = { skill: 'skill list', command: 'slash command list', mcp: 'MCP server list' }
const pickLabels: Partial<Record<FleetCommandId, string>> = { skill: 'Choose a skill', command: 'Choose a slash command', mcp: 'Choose an MCP server to reload' }

/** The served relief note for one agent: whether it can be relieved and the tasks it holds. */
function reliefNote(agent: AgentRow): Pick<SelectionListItem, 'note' | 'noteTone'> {
  const relief = agent.relief
  if (!relief) return { note: 'Relief not reported', noteTone: 'quiet' }
  if (!relief.eligible) return { note: relief.refused_reason ?? 'Cannot be relieved', noteTone: 'critical' }
  if (relief.task_ids.length) return { note: `Holds ${relief.task_ids.map(id => '#' + id).join(', ')}`, noteTone: 'warning' }
  return { note: relief.holds_work ? 'Holds work' : 'Holds no work', noteTone: relief.holds_work ? 'warning' : 'ok' }
}

/** One fleet command for the selected agents: the agents it goes to, the served options to pick from or the message to send, and the confirmation. Nothing is sent from the showcase. */
export function FleetCommandDialog({ action, agents, options, onRemove, onClose, onEscapeDismiss }: FleetCommandDialogProps) {
  const [choice, setChoice] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [armed, setArmed] = useState(false)
  const [done, setDone] = useState(false)
  const list: CommandOptionList | undefined = action.id === 'skill' || action.id === 'command' || action.id === 'mcp' ? options?.[action.id] : undefined
  const picked = list?.items.find(item => item.option_name === choice) ?? null
  const sample = options?.activity_reason?.code === 'showcase_sample' && list !== undefined
  const count = agents.length
  const subject = count === 1 ? (agents[0].display_name ?? agents[0].agent_id) : `${count} agents`

  const items: SelectionListItem[] = agents.map(agent => {
    const provider = providerIconKey(agent.model_provider)
    return {
      id: agent.agent_id,
      name: agent.display_name ?? agent.agent_id,
      mark: provider ? <ProviderIcon provider={provider} size={24} /> : undefined,
      accent: providerColor(agent.model_provider),
      detail: agent.role ?? NOT_REPORTED_TEXT,
      ...(action.id === 'relieve' ? reliefNote(agent) : { note: agent.activity ?? undefined }),
    }
  })

  const needsPick = list !== undefined
  const ready = count > 0 && (needsPick ? picked !== null : text.trim() !== '')
  const sendLabel = action.id === 'relieve' ? (armed ? `Confirm relieve ${subject}` : `Relieve ${subject}`)
    : action.id === 'whisper' ? `Whisper to ${subject}`
      : picked ? `Send ${picked.option_name} to ${subject}` : `Send to ${subject}`

  function send() {
    if (!ready) return
    if (action.id === 'relieve' && !armed) { setArmed(true); return }
    setDone(true)
  }

  return <Dialog open layout="custom" contentInOverlay wrapFromPanel title={action.label}
    className="cortex-task-action__dialog synapse-fleet-command" overlayClassName="cortex-task-action__overlay"
    onClose={onClose} onEscapeDismiss={onEscapeDismiss}>
    <DialogHeading title={action.label} eyebrow={`Agent command · ${count} selected`} onClose={onClose}
      notice={sample ? <RecessedWell tone="warning">Sample options</RecessedWell> : undefined} />
    {done ? <>
      <p className="synapse-fleet-command__result" role="status">{action.label} prepared for {subject}{picked ? `: ${picked.option_name}` : ''}. This is the showcase, so no command was sent.</p>
      <div className="cortex-task-action__buttons"><Button variant="primary" size="small" onClick={onClose}>Close</Button></div>
    </> : <>
      <section className="synapse-fleet-command__section" aria-label="Sends to">
        <span className="cortex-field-label">Sends to</span>
        {count ? <SelectionList label={`${action.label} goes to`} items={items} onRemove={onRemove} />
          : <ContentState status="empty" detail="Select agents on the board to send this command." />}
      </section>
      {needsPick && <section className="synapse-fleet-command__section" aria-label={pickLabels[action.id]}>
        <span className="cortex-field-label">{pickLabels[action.id]}</span>
        {list.items.length === 0
          ? <ContentState status="empty" detail={`The ${optionReads[action.id]} returned no options.`} />
          : <ChoiceTiles label={pickLabels[action.id] ?? action.label} className="synapse-fleet-command__options">
            {list.items.map(option => <ChoiceTile key={option.option_name} label={option.option_name} detail={option.option_detail ?? undefined}
              description={option.option_description || undefined} tooltip={option.option_description || undefined}
              selected={choice === option.option_name} onClick={() => setChoice(option.option_name)} />)}
          </ChoiceTiles>}
        {picked?.takes_argument && <label className="cortex-task-action__field"><span className="cortex-field-label">Argument (optional)</span>
          <Input value={text} onChange={event => setText(event.target.value)} /></label>}
      </section>}
      {!needsPick && (action.id === 'skill' || action.id === 'command' || action.id === 'mcp') &&
        <ContentState status="unavailable" detail={`No ${optionReads[action.id]} is supplied.`} />}
      {(action.id === 'whisper' || action.id === 'relieve') && <label className="cortex-task-action__field">
        <span className="cortex-field-label">{action.id === 'relieve' ? 'Reason' : 'Message'}</span>
        <Textarea rows={3} value={text} aria-required="true" onChange={event => { setText(event.target.value); setArmed(false) }} />
      </label>}
      {armed && <p className="cortex-task-action__note" role="status" style={{ '--task-note-tone': 'var(--cortex-status-critical-bright)' } as CSSProperties}>Press again to relieve {subject}.</p>}
      <div className="cortex-task-action__buttons">
        <Button variant="quiet" size="small" onClick={onClose}>Cancel</Button>
        <Button variant={action.id === 'relieve' ? 'consequential' : 'primary'} size="small" disabled={!ready} onClick={send}>{sendLabel}</Button>
      </div>
    </>}
  </Dialog>
}
