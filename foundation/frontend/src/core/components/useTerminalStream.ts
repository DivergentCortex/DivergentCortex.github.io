import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { logError } from '@modules/tslogger/browser'

export interface TerminalEntry {
  /** Stable identity supplied by the consumer for this entry. */
  key: string
  log_time: string
  log_severity_label: string
  log_message: string
  tone: 'info' | 'ok' | 'warning' | 'critical' | 'verbose'
}

function markdownText(value: string): string {
  return value.replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Reader position and copy progress for an append-only terminal. */
export function useTerminalStream(entries: readonly TerminalEntry[]) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const atBottom = useRef(true)
  const previousCount = useRef(0)
  const generation = useRef(0)
  const mounted = useRef(false)
  const copying = useRef(false)
  const [boundary, setBoundary] = useState<number | null>(null)
  const [copied, setCopied] = useState(0)
  const [copyPending, setCopyPending] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  useLayoutEffect(() => {
    if (entries.length < previousCount.current) {
      generation.current += 1
      setCopied(0)
      setBoundary(null)
      atBottom.current = true
    }
    const body = bodyRef.current
    const previous = previousCount.current
    if (body && atBottom.current) body.scrollTop = body.scrollHeight
    else if (entries.length > previous) setBoundary((value) => value ?? previous)
    previousCount.current = entries.length
  }, [entries])

  function onScroll() {
    const body = bodyRef.current
    if (!body) return
    atBottom.current = body.scrollHeight - body.clientHeight - body.scrollTop <= 1
    if (atBottom.current) setBoundary(null)
  }

  function jumpToNew() {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
    atBottom.current = true
    setBoundary(null)
  }

  async function copyNew() {
    if (copying.current || copied >= entries.length) return
    copying.current = true
    setCopyPending(true)
    setCopyFailed(false)
    const currentGeneration = generation.current
    const end = entries.length
    const markdown = entries.slice(copied, end).map((entry) =>
      `- ${markdownText(entry.log_time)} ${markdownText(entry.log_severity_label)}: ${markdownText(entry.log_message)}`,
    ).join('\n')
    try {
      await navigator.clipboard.writeText(markdown)
      if (mounted.current && generation.current === currentGeneration) setCopied(end)
    } catch (error) {
      logError(error, { source: 'TerminalStream.copyNew' })
      if (mounted.current) setCopyFailed(true)
    } finally {
      copying.current = false
      if (mounted.current) setCopyPending(false)
    }
  }

  return { bodyRef, boundary, onScroll, jumpToNew, copyNew, copyPending, copyFailed, canCopy: copied < entries.length }
}
