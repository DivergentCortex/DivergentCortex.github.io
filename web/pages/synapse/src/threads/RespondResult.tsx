import { useEffect, useRef, useState } from 'react'
import { log } from '@modules/tslogger/browser'
import { copyText } from '../../../../../foundation/frontend/src/core/runtime/copyText'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { CodeSurface } from '../../../../../foundation/frontend/src/core/components/CodeSurface'
import { MetricPill } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import type { RespondPayload } from './respondPayload'

/** The prepared payload, labelled as a local showcase action, with a copy control. Nothing is delivered. */
export function RespondResult({ payload, onEdit, onClose }: { payload: RespondPayload; onEdit: () => void; onClose: () => void }) {
  const [copy, setCopy] = useState<{ text: string; copied: boolean } | null>(null)
  const lifecycle = useRef<AbortController | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    lifecycle.current = controller
    return () => {
      controller.abort()
      lifecycle.current = null
    }
  }, [])
  const text = JSON.stringify(payload, null, 2)
  // A clipboard write that resolves after the payload changed reports on text no longer shown.
  const outcome = copy?.text === text ? copy : null

  async function copyPayload() {
    const signal = lifecycle.current?.signal
    if (!signal || signal.aborted) return
    const copied = await copyText(text)
    if (signal.aborted) return
    setCopy({ text, copied })
    // The shared helper records the clipboard outcome; this record names the payload that was copied.
    if (copied) log(`Respond payload copied to the clipboard (project_path=${payload.project_path})`, 'info')
  }

  return <section className="synapse-respond__result" aria-label="Showcase action result">
    <MetricPill tone="warning">Showcase action: prepared on this page, not delivered</MetricPill>
    <MetricPill>This public page is static. No Synapse service is behind it to receive a post, so nothing was sent.</MetricPill>
    <CodeSurface>{text}</CodeSurface>
    <div className="synapse-respond__actions">
      <span role="status">
        {outcome?.copied === true && <MetricPill tone="ok">Payload copied to the clipboard</MetricPill>}
        {outcome?.copied === false && <MetricPill tone="critical">Clipboard unavailable. Select the payload above and copy it.</MetricPill>}
      </span>
      <Button variant="quiet" size="small" aria-label="Edit message" onClick={onEdit}>Edit message</Button>
      <Button variant="quiet" size="small" aria-label="Done, close dialog" onClick={onClose}>Done</Button>
      <Button variant="primary" aria-label="Copy payload" autoFocus onClick={() => void copyPayload()}>Copy payload</Button>
    </div>
  </section>
}
