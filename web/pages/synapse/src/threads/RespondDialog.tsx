import { useState, type RefObject } from 'react'
import { log } from '@modules/tslogger/browser'
import { Dialog } from '../../../../../foundation/frontend/src/core/components/Dialog'
import { showcaseCaptures } from '../data/showcaseData'
import { readThreadTopics } from '../data/threadTopics'
import { RespondForm, type RespondProject } from './RespondForm'
import { RespondResult } from './RespondResult'
import type { RespondDraft } from './respondDraft'
import type { RespondPayload } from './respondPayload'
import type { RespondRequest } from './useRespondDialog'
import '../styles/respond.css'

const threadTopics = readThreadTopics(showcaseCaptures)

interface RespondDialogProps {
  request: RespondRequest
  returnFocus: RefObject<HTMLElement | null>
  /** The served active projects, or null when the list is not supplied. */
  projects: readonly RespondProject[] | null
  onClose: () => void
  canShowTopic: (project_path: string, topic: string) => boolean
  onShowTopic: (project_path: string, topic: string, draft: RespondDraft) => void
}

/** Compose a reply or a steering message, then show the exact payload as a showcase action. */
export function RespondDialog({ request, returnFocus, projects, onClose, canShowTopic, onShowTopic }: RespondDialogProps) {
  const [prepared, setPrepared] = useState<RespondPayload | null>(null)
  const [editing, setEditing] = useState(true)
  const { source } = request
  const title = source === null ? 'Steer' : source.topic ?? `Message #${source.message_id}`

  function prepare(payload: RespondPayload) {
    setPrepared(payload)
    setEditing(false)
    log(`Respond payload prepared, not delivered (project_path=${payload.project_path}, kind=${payload.kind}, ref_message_id=${payload.ref_message_id})`, 'info')
  }

  return <Dialog open={request.open} onClose={onClose} title={title} returnFocus={returnFocus} className="synapse-respond">
    <RespondForm hidden={!editing} source={source} initialProject={request.project_path} keptDraft={request.draft} projects={projects} threadTopics={threadTopics}
      onPrepare={prepare} onCancel={onClose} canShowTopic={canShowTopic} onShowTopic={onShowTopic} />
    {!editing && prepared !== null && <RespondResult payload={prepared} onEdit={() => setEditing(true)} onClose={onClose} />}
  </Dialog>
}
