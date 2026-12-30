import { sendFile } from '@/core/runtime/useApiRows'

/** The reference LinchMoot's thread post takes for a stored screenshot. */
export interface StoredAttachment { name: string }

const UPLOAD_PATH = '/api/linchmoot/thread/attachment'
const PROJECT_HEADER = 'X-Project-Path'

/**
 * Stores each screenshot with LinchMoot for one project's thread and returns the names the post refers to.
 * The site and LinchMoot check the type and size; a refusal rejects with their message, which the composer shows.
 */
export async function uploadAttachments(project_path: string, files: readonly File[]): Promise<readonly StoredAttachment[]> {
  const stored: StoredAttachment[] = []
  for (const file of files) {
    const result = await sendFile<{ name?: unknown }>(UPLOAD_PATH, file, { headers: { [PROJECT_HEADER]: project_path } })
    if (typeof result.name !== 'string') throw new Error(`LinchMoot did not confirm that ${file.name || 'the screenshot'} was stored.`)
    stored.push({ name: result.name })
  }
  return stored
}
