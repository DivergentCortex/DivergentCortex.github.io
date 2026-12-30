import { useCallback, useRef, useState } from 'react'
import { logError } from '@modules/tslogger/browser'
import type { ThreadMessage } from './ThreadMessages'

const OPEN_STORAGE_KEY = 'linchmoot.respond.open'
const MODES: readonly RespondRequest['mode'][] = ['new', 'steer', 'reply']

/** One opening of the Respond dialog. `sequence` gives each opening fresh dialog chrome state. */
export interface RespondRequest {
  sequence: number
  open: boolean
  mode: 'new' | 'steer' | 'reply'
  /** The message being answered, or null for steering with no source message. */
  source: ThreadMessage | null
  /** The preselected destination project; null addresses every project. */
  project_path: string | null
}

interface SavedOpenRequest {
  mode: RespondRequest['mode']
  source: ThreadMessage | null
  project_path: string | null
}

function isValidSource(value: unknown): value is ThreadMessage {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return Number.isInteger(record.message_id) && typeof record.project_path === 'string'
}

function readOpenRequest(): RespondRequest | null {
  try {
    const raw = window.sessionStorage.getItem(OPEN_STORAGE_KEY)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null
    const record = parsed as Record<string, unknown>
    if (typeof record.mode !== 'string' || !MODES.includes(record.mode as RespondRequest['mode'])) return null
    if (record.project_path !== null && typeof record.project_path !== 'string') return null
    const mode = record.mode as RespondRequest['mode']
    const source = record.source === null ? null : isValidSource(record.source) ? record.source : undefined
    if (source === undefined || (mode === 'reply' && source === null)) return null
    return { sequence: 1, open: true, mode, source, project_path: record.project_path }
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond open state read' })
    return null
  }
}

function writeOpenRequest(saved: SavedOpenRequest): void {
  try {
    window.sessionStorage.setItem(OPEN_STORAGE_KEY, JSON.stringify(saved))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond open state write' })
  }
}

function clearOpenRequest(): void {
  try {
    window.sessionStorage.removeItem(OPEN_STORAGE_KEY)
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'respond open state delete' })
  }
}

/** Open state of the Respond dialog and the control focus returns to when it closes. */
export function useRespondDialog() {
  const [request, setRequest] = useState<RespondRequest | null>(readOpenRequest)
  const returnFocus = useRef<HTMLElement | null>(null)

  const show = useCallback((source: ThreadMessage | null, project_path: string | null, opener: HTMLElement, mode: RespondRequest['mode']) => {
    returnFocus.current = opener
    writeOpenRequest({ mode, source, project_path })
    setRequest(previous => ({ sequence: (previous?.sequence ?? 0) + 1, open: true, mode, source, project_path }))
  }, [])
  const respond = useCallback((message: ThreadMessage, opener: HTMLElement) => show(message, message.project_path, opener, 'reply'), [show])
  const steer = useCallback((project_path: string | null, opener: HTMLElement) => show(null, project_path, opener, 'steer'), [show])
  const compose = useCallback((project_path: string | null, opener: HTMLElement) => show(null, project_path, opener, 'new'), [show])
  const close = useCallback(() => {
    clearOpenRequest()
    setRequest(previous => previous && { ...previous, open: false })
  }, [])
  const markSent = useCallback(() => { clearOpenRequest() }, [])
  return { request, returnFocus, respond, steer, compose, close, markSent }
}
