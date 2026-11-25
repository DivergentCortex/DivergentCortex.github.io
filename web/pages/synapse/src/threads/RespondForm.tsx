import { useId, useState, type FormEvent } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { MetricPill } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import { type ControlOption, Input, RadioGroup, Select, Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import type { ThreadTopics, TopicRow } from '../data/threadTopics'
import { buildRespondPayload, SYSTEM_DESTINATION, SYSTEM_KIND, type RespondPayload } from './respondPayload'
import type { ThreadMessage } from './ThreadMessages'

export interface RespondProject { project_path: string; display_name: string | null }
type Correlation = 'this' | 'none' | 'other'

const KINDS: readonly ControlOption[] = ['steering', 'proposal', 'decision', 'critique', 'question'].map(kind => ({ value: kind, label: kind }))
const SYSTEM_LABEL = 'All projects (@system)'
const THIS_THREAD: ControlOption = { value: 'this', label: 'This thread' }
const OTHER_CHOICES: readonly ControlOption[] = [
  { value: 'none', label: 'No correlation (general steering)' },
  { value: 'other', label: 'Another thread' },
]
const topicKey = (row: TopicRow) => JSON.stringify([row.project_path, row.topic])

interface RespondFormProps {
  hidden: boolean
  source: ThreadMessage | null
  initialProject: string | null
  projects: readonly RespondProject[] | null
  threadTopics: ThreadTopics
  onPrepare: (payload: RespondPayload) => void
  onCancel: () => void
  onShowTopic: (project_path: string, topic: string) => void
}

/** The destination, correlation, kind, topic and message of one reply or steering message. */
export function RespondForm({ hidden, source, initialProject, projects, threadTopics, onPrepare, onCancel, onShowTopic }: RespondFormProps) {
  const [destination, setDestination] = useState(initialProject ?? SYSTEM_DESTINATION)
  const [correlation, setCorrelation] = useState<Correlation>(source === null ? 'none' : 'this')
  const [chosenKey, setChosenKey] = useState('')
  const [kind, setKind] = useState(KINDS.some(option => option.value === source?.kind) ? source?.kind ?? SYSTEM_KIND : SYSTEM_KIND)
  const [topicDraft, setTopicDraft] = useState(source?.topic ?? '')
  const [body, setBody] = useState(source === null ? '' : `Re #${source.message_id}: `)
  const fieldId = useId()

  const projectName = (project_path: string) => projects?.find(project => project.project_path === project_path)?.display_name
    ?? (source?.project_path === project_path ? source.project_name : null)
    ?? project_path
  const listed = projects ?? []
  const unlisted = initialProject !== null && !listed.some(project => project.project_path === initialProject) ? [initialProject] : []
  const destinationOptions: readonly ControlOption[] = [
    ...[...unlisted, ...listed.map(project => project.project_path)].map(project_path => ({
      value: project_path,
      label: source?.project_path === project_path ? `${projectName(project_path)} (source)` : projectName(project_path),
    })),
    { value: SYSTEM_DESTINATION, label: SYSTEM_LABEL },
  ]

  const topicsProject = destination === SYSTEM_DESTINATION ? source?.project_path : destination
  const served = topicsProject === undefined ? threadTopics.topics : threadTopics.topics_by_project[topicsProject] ?? null
  const topicOptions: readonly ControlOption[] = (served?.topics ?? []).map(row => ({
    value: topicKey(row),
    label: row.project_path === destination ? row.topic : `${projectName(row.project_path)} · ${row.topic}`,
  }))
  const chosen = served?.topics.find(row => topicKey(row) === chosenKey)

  const effectiveKind = destination === SYSTEM_DESTINATION ? SYSTEM_KIND : kind
  // A message reference is accepted only inside its own project, so another destination cannot reply to this thread.
  const canReferenceSource = source !== null && source.project_path === destination
  const linked: Correlation = correlation === 'this' && !canReferenceSource ? 'none' : correlation
  const topic = linked === 'other' ? chosen?.topic ?? '' : topicDraft.trim()
  const ref_message_id = linked === 'this' && source !== null ? source.message_id : null
  const blocked = linked === 'other' && chosen === undefined ? 'Choose a thread to link to'
    : topic === '' ? 'Name the topic'
      : body.trim() === '' ? 'Write a message'
        : null

  function submit(event: FormEvent) {
    event.preventDefault()
    if (blocked !== null) return
    onPrepare(buildRespondPayload({ project_path: destination, topic, kind: effectiveKind, body, ref_message_id }))
  }

  return <form className="synapse-respond__form" hidden={hidden} onSubmit={submit}>
    <div className="synapse-respond__field">
      <span className="cortex-field-label">Destination</span>
      <Select label="Destination" options={destinationOptions} value={destination} onValueChange={setDestination} />
      <MetricPill tone="violet">Sends to: {destination === SYSTEM_DESTINATION ? SYSTEM_LABEL : `${projectName(destination)} · ${destination}`}</MetricPill>
      {projects === null && <MetricPill tone="warning">The active-project list is not supplied by this capture</MetricPill>}
    </div>

    <div className="synapse-respond__field">
      <span className="cortex-field-label">Correlation</span>
      <RadioGroup segmented label="Correlation" value={linked} onValueChange={next => setCorrelation(next as Correlation)}
        options={source === null ? OTHER_CHOICES : [{ ...THIS_THREAD, disabled: !canReferenceSource }, ...OTHER_CHOICES]} />
      {linked === 'this' && <MetricPill tone="frost">ref_message_id: {ref_message_id}</MetricPill>}
      {linked === 'none' && <MetricPill>No thread message is referenced</MetricPill>}
      {source !== null && !canReferenceSource && <MetricPill tone="warning">This thread can be referenced only in its own project, {projectName(source.project_path)}</MetricPill>}
    </div>

    {linked === 'other' && <div className="synapse-respond__field">
      <span className="cortex-field-label">Thread</span>
      <Select label="Thread to link to" placeholder="Choose a thread" options={topicOptions} value={chosen === undefined ? '' : chosenKey} onValueChange={setChosenKey} disabled={topicOptions.length === 0} />
      {served === null && <MetricPill tone="warning">No topics response is supplied for this project</MetricPill>}
      {served !== null && !served.complete && <MetricPill tone="warning">{served.returned} of {served.available} topics listed</MetricPill>}
      <MetricPill>Linked by topic. The topics list carries no message id, so ref_message_id is null.</MetricPill>
      {chosen !== undefined && <div className="synapse-respond__linked">
        <MetricPill tone="violet">Last used {chosen.last_used_at ?? 'not reported'}</MetricPill>
        <Button variant="quiet" size="small" aria-label="Show threads with this topic" onClick={() => onShowTopic(chosen.project_path, chosen.topic)}>Show threads</Button>
      </div>}
    </div>}

    <div className="synapse-respond__field">
      <span className="cortex-field-label">Kind</span>
      <Select label="Kind" options={KINDS} value={effectiveKind} onValueChange={setKind} disabled={destination === SYSTEM_DESTINATION} />
      {destination === SYSTEM_DESTINATION && <MetricPill>@system is distributed for steering posts only</MetricPill>}
    </div>

    <div className="synapse-respond__field">
      <label className="cortex-field-label" htmlFor={fieldId + '-topic'}>Topic</label>
      <Input id={fieldId + '-topic'} aria-label="Topic" value={linked === 'other' ? chosen?.topic ?? '' : topicDraft}
        readOnly={linked === 'other'} placeholder={linked === 'other' ? 'Set by the chosen thread' : 'Name the topic'}
        onChange={event => setTopicDraft(event.target.value)} />
    </div>

    <div className="synapse-respond__field">
      <label className="cortex-field-label" htmlFor={fieldId + '-body'}>Message</label>
      {/* Focus lands with the caret at the start; typing belongs after the prefilled reference. */}
      <Textarea id={fieldId + '-body'} aria-label="Message" rows={4} autoFocus value={body} onChange={event => setBody(event.target.value)}
        onFocus={event => { const field = event.currentTarget; if (field.selectionEnd === 0) field.setSelectionRange(field.value.length, field.value.length) }} />
    </div>

    <div className="synapse-respond__actions">
      {blocked !== null && <span role="status"><MetricPill tone="warning">{blocked}</MetricPill></span>}
      <Button variant="quiet" size="small" aria-label="Cancel" onClick={onCancel}>Cancel</Button>
      <Button type="submit" variant="primary" aria-label="Prepare message" disabled={blocked !== null} title={blocked ?? undefined}>Prepare message</Button>
    </div>
  </form>
}
