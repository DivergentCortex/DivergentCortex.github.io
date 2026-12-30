import { sendJson } from '@/core/runtime/useApiRows'
import { operatorWriteHeaders } from '../boards/OperatorSession'
import { uploadAttachments } from './uploadAttachments'
import { SYSTEM_DESTINATION, type PreparedMessage, type RespondPayload } from './respondPayload'

interface SystemDistribution {
  targets: number
  delivered: readonly { project_path: string; message_id: number }[]
  already_present: readonly { project_path: string; message_id: number }[]
  failed: readonly { project_path: string; error: string }[]
  summary_error: string | null
}

export interface PostedMessage {
  ok: boolean
  message_id: number
  system_directive?: SystemDistribution | { distributed: false; reason: string; detail: string }
}

export type ProjectCopyReceipt = { project_path: string } & ({ message_id: number } | { error: string })
export type ThreadPostReceipt = PostedMessage & { projectCopies: readonly ProjectCopyReceipt[] }

async function postOne(payload: RespondPayload, headers: Readonly<Record<string, string>>, files: readonly File[]): Promise<PostedMessage> {
  // Each project's thread stores its own copy of the screenshots; the post then refers to them by name.
  const attachments = files.length ? await uploadAttachments(payload.project_path, files) : undefined
  const result = await sendJson<PostedMessage>('/api/linchmoot/thread/message', {
    ...payload, agent_id: 'operator', ...(attachments && { attachments }),
  }, { headers })
  if (!result.ok || !Number.isInteger(result.message_id)) throw new Error('LinchMoot did not confirm that the message was posted.')
  return result
}

export async function postThreadMessage(message: PreparedMessage, activeProject: string | null, files: readonly File[] = []): Promise<ThreadPostReceipt> {
  const { primary, projectCopies } = message
  const project_path = primary.project_path === SYSTEM_DESTINATION ? activeProject : primary.project_path
  if (!project_path) throw new Error('LinchMoot did not report an origin project for this system message.')
  const headers = await operatorWriteHeaders()
  const result = await postOne({ ...primary, project_path }, headers, files)
  const receipts: ProjectCopyReceipt[] = []
  for (const copy of projectCopies) {
    try {
      const { message_id } = await postOne(copy, headers, files)
      receipts.push({ project_path: copy.project_path, message_id })
    } catch (failure) {
      receipts.push({
        project_path: copy.project_path,
        error: failure instanceof Error ? failure.message : 'LinchMoot did not confirm this project post.',
      })
    }
  }
  return { ...result, projectCopies: receipts }
}
