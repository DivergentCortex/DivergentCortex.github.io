import { sendForm } from '@/core/runtime/useApiRows'
import { operatorWriteHeaders } from '../boards/OperatorSession'
import type { StoredAttachment } from './uploadAttachments'

/** The grouped LinchMoot route that stores one screenshot for an advisor message. */
const ADVISOR_UPLOAD_PATH = '/upstream/linchmoot/api/linchmoot/advisor/attachment'

/**
 * Stores each screenshot with LinchMoot's advisor office and returns the names the advisor message refers to.
 * LinchMoot checks the type and size; a refusal rejects with its message, which the composer shows.
 */
export async function uploadAdvisorAttachments(files: readonly File[]): Promise<readonly StoredAttachment[]> {
  const stored: StoredAttachment[] = []
  for (const file of files) {
    const form = new FormData()
    form.set('file', file, file.name || 'screenshot')
    const result = await sendForm<{ name?: unknown }>(ADVISOR_UPLOAD_PATH, form, { headers: await operatorWriteHeaders() })
    if (typeof result.name !== 'string') throw new Error(`LinchMoot did not confirm that ${file.name || 'the screenshot'} was stored.`)
    stored.push({ name: result.name })
  }
  return stored
}
