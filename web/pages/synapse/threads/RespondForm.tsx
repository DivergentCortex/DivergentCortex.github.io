import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { type ControlOption, Input, RadioGroup, Select } from '@/core/components/FormControls'
import { MessageEditor } from '@/core/components/MessageEditor'
import { useThreadTopics, type TopicRow } from '../data/threadTopics'
import { blockedReason, canReferenceSource, type Correlation, initialDraft, KIND_VALUES, linkedCorrelation, relink, type RespondDraft } from './respondDraft'
import { hasFleetAddress, prepareMessage, SYSTEM_DESTINATION, SYSTEM_KIND, type MessageRecipients, type PreparedMessage } from './respondPayload'
import { RecipientPicker } from './RecipientPicker'
import { GuideText } from '../controls/GuideText'
import type { ThreadMessage } from './ThreadMessages'

export interface RespondProject { project_path: string; display_name: string | null }

const KINDS: readonly ControlOption[] = KIND_VALUES.map(kind => ({ value: kind, label: kind }))
const SYSTEM_LABEL = 'All projects (@system)'
const THIS_THREAD: ControlOption = { value: 'this', label: 'Reply here' }
const OTHER_CHOICES: readonly ControlOption[] = [
  { value: 'none', label: 'New thread' },
  { value: 'other', label: 'Existing thread' },
]
const topicKey = (row: TopicRow) => JSON.stringify([row.project_path, row.topic])

export interface HandoffDraft {
  project: string
  subject: string
  body: string
  guidance: string
}

interface RespondFormProps {
  handoff?: HandoffDraft
  hidden: boolean
  activeProjectsOnly: boolean
  systemOrigin: string | null
  source: ThreadMessage | null
  initialProject: string | null
  projects: readonly RespondProject[] | null
  onPrepare: (message: PreparedMessage) => void
  onCancel: () => void
}

