import { useCallback, useEffect, useRef, useState } from 'react'
import { logError } from '@modules/tslogger/browser'
import { initialDraft, KIND_VALUES, type Correlation, type RespondDraft } from './respondDraft'
import { SYSTEM_KIND, type MessageRecipients } from './respondPayload'
import type { ThreadMessage } from './ThreadMessages'
import type { RespondRequest } from './useRespondDialog'

const STORAGE_PREFIX = 'linchmoot.respond.draft:'
const CORRELATIONS: readonly Correlation[] = ['this', 'none', 'other']
const VALID_KINDS = new Set<string>([...KIND_VALUES, SYSTEM_KIND])

export interface SavedRespondDraft {
  draft: RespondDraft
  recipients: MessageRecipients
  wholeProjects: readonly string[]
}

export interface PersistedRespondDraft {
  draft: RespondDraft
  recipients: MessageRecipients
  wholeProjects: readonly string[]
  setDraft: (next: RespondDraft | ((previous: RespondDraft) => RespondDraft)) => void
  setRecipients: (next: MessageRecipients | ((previous: MessageRecipients) => MessageRecipients)) => void
  setWholeProjects: (next: readonly string[] | ((previous: readonly string[]) => readonly string[])) => void
  clear: () => void
}

/** Stable browser storage key per composer mode, and per target message for replies. */
export function respondDraftKey(mode: RespondRequest['mode'], source: ThreadMessage | null): string {
  if (mode === 'reply' && source !== null) return `${STORAGE_PREFIX}reply:${source.message_id}`
  return `${STORAGE_PREFIX}${mode}`
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

function parseSavedDraft(value: unknown): SavedRespondDraft | null {
  if (typeof value !== 'object' || value === null) return null
  const record = value as Record<string, unknown>
  if (typeof record.draft !== 'object' || record.draft === null) return null
  if (typeof record.recipients !== 'object' || record.recipients === null) return null
  const draft = record.draft as Record<string, unknown>
  const recipients = record.recipients as Record<string, unknown>
  if (typeof draft.destination !== 'string' || typeof draft.chosenKey !== 'string' ||
    typeof draft.kind !== 'string' || !VALID_KINDS.has(draft.kind) ||
    typeof draft.topicDraft !== 'string' || typeof draft.body !== 'string' ||
    typeof draft.correlation !== 'string' || !CORRELATIONS.includes(draft.correlation as Correlation)) return null
  if (!isStringArray(recipients.to) || !isStringArray(recipients.cc) || !isStringArray(record.wholeProjects)) return null
  return {
    draft: {
      destination: draft.destination,
      correlation: draft.correlation as Correlation,
      chosenKey: draft.chosenKey,
      kind: draft.kind,
      topicDraft: draft.topicDraft,
      body: draft.body,
    },
    recipients: { to: recipients.to, cc: recipients.cc },
    wholeProjects: record.wholeProjects,
  }
}

function readRespondDraft(key: string): SavedRespondDraft | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    return parseSavedDraft(JSON.parse(raw))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond draft read' })
    return null
  }
}

function writeRespondDraft(key: string, value: SavedRespondDraft): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond draft write' })
  }
}

function deleteRespondDraft(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond draft delete' })
  }
}

function defaultRespondDraft(source: ThreadMessage | null, initialProject: string | null): SavedRespondDraft {
  return {
    draft: initialDraft(source, initialProject),
    recipients: { to: [], cc: [] },
    wholeProjects: [],
  }
}

/**
 * Keeps every composer field in this browser's localStorage under the composer's draft key,
 * surviving reloads, service restarts and closing the dialog until clear() runs on a successful send.
 */
export function usePersistedRespondDraft(
  storageKey: string,
  source: ThreadMessage | null,
  initialProject: string | null,
): PersistedRespondDraft {
  const [state, setState] = useState<SavedRespondDraft>(
    () => readRespondDraft(storageKey) ?? defaultRespondDraft(source, initialProject),
  )
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    const controller = new AbortController()
    window.addEventListener('storage', event => {
      if (event.key !== storageKey && event.key !== null) return
      const next = readRespondDraft(storageKey) ?? defaultRespondDraft(source, initialProject)
      stateRef.current = next
      setState(next)
    }, { signal: controller.signal })
    return () => controller.abort()
  }, [storageKey, source, initialProject])

  const commit = useCallback((next: SavedRespondDraft) => {
    stateRef.current = next
    writeRespondDraft(storageKey, next)
    setState(next)
  }, [storageKey])

  const setDraft = useCallback((next: RespondDraft | ((previous: RespondDraft) => RespondDraft)) => {
    const current = stateRef.current
    const draft = typeof next === 'function' ? next(current.draft) : next
    commit({ ...current, draft })
  }, [commit])

  const setRecipients = useCallback((next: MessageRecipients | ((previous: MessageRecipients) => MessageRecipients)) => {
    const current = stateRef.current
    const recipients = typeof next === 'function' ? next(current.recipients) : next
    commit({ ...current, recipients })
  }, [commit])

  const setWholeProjects = useCallback((next: readonly string[] | ((previous: readonly string[]) => readonly string[])) => {
    const current = stateRef.current
    const wholeProjects = typeof next === 'function' ? next(current.wholeProjects) : next
    commit({ ...current, wholeProjects })
  }, [commit])

  const clear = useCallback(() => {
    deleteRespondDraft(storageKey)
    const fresh = defaultRespondDraft(source, initialProject)
    stateRef.current = fresh
    setState(fresh)
  }, [storageKey, source, initialProject])

  return {
    draft: state.draft,
    recipients: state.recipients,
    wholeProjects: state.wholeProjects,
    setDraft,
    setRecipients,
    setWholeProjects,
    clear,
  }
}
