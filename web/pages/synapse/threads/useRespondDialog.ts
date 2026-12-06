import { useCallback, useRef, useState } from 'react'
import type { ThreadMessage } from './ThreadMessages'

/** One opening of the Respond dialog. `sequence` gives each opening fresh form state. */
export interface RespondRequest {
  sequence: number
  open: boolean
  mode: 'new' | 'steer' | 'reply'
  /** The message being answered, or null for steering with no source message. */
  source: ThreadMessage | null
  /** The preselected destination project; null addresses every project. */
  project_path: string | null
}

/** Open state of the Respond dialog and the control focus returns to when it closes. */
export function useRespondDialog() {
  const [request, setRequest] = useState<RespondRequest | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const show = useCallback((source: ThreadMessage | null, project_path: string | null, opener: HTMLElement, mode: RespondRequest['mode']) => {
    returnFocus.current = opener
    setRequest(previous => ({ sequence: (previous?.sequence ?? 0) + 1, open: true, mode, source, project_path }))
  }, [])
  const respond = useCallback((message: ThreadMessage, opener: HTMLElement) => show(message, message.project_path, opener, 'reply'), [show])
  const steer = useCallback((project_path: string | null, opener: HTMLElement) => show(null, project_path, opener, 'steer'), [show])
  const compose = useCallback((project_path: string | null, opener: HTMLElement) => show(null, project_path, opener, 'new'), [show])
  const close = useCallback(() => setRequest(previous => previous && { ...previous, open: false }), [])
  return { request, returnFocus, respond, steer, compose, close }
}