/** The destination, correlation, kind, topic and message of one reply or steering message. */
export function RespondForm({ hidden, activeProjectsOnly, systemOrigin, source, initialProject, projects, handoff, onPrepare, onCancel }: RespondFormProps) {
  const [draft, setDraft] = useState<RespondDraft>(() => {
    const initial = initialDraft(source, initialProject)
    return handoff ? { ...initial, destination: '', topicDraft: handoff.subject, body: handoff.body } : initial
  })
  const [recipients, setRecipients] = useState<MessageRecipients>({ to: [], cc: [] })
  const [wholeProjects, setWholeProjects] = useState<readonly string[]>([])
  const update = (change: Partial<RespondDraft>) => setDraft(previous => ({ ...previous, ...change }))
  const fieldId = useId()
  const messageField = useRef<HTMLTextAreaElement>(null)
  const wasHidden = useRef(hidden)
  const { destination, chosenKey, body } = draft

  // Editing a prepared message returns to the form, so focus returns to the field being edited.
  useEffect(() => {
    if (wasHidden.current && !hidden) messageField.current?.focus()
    wasHidden.current = hidden
  }, [hidden])

  const projectName = (project_path: string) => projects?.find(project => project.project_path === project_path)?.display_name
    ?? (source?.project_path === project_path ? source.project_name : null)
    ?? project_path
  const listed = projects ?? []
  const unlisted = !activeProjectsOnly && initialProject !== null && !listed.some(project => project.project_path === initialProject) ? [initialProject] : []
  const destinationOptions: readonly ControlOption[] = [
    ...[...unlisted, ...listed.map(project => project.project_path)].map(project_path => ({
      value: project_path,
      label: source?.project_path === project_path ? `${projectName(project_path)} (source)` : projectName(project_path),
    })),
    { value: SYSTEM_DESTINATION, label: SYSTEM_LABEL },
  ]

  const broadcast = destination === SYSTEM_DESTINATION
  const projectOptions = listed.filter(project => !wholeProjects.includes(project.project_path))
    .map(project => ({ value: project.project_path, label: project.display_name ?? project.project_path }))
  const destinationAvailable = destinationOptions.some(option => option.value === destination)
  const linked = linkedCorrelation(source, draft)
  const topicsProject = broadcast ? systemOrigin : destination
  const { data: served, error: topicsError, pending: topicsPending } = useThreadTopics(
    topicsProject, !hidden && destinationAvailable && linked === 'other' && topicsProject !== null,
  )
  const topics = served?.topics.filter(row => row.project_path === topicsProject) ?? []
  const topicOptions: readonly ControlOption[] = topics.map(row => ({
    value: topicKey(row),
    label: row.topic,
  }))
  const chosen = topics.find(row => topicKey(row) === chosenKey)

  const effectiveKind = broadcast ? SYSTEM_KIND : draft.kind
  const canReference = canReferenceSource(source, destination)
  const topic = linked === 'other' ? chosen?.topic ?? '' : draft.topicDraft.trim()
  const ref_message_id = linked === 'this' && source !== null ? source.message_id : null
  const blocked = handoff && destination !== handoff.project ? 'Choose Threat Analysis to continue the handoff'
    : !destinationAvailable ? 'Choose a project with active agents or All projects (@system)'
    : broadcast && systemOrigin === null ? 'Synapse did not report a project to send this system message from.'
    : !broadcast && wholeProjects.some(path => !listed.some(project => project.project_path === path))
      ? 'Remove any whole-project recipients that are no longer available.'
    : !broadcast && wholeProjects.length > 0 && hasFleetAddress(body)
      ? 'Remove the fleet-wide address from the message to send to selected projects.'
    : blockedReason(source, draft, chosen !== undefined, topic)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (blocked !== null) return
    onPrepare(prepareMessage({ project_path: destination, topic, kind: effectiveKind, body, ref_message_id },
      activeProjectsOnly ? recipients : undefined, wholeProjects))
  }

  return <form className="cortex-respond__form" hidden={hidden} onSubmit={submit}>
    {handoff && <RecessedWell tone="frost"><GuideText text={handoff.guidance} /></RecessedWell>}
    <div className="cortex-respond__field">
      <span className="cortex-field-label">{activeProjectsOnly ? 'Post in project' : 'Send to'}</span>
      <Select label="Destination" fitTrigger placeholder="Choose a destination" options={destinationOptions}
        value={destinationAvailable ? destination : ''} onValueChange={next => setDraft(previous => relink(source, previous, { destination: next }))} />
      {projects === null && <RecessedWell tone="warning">The Synapse project list is unavailable</RecessedWell>}
    </div>

    {activeProjectsOnly && <RecipientPicker enabled={!hidden} recipients={recipients} onChange={setRecipients} />}
    {activeProjectsOnly && !broadcast && <div className="cortex-respond__field">
      <span className="cortex-field-label">Whole projects</span>
      <Select label="Add whole project" placeholder={projectOptions.length ? 'Add project (@all)' : 'No more projects'}
        compact fitTrigger value="" options={projectOptions} disabled={projectOptions.length === 0}
        onValueChange={path => setWholeProjects(previous => previous.includes(path) ? previous : [...previous, path])} />
      {wholeProjects.length > 0 && <div className="cortex-respond__recipient-actions">
        {wholeProjects.map(path => <Button key={path} variant="secondary" compact aria-label={`Remove whole project ${projectName(path)}`}
          onClick={() => setWholeProjects(previous => previous.filter(project => project !== path))}>{projectName(path)} ×</Button>)}
      </div>}
    </div>}
    {broadcast && (recipients.to.length > 0 || recipients.cc.length > 0) &&
      <RecessedWell tone="warning">All projects still receives this message. To and CC name agents within the broadcast.</RecessedWell>}

    <div className="cortex-respond__field">
      <span className="cortex-field-label">Thread</span>
      <RadioGroup segmented label="Thread" value={linked} onValueChange={next => setDraft(previous => relink(source, previous, { correlation: next as Correlation }))}
        options={source === null ? OTHER_CHOICES : [{ ...THIS_THREAD, disabled: !canReference }, ...OTHER_CHOICES]} />
    </div>

    {linked === 'other' && <div className="cortex-respond__field">
      <span className="cortex-field-label">{broadcast && systemOrigin ? `Recent topics · ${projectName(systemOrigin)}` : 'Recent topics'}</span>
      <Select label="Existing thread topic" fitTrigger placeholder={topicsPending ? 'Loading topics…' : 'Choose a topic'}
        options={topicOptions} value={chosen === undefined ? '' : chosenKey}
        onValueChange={next => update({ chosenKey: next })} pending={topicsPending} disabled={topicOptions.length === 0} />
      {topicsError && <RecessedWell tone="warning" role="status">{topicsError}</RecessedWell>}
      {served && topicOptions.length === 0 && <span role="status">No recent topics in this project.</span>}
    </div>}

    {linked !== 'other' && <div className="cortex-respond__field">
      <label className="cortex-field-label" htmlFor={fieldId + '-topic'}>Subject</label>
      <Input id={fieldId + '-topic'} value={draft.topicDraft}
        onChange={event => update({ topicDraft: event.target.value })} />
    </div>}

    {!broadcast && <div className="cortex-respond__field">
      <span className="cortex-field-label">Message type</span>
      <Select label="Message type" fitTrigger options={KINDS} value={effectiveKind} onValueChange={next => update({ kind: next })} />
    </div>}

    <div className="cortex-respond__field">
      <label className="cortex-field-label" htmlFor={fieldId + '-body'}>Message</label>
      {/* Focus lands with the caret at the start; typing belongs after the prefilled reference. */}
      <MessageEditor inputRef={messageField} id={fieldId + '-body'} aria-label="Message" rows={4} autoFocus={!handoff} value={body} onValueChange={value => update({ body: value })}
        onFocus={event => { const field = event.currentTarget; if (field.selectionEnd === 0) field.setSelectionRange(field.value.length, field.value.length) }} />
    </div>

    <div className="cortex-respond__actions">
      {blocked !== null && <span role="status"><RecessedWell tone="warning">{blocked}</RecessedWell></span>}
      <Button variant="quiet" size="small" aria-label="Cancel" onClick={onCancel}>Cancel</Button>
      <Button type="submit" variant="primary" disabled={blocked !== null} title={blocked ?? undefined}>Review message</Button>
    </div>
  </form>
}
