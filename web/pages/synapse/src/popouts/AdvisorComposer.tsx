import { useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'

/** The Advisor pop-out footer: a draft box with the attach and send controls. */
export function AdvisorComposer() {
  const [draft, setDraft] = useState('')
  return <div className="cortex-composer" data-compact="true">
    <textarea className="cortex-textarea" data-slot="textarea" rows={2} aria-label="Message to the advisor" placeholder="Ask the advisor: what needs my attention? Clean up this backlog. What shipped?" value={draft} onChange={event => setDraft(event.target.value)} />
    <div className="cortex-composer__toolbar">
      <Button variant="quiet" size="small">Attach screenshot</Button>
      <span className="synapse-popouts__spacer" />
      <Button variant="primary" size="small" disabled={draft.trim() === ''}>Send to advisor</Button>
    </div>
  </div>
}
