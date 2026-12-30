import { Button } from '@/core/components/Button'
import { Well } from '@/core/components/Surface'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Thumbnails } from '@/core/components/Thumbnails'
import type { StagedAttachment } from '@/core/runtime/useAttachments'
import { OperatorSession } from '../boards/OperatorSession'
import { useState } from 'react'
import { hasFleetAddress, SYSTEM_DESTINATION, type RespondPayload } from './respondPayload'
import type { ThreadPostReceipt } from './postMessage'

interface RespondResultProps {
  payload: RespondPayload
  destination: string
  receipt: ThreadPostReceipt | null
  wholeProjects: readonly string[]
  projectName: (path: string) => string
  attachments: readonly StagedAttachment[]
  authenticated: boolean
  pending: boolean
  error: string
  destinationUnavailable: boolean
  onSend: () => void
  onEdit: () => void
  onClose: () => void
}

export function RespondResult({ payload, destination, receipt, wholeProjects, projectName, attachments, authenticated, pending, error, destinationUnavailable, onSend, onEdit, onClose }: RespondResultProps) {
  const broadcast = payload.project_path === SYSTEM_DESTINATION
  // LinchMoot reads @system on the body's first line, and @fleet anywhere, as an all-systems directive whatever project it is posted in.
  const allSystems = broadcast || hasFleetAddress(payload.body)
  const [confirming, setConfirming] = useState(false)
  const projectWideWake = !broadcast && /^(?:To @|CC: Copy to @)/im.test(payload.body)
    && /\B@all(?![\w-])/i.test(payload.body)
  const distribution = receipt?.system_directive
  if (receipt) return <section className="cortex-respond__result" aria-label="Posted message">
    <RecessedWell tone="ok" role="status">Posted message #{receipt.message_id} in {destination}</RecessedWell>
    {receipt.projectCopies.length > 0 && <ul aria-label="Whole project copies">
      {receipt.projectCopies.map(copy => <li key={copy.project_path}>
        {projectName(copy.project_path)} · {'error' in copy ? `Post unconfirmed: ${copy.error}` : `Posted #${copy.message_id}`}
      </li>)}
    </ul>}
    {broadcast && !distribution && <RecessedWell tone="warning">LinchMoot did not confirm system distribution.</RecessedWell>}
    {distribution && ('distributed' in distribution
      ? <p role="alert">{distribution.detail}</p>
      : <><p role="status">{distribution.delivered.length} of {distribution.targets} projects received a copy.
        {distribution.already_present.length > 0 && ` ${distribution.already_present.length} already had a copy.`}</p>
        {distribution.failed.length > 0 && <ul>{distribution.failed.map(failure => <li key={failure.project_path}>{failure.project_path} · {failure.error}</li>)}</ul>}
        {distribution.summary_error && <p role="alert">{distribution.summary_error}</p>}
      </>)}
    <div className="cortex-respond__actions"><Button variant="primary" onClick={onClose}>Done</Button></div>
  </section>

  if (confirming) return <section className="cortex-respond__result" aria-label="Confirm send to all systems">
    <RecessedWell tone="warning" role="alert">This message goes to every project and every agent as a system directive.</RecessedWell>
    <h3 className="cortex-respond__subject">{payload.topic}</h3>
    <div className="cortex-respond__actions">
      <Button variant="secondary" autoFocus onClick={() => setConfirming(false)} disabled={pending}>Cancel</Button>
      <Button variant="consequential" disabled={!authenticated || pending || destinationUnavailable}
        onClick={() => { setConfirming(false); onSend() }}>{pending ? 'Posting...' : 'Send to all systems'}</Button>
    </div>
  </section>

  return <section className="cortex-respond__result" aria-label="Review message">
    <dl className="cortex-respond__details">
      <div><dt className="cortex-field-label">Send to</dt><dd>{destination}</dd></div>
      {wholeProjects.length > 0 && <div><dt className="cortex-field-label">Whole projects (@all)</dt><dd>{wholeProjects.join(', ')}</dd></div>}
      {!broadcast && <div><dt className="cortex-field-label">Message type</dt><dd>{payload.kind}</dd></div>}
      {payload.ref_message_id !== null && <div><dt className="cortex-field-label">Reply to</dt><dd>#{payload.ref_message_id}</dd></div>}
    </dl>
    <h3 className="cortex-respond__subject">{payload.topic}</h3>
    <Well className="cortex-respond__preview" role="region" aria-label="Message preview" tabIndex={0}>{payload.body}</Well>
    <Thumbnails label="Screenshots attached to this message"
      items={attachments.map(item => ({ id: String(item.id), src: item.url, label: item.file.name || `Screenshot ${item.id}` }))} />
    {projectWideWake && <RecessedWell tone="warning" role="status">@all requests a project-wide wake even with named recipients.</RecessedWell>}
    {!authenticated && <OperatorSession />}
    {destinationUnavailable && <p role="status">A selected project is absent from the active-project list. Edit the message to update its destinations.</p>}
    {error && <p role="alert">{error}</p>}
    <div className="cortex-respond__actions">
      <Button variant="quiet" size="small" onClick={onEdit} disabled={pending}>Edit message</Button>
      <Button variant="quiet" size="small" onClick={onClose} disabled={pending}>Cancel</Button>
      <Button variant={allSystems ? 'consequential' : 'primary'} onClick={allSystems ? () => setConfirming(true) : onSend} disabled={!authenticated || pending || destinationUnavailable}>
        {pending ? 'Posting…' : broadcast ? 'Post to all projects' : wholeProjects.length ? 'Post to selected projects' : 'Post message'}
      </Button>
    </div>
  </section>
}
