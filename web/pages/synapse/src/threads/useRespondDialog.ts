import { useCallback, useRef, useState } from 'react'
import type { RespondDraft } from './respondDraft'
import type { ThreadMessage } from './ThreadMessages'

/** One opening of the Respond dialog. `sequence` gives each opening fresh form state. */
export interface RespondRequest {
  sequence: number
  open: boolean
  /** The message being answered, or null for steering with no source message. */
  source: ThreadMessage | null
  /** The preselected destination project; null addresses every project. */
  project_path: string | null
  /** The draft this opening resumes, or null to start from the source. */
  draft: RespondDraft | null
}

/** Open state of the Respond dialog, the control focus returns to when it closes, and a draft kept across a visit to the threads. */
export function useRespondDialog() {
  const [request, setRequest] = useState<RespondRequest | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const kept = useRef<{ message_id: number | null; draft: RespondDraft } | null>(null)

  const show = useCallback((source: ThreadMessage | null, project_path: string | null, opener: HTMLElement) => {
    returnFocus.current = opener
    const draft = kept.current?.message_id === (source?.message_id ?? null) ? kept.current.draft : null
    if (draft !== null) kept.current = null
    setRequest(previous => ({ sequence: (previous?.sequence ?? 0) + 1, open: true, source, project_path, draft }))
  }, [])
  const respond = useCallback((message: ThreadMessage, opener: HTMLElement) => show(message, message.project_path, opener), [show])
  const steer = useCallback((project_path: string | null, opener: HTMLElement) => show(null, project_path, opener), [show])
  const close = useCallback(() => setRequest(previous => previous && { ...previous, open: false }), [])
  /** Close without losing the draft: the same message's Respond, or Steer, resumes it. Focus goes to `target`. */
  const leave = useCallback((message_id: number | null, draft: RespondDraft, target: HTMLElement | null) => {
    kept.current = { message_id, draft }
    returnFocus.current = target
    close()
  }, [close])

  return { request, returnFocus, respond, steer, close, leave }
}
