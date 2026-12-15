import { logError } from '@modules/tslogger/browser'

const DB_NAME = 'cortex.attachments.drafts'
const STORE_NAME = 'drafts'
const DB_VERSION = 1

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open the attachment draft store.'))
  })
}

function runTransaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openStore().then(db => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode)
    const request = run(tx.objectStore(STORE_NAME))
    let result: T
    request.onsuccess = () => { result = request.result }
    request.onerror = () => reject(request.error ?? new Error('Attachment draft store request failed.'))
    tx.oncomplete = () => { db.close(); resolve(result) }
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error('Attachment draft transaction aborted.')) }
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error('Attachment draft transaction failed.')) }
  }))
}

function toStoredFiles(value: unknown): readonly File[] {
  if (!Array.isArray(value)) return []
  const files: File[] = []
  for (const item of value) {
    if (item instanceof File) files.push(item)
    else if (item instanceof Blob) files.push(new File([item], 'screenshot.png', { type: item.type }))
  }
  return files
}

/** Read staged files saved for one composer draft key. Returns empty on store unavailability or error. */
export async function readDraftAttachments(key: string): Promise<readonly File[]> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return []
  try {
    return toStoredFiles(await runTransaction<unknown>('readonly', store => store.get(key)))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'attachment draft read' })
    return []
  }
}

/** Persist staged files for one composer draft key; an empty list removes the entry. */
export async function writeDraftAttachments(key: string, files: readonly File[]): Promise<void> {
  if (files.length === 0) return deleteDraftAttachments(key)
  if (typeof window === 'undefined' || !('indexedDB' in window)) return
  try {
    await runTransaction('readwrite', store => store.put([...files], key))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'attachment draft write' })
  }
}

/** Remove any persisted staged files for one composer draft key. */
export async function deleteDraftAttachments(key: string): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return
  try {
    await runTransaction('readwrite', store => store.delete(key))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'attachment draft delete' })
  }
}
