import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import helpConfig from '../../config/help.config.json'
import { readCaptureRun } from '../data/postApi'
import { InfoButton } from '../../../../../foundation/frontend/src/core/components/InfoButton'
import {
  SourceDialog,
  type SourceField,
  type SourceTone,
  type SourceValue,
} from '../../../../../foundation/frontend/src/core/components/SourceDialog'

export interface HelpFieldConfig {
  name: string
  meaning: string
}

export interface HelpEntryConfig {
  title: string
  status: string
  tone?: SourceTone
  /** The capture file in config/data/post_api whose run stamp fills `{run}` in the filters and freshness text. */
  capture?: string
  route: string
  sql_view: string | null
  shows: string
  read: string
  filters: string
  formula: string
  freshness: string
  caveats: string[]
  fields: HelpFieldConfig[]
  foot?: string
}

const entries = helpConfig as unknown as Readonly<Record<string, HelpEntryConfig>>

/** Look up one card, panel, tab or column help specification from config/help.config.json. */
export function readHelpEntry(entryKey: string): HelpEntryConfig | null {
  return entries[entryKey] ?? null
}

function entryTagTone(entry: HelpEntryConfig): SourceTone {
  if (entry.tone) return entry.tone
  if (entry.status === 'captured post_api') return 'frost'
  if (entry.status === 'wrong semantics') return 'critical'
  return 'warning'
}

/** `{run}` reads the `capture.run` stamp of the entry's capture file, or "not reported" when the file records none. */
function fillRun(text: string, capture: string | undefined): string {
  return text.replaceAll('{run}', (capture ? readCaptureRun(capture) : null) ?? 'not reported')
}

/**
 * Escape closes this help and nothing under it. The listener sits on the window in the capture phase, ahead of the
 * overview dialog's document listener, so the pop-out that holds the card stays open.
 */
function useHelpEscape(onClose: () => void) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const lifecycle = new AbortController()
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      close.current()
    }, { capture: true, signal: lifecycle.signal })
    return () => lifecycle.abort()
  }, [])
}

/** Render the shared Foundation SourceDialog for a configured help entry and its already-served row. */
export function SynapseHelpDialog({
  entry,
  served,
  onClose,
}: {
  entry: HelpEntryConfig
  served?: Readonly<Record<string, SourceValue>> | null
  onClose: () => void
}) {
  useHelpEscape(onClose)
  const hasServed = served !== undefined && served !== null
  const fields: SourceField[] = entry.fields.map(field => ({
    name: field.name,
    meaning: field.meaning,
    value: hasServed && Object.prototype.hasOwnProperty.call(served, field.name) ? served[field.name] ?? null : undefined,
  }))
  return (
    <SourceDialog
      title={entry.title}
      tag={{ label: entry.status, tone: entryTagTone(entry) }}
      shows={entry.shows}
      read={entry.read}
      request={entry.route}
      sqlView={entry.sql_view}
      fields={fields}
      served={hasServed}
      filters={fillRun(entry.filters, entry.capture)}
      formula={entry.formula}
      freshness={fillRun(entry.freshness, entry.capture)}
      caveats={entry.caveats}
      foot={entry.foot}
      notReported="not reported"
      onClose={onClose}
    />
  )
}

/**
 * A ? button bound to one config/help.config.json entry; opens Foundation SourceDialog on click.
 * The dialog mounts on the open pop-out itself: a card's backdrop filter would otherwise hold the fixed dialog
 * inside the card, and mounting outside the pop-out would leave it outside the pop-out's focus scope.
 */
export function CardHelpButton({
  entryKey,
  served,
}: {
  entryKey: string
  served?: Readonly<Record<string, SourceValue>> | null
}) {
  const [host, setHost] = useState<Element | null>(null)
  const entry = readHelpEntry(entryKey)
  if (!entry) return null
  return (
    <>
      <InfoButton label={`Help: ${entry.title}`} onClick={() => setHost(document.querySelector('.cortex-overview') ?? document.body)} />
      {host && createPortal(<SynapseHelpDialog entry={entry} served={served} onClose={() => setHost(null)} />, host)}
    </>
  )
}
