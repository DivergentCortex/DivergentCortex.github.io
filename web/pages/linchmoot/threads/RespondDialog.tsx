import { useRef, useState, type RefObject } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { log, logError } from '@modules/tslogger/browser'
import { MessageDialog } from '@/core/components/MessageDialog'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { useAttachments } from '@/core/runtime/useAttachments'
import { OPERATOR_SESSION_PATH } from '../boards/OperatorSession'
import { RespondForm, type RespondProject } from './RespondForm'
import { RespondResult } from './RespondResult'
import { postThreadMessage, type ThreadPostReceipt } from './postMessage'
import { SYSTEM_DESTINATION, type PreparedMessage } from './respondPayload'
import type { RespondRequest } from './useRespondDialog'
import { respondDraftKey, usePersistedRespondDraft } from './usePersistedRespondDraft'

interface RespondDialogProps {
  request: RespondRequest
  returnFocus: RefObject<HTMLElement | null>
  projects: readonly RespondProject[] | null
  activeProject: string | null
  onClose: () => void
  onSent: () => void
}

export function RespondDialog({ request, returnFocus, projects, activeProject, onClose, onSent }: RespondDialogProps) {
  const { source } = request
  const draftKey = respondDraftKey(request.mode, source)
  const composer = usePersistedRespondDraft(draftKey, source, request.project_path)
  const [prepared, setPrepared] = useState<PreparedMessage | null>(null)
  const [origin, setOrigin] = useState<string | null>(null)
  const [editing, setEditing] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<ThreadPostReceipt | null>(null)
  const posting = useRef(false)
  const attachments = useAttachments(draftKey)
  const client = useQueryClient()
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000, request.open && !editing)
  const authenticated = !session.isError && session.data?.authenticated === true
  const activeProjectsOnly = request.mode === 'new'
  const destinationUnavailable = activeProjectsOnly && prepared !== null && prepared.primary.project_path !== SYSTEM_DESTINATION
    && [prepared.primary.project_path, ...prepared.wholeProjects].some(path => !projects?.some(project => project.project_path === path))
  const title = source ? `Reply to #${source.message_id}` : request.mode === 'steer' ? 'Steer' : 'New message'
  const projectName = (path: string) => projects?.find(project => project.project_path === path)?.display_name ?? path
  const destination = prepared?.primary.project_path === SYSTEM_DESTINATION
    ? 'All projects (@system)'
    : projectName(prepared?.primary.project_path ?? '')

  function prepare(payload: PreparedMessage) {
    setError('')
    setPrepared(payload)
    setOrigin(activeProject)
    setEditing(false)
  }

  async function send() {
    if (!prepared || !authenticated || posting.current || receipt || destinationUnavailable) return
    posting.current = true
    setPending(true)
    setError('')
    try {
      const result = await postThreadMessage(prepared, origin, attachments.files)
      composer.clear()
      attachments.clear()
      onSent()
      setReceipt(result)
      log(`LinchMoot confirmed thread message #${result.message_id}`, 'info')
      for (const copy of result.projectCopies) {
        if ('error' in copy) logError(new Error(copy.error), { source: 'LinchMoot post whole-project copy' })
      }
      void client.invalidateQueries({ predicate: query => {
        const path = query.queryKey[1]
        return query.queryKey[0] === 'api-response' && typeof path === 'string' &&
          (path.startsWith('/upstream/linchmoot/api/linchmoot/thread?') || path.startsWith('/upstream/linchmoot/api/linchmoot/projects?'))
      } })
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'LinchMoot did not confirm the post.'
      setError(message)
      logError(new Error(message), { source: 'LinchMoot post thread message' })
      void client.invalidateQueries({ queryKey: ['api-response', OPERATOR_SESSION_PATH] })
    } finally {
      posting.current = false
      setPending(false)
    }
  }

  function close() { if (!posting.current) onClose() }

  return <MessageDialog open={request.open} onClose={close} title={title} returnFocus={returnFocus}
    widePreview={!editing && receipt === null}>
    <RespondForm hidden={!editing} activeProjectsOnly={activeProjectsOnly} systemOrigin={activeProject}
      source={source} initialProject={request.project_path} projects={projects} composer={composer} attachments={attachments} onPrepare={prepare} onCancel={close} />
    {!editing && prepared && <RespondResult payload={prepared.primary} destination={destination} receipt={receipt}
      wholeProjects={prepared.wholeProjects.map(projectName)} projectName={projectName}
      attachments={attachments.items} authenticated={authenticated} pending={pending} error={error} destinationUnavailable={destinationUnavailable} onSend={() => void send()}
      onEdit={() => setEditing(true)} onClose={close} />}
  </MessageDialog>
}
