import { sendForm } from '@/core/runtime/useApiRows'
import { operatorWriteHeaders } from '../boards/OperatorSession'
import type { StoredAttachment } from './uploadAttachments'

/** The grouped LinchMoot route that stores one screenshot for a reeve message. */
const REEVE_UPLOAD_PATH = '/upstream/linchmoot/api/linchmoot/reeve/attachment'

/**
 * Stores each screenshot with LinchMoot's reeve office and returns the names the reeve message refers to.
 * LinchMoot checks the type and size; a refusal rejects with its message, which the composer shows.
 */
export async function uploadReeveAttachments(files: readonly File[]): Promise<readonly StoredAttachment[]> {
  const stored: StoredAttachment[] = []
  for (const file of files) {
    const form = new FormData()
    form.set('file', file, file.name || 'screenshot')
    const result = await sendForm<{ name?: unknown }>(REEVE_UPLOAD_PATH, form, { headers: await operatorWriteHeaders() })
    if (typeof result.name !== 'string') throw new Error(`LinchMoot did not confirm that ${file.name || 'the screenshot'} was stored.`)
    stored.push({ name: result.name })
  }
  return stored
}
