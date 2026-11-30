import { useId, useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { type ControlOption, Input, Select, Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'

interface ComposerProject { project_path: string; display_name: string | null }
interface Topic { project_path: string; topic: string; last_used_at: string | null }
/** The wording of the composer and the fixed audience its message goes to. */
export interface ComposerLabels { audience: string; placeholder: string; ariaLabel: string; submit: string }

const KINDS: readonly ControlOption[] = [
  { value: 'steering', label: 'steering' },
  { value: 'proposal', label: 'proposal' },
  { value: 'decision', label: 'decision' },
  { value: 'critique', label: 'critique' },
  { value: 'question', label: 'question' },
]

/** The new-topic choice; a select item cannot carry an empty value. */
const NEW_TOPIC = '__new__'

export function ThreadComposer({ projects, topics, openFleet, labels }: { projects: readonly ComposerProject[]; topics: readonly Topic[]; openFleet: () => void; labels: ComposerLabels }) {
  const [kind, setKind] = useState('steering')
  const [topicIndex, setTopicIndex] = useState(NEW_TOPIC)
  const [newTopic, setNewTopic] = useState('')
  const [draft, setDraft] = useState('')
  const [note, setNote] = useState('')
  const fieldId = useId()
  const topic = topicIndex === NEW_TOPIC ? undefined : topics[Number(topicIndex)]
  const projectName = (project_path: string) => projects.find(item => item.project_path === project_path)?.display_name ?? project_path
  const topicOptions: readonly ControlOption[] = [
    { value: NEW_TOPIC, label: 'new topic...' },
    ...topics.map((item, index) => ({ value: String(index), label: `${projectName(item.project_path)} · ${item.topic}` })),
  ]
  function post() {
    if (!draft.trim()) return
    const name = topic?.topic ?? newTopic.trim()
    setDraft('')
    setNewTopic('')
    setNote(name ? `Showcase: prepared for "${name}"${topic ? ', linked to its threads' : ' as a new topic'}; no message was sent.` : 'Showcase: no message was sent.')
  }
  return <div className="cortex-composer-panel">
    <div className="cortex-composer-panel__controls">
      <span className="cortex-field-label">to</span>
      <RecessedWell tone="violet">{labels.audience}</RecessedWell>
      <span className="cortex-field-label">thread as</span>
      <Select compact label="Thread kind" options={KINDS} value={kind} onValueChange={setKind} />
      <span className="cortex-field-label">topic</span>
      <Select compact label="Thread topic" options={topicOptions} value={topicIndex} onValueChange={value => { setTopicIndex(value); setNote('') }} />
      {!topic && <Input id={fieldId + '-new-topic'} compact value={newTopic} onChange={event => setNewTopic(event.target.value)} placeholder="name the new topic" aria-label="New topic" />}
      <span className="cortex-handoff__spacer" />
      <Button variant="quiet" size="small" onClick={openFleet}>Agent commands</Button>
    </div>
    <div className="cortex-composer-panel__entry">
      <Textarea id={fieldId + '-draft'} compact rows={2} aria-label={labels.ariaLabel} placeholder={labels.placeholder} value={draft} onChange={event => setDraft(event.target.value)} />
      <Button variant="primary" onClick={post}>{labels.submit}</Button>
    </div>
    {topic && <div className="cortex-composer-panel__link"><span className="cortex-composer-panel__link-label">links to</span><span className="cortex-composer-panel__link-topic">{topic.topic}</span><span>{topic.last_used_at}</span></div>}
    {note && <span className="cortex-composer-panel__note" role="status">{note}</span>}
  </div>
}
