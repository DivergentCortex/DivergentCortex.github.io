import { useEffect, useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import type { ThreadMessage } from './ThreadMessages'

interface ComposerProject { project_path: string; display_name: string | null }
interface Topic { project_path: string; topic: string; last_used_at: string | null }
/** The wording of the entry row: the thread composer posts to a thread, the advisor composer sends to the advisor and can attach. */
export interface ComposerLabels { placeholder: string; ariaLabel: string; submit: string; attach?: string }
const threadLabels: ComposerLabels = { placeholder: 'Post to the thread', ariaLabel: 'Message', submit: 'Post' }

export function ThreadComposer({ projects, topics, openFleet, onShowTopic, reply, labels = threadLabels }: { projects: readonly ComposerProject[]; topics: readonly Topic[]; openFleet: () => void; onShowTopic: (project_path: string, topic: string) => void; reply: ThreadMessage | null; labels?: ComposerLabels }) {
  const [project, setProject] = useState(projects[0]?.project_path ?? '')
  const [kind, setKind] = useState('steering')
  const [topicIndex, setTopicIndex] = useState('')
  const [newTopic, setNewTopic] = useState('')
  const [draft, setDraft] = useState('')
  const [note, setNote] = useState('')
  const topic = topicIndex === '' ? undefined : topics[Number(topicIndex)]
  useEffect(() => {
    if (!reply) return
    setProject(reply.project_path)
    if (reply.kind && ['steering', 'proposal', 'decision', 'critique', 'question'].includes(reply.kind)) setKind(reply.kind)
    const index = topics.findIndex(item => item.project_path === reply.project_path && item.topic === reply.topic)
    setTopicIndex(index < 0 ? '' : String(index))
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
      <label className="cortex-field-label" htmlFor="thread-project">post to</label>
      <select id="thread-project" className="cortex-select" data-compact="true" value={project} onChange={e => setProject(e.target.value)}>
        {projects.map(item => <option key={item.project_path} value={item.project_path}>{item.display_name ?? item.project_path}</option>)}
      </select>
      <label className="cortex-field-label" htmlFor="thread-kind">thread as</label>
      <select id="thread-kind" className="cortex-select" data-compact="true" value={kind} onChange={e => setKind(e.target.value)}>
        <option value="steering">steering</option><option value="proposal">proposal</option><option value="decision">decision</option><option value="critique">critique</option><option value="question">question</option>
      </select>
      <label className="cortex-field-label" htmlFor="thread-topic">topic</label>
      <select id="thread-topic" className="cortex-select" data-compact="true" value={topicIndex} onChange={e => { setTopicIndex(e.target.value); setNote('') }}>
        <option value="">new topic…</option>
        <optgroup label="Selected project">{topics.map((item, index) => item.project_path === project && <option key={index} value={index}>{item.topic}</option>)}</optgroup>
        <optgroup label="Other projects">{topics.map((item, index) => item.project_path !== project && <option key={index} value={index}>{item.project_path} · {item.topic}</option>)}</optgroup>
      </select>
      {!topic && <input className="cortex-input" data-compact="true" value={newTopic} onChange={e => setNewTopic(e.target.value)} placeholder="name the new topic" aria-label="New topic" />}
      <span className="synapse-handoff__spacer" />
      <Button variant="quiet" size="small" onClick={openFleet}>Agent commands</Button>
    </div>
    <div className="synapse-composer__entry">
      <span className="cortex-composer" data-compact="true"><textarea className="cortex-textarea" rows={2} aria-label={labels.ariaLabel} placeholder={labels.placeholder} value={draft} onChange={e => setDraft(e.target.value)} /></span>
      {labels.attach === undefined
        ? <Button variant="primary" onClick={post}>{labels.submit}</Button>
        : <div className="synapse-composer__actions"><Button variant="quiet" size="small">{labels.attach}</Button><Button variant="primary" size="small" onClick={post}>{labels.submit}</Button></div>}
    </div>
    {topic && <div className="synapse-composer__link"><span className="synapse-composer__link-label">links to</span><span className="synapse-composer__link-topic">{topic.topic}</span><span>{topic.last_used_at}</span><Button variant="quiet" size="small" onClick={() => onShowTopic(topic.project_path, topic.topic)}>Show threads</Button></div>}
    {note && <span className="synapse-composer__note" role="status">{note}</span>}
  </div>
}
