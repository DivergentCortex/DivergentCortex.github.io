import { useEffect, useId, useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { type ControlOption, Input, Select, Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import type { ThreadMessage } from './ThreadMessages'

interface ComposerProject { project_path: string; display_name: string | null }
interface Topic { project_path: string; topic: string; last_used_at: string | null }
/** The wording of the entry row: the thread composer posts to a thread, the advisor composer sends to the advisor and can attach. */
export interface ComposerLabels { placeholder: string; ariaLabel: string; submit: string; attach?: string }
const threadLabels: ComposerLabels = { placeholder: 'Post to the thread', ariaLabel: 'Message', submit: 'Post' }

const KINDS: readonly ControlOption[] = [
  { value: 'steering', label: 'steering' },
  { value: 'proposal', label: 'proposal' },
  { value: 'decision', label: 'decision' },
  { value: 'critique', label: 'critique' },
  { value: 'question', label: 'question' },
]

/** The new-topic choice; a select item cannot carry an empty value. */
const NEW_TOPIC = '__new__'
const projectLabel = (project_path: string) => project_path.split('/').pop() ?? project_path

export function ThreadComposer({ projects, topics, openFleet, onShowTopic, reply, labels = threadLabels }: { projects: readonly ComposerProject[]; topics: readonly Topic[]; openFleet: () => void; onShowTopic: (project_path: string, topic: string) => void; reply: ThreadMessage | null; labels?: ComposerLabels }) {
  const [project, setProject] = useState(projects[0]?.project_path ?? '')
  const [kind, setKind] = useState('steering')
  const [topicIndex, setTopicIndex] = useState(NEW_TOPIC)
  const [newTopic, setNewTopic] = useState('')
  const [draft, setDraft] = useState('')
  const [note, setNote] = useState('')
  const fieldId = useId()
  const topic = topicIndex === NEW_TOPIC ? undefined : topics[Number(topicIndex)]
  const projectOptions: readonly ControlOption[] = projects.map(item => ({ value: item.project_path, label: item.display_name ?? projectLabel(item.project_path) }))
  const topicOptions: readonly ControlOption[] = [
    { value: NEW_TOPIC, label: 'new topic...' },
    ...topics.map((item, index) => ({ value: String(index), label: item.project_path === project ? item.topic : `${projectLabel(item.project_path)} · ${item.topic}` })),
  ]
  useEffect(() => {
    if (!reply) return
    setProject(reply.project_path)
    if (reply.kind && KINDS.some(option => option.value === reply.kind)) setKind(reply.kind)
    const index = topics.findIndex(item => item.project_path === reply.project_path && item.topic === reply.topic)
    setTopicIndex(index < 0 ? NEW_TOPIC : String(index))
    setNewTopic(index < 0 ? reply.topic ?? '' : '')
    setDraft(`Re #${reply.message_id}: `)
    setNote('')
  }, [reply, topics])
  function post() {
    if (!draft.trim()) return
    const name = topic?.topic ?? newTopic.trim()
    setDraft('')
    setNewTopic('')
    setNote(name ? `Showcase: prepared for "${name}"${topic ? ', linked to its threads' : ' as a new topic'}; no message was sent.` : 'Showcase: no message was sent.')
  }
  return <div className="synapse-composer">
    <div className="synapse-composer__controls">
      <span className="cortex-field-label">post to</span>
      <Select compact label="Post to project" options={projectOptions} value={project} onValueChange={setProject} />
      <span className="cortex-field-label">thread as</span>
      <Select compact label="Thread kind" options={KINDS} value={kind} onValueChange={setKind} />
      <span className="cortex-field-label">topic</span>
      <Select compact label="Thread topic" options={topicOptions} value={topicIndex} onValueChange={value => { setTopicIndex(value); setNote('') }} />
      {!topic && <Input id={fieldId + '-new-topic'} compact value={newTopic} onChange={event => setNewTopic(event.target.value)} placeholder="name the new topic" aria-label="New topic" />}
      <span className="synapse-handoff__spacer" />
      <Button variant="quiet" size="small" onClick={openFleet}>Agent commands</Button>
    </div>
    <div className="synapse-composer__entry">
      <Textarea id={fieldId + '-draft'} compact rows={2} aria-label={labels.ariaLabel} placeholder={labels.placeholder} value={draft} onChange={event => setDraft(event.target.value)} />
      {labels.attach === undefined
        ? <Button variant="primary" onClick={post}>{labels.submit}</Button>
        : <div className="synapse-composer__actions"><Button variant="quiet" size="small">{labels.attach}</Button><Button variant="primary" size="small" onClick={post}>{labels.submit}</Button></div>}
    </div>
    {topic && <div className="synapse-composer__link"><span className="synapse-composer__link-label">links to</span><span className="synapse-composer__link-topic">{topic.topic}</span><span>{topic.last_used_at}</span><Button variant="quiet" size="small" onClick={() => onShowTopic(topic.project_path, topic.topic)}>Show threads</Button></div>}
    {note && <span className="synapse-composer__note" role="status">{note}</span>}
  </div>
}
