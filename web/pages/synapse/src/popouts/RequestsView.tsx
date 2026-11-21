import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'

export type RequestsTab = 'req' | 'res'

const NOT_REPORTED = String.fromCodePoint(0x2014)
const MISSING_REQUESTS = 'Not reported: no parked requests are supplied.'
const MISSING_RESEARCH = 'Not reported: no research records are supplied.'

const tabs: readonly { id: RequestsTab; label: string }[] = [
  { id: 'req', label: `requests · ${NOT_REPORTED}` },
  { id: 'res', label: `research · ${NOT_REPORTED}` },
]

const footNotes: Readonly<Record<RequestsTab, string>> = {
  req: 'A request is a deferred task. Open one to send it to tasks or retire it.',
  res: 'Records are independent of task review and status.',
}

/** The section switch in the dialog header of Synapse Pop-outs.dc.html (lines 34 to 44). */
export function RequestsTabs({ tab, onTab }: { tab: RequestsTab; onTab: (tab: RequestsTab) => void }) {
  return <div role="radiogroup" aria-label="Section" data-segmented="true" className="cortex-radio-group">
    {tabs.map(item => <label className="cortex-choice" key={item.id}>
      <button type="button" role="radio" className="cortex-radio" data-state={tab === item.id ? 'checked' : 'unchecked'} aria-checked={tab === item.id} aria-label={item.label} onClick={() => onTab(item.id)} /><span>{item.label}</span>
    </label>)}
  </div>
}

export function requestsFootNote(tab: RequestsTab): string {
  return footNotes[tab]
}

/** The Requests and research body of Synapse Pop-outs.dc.html (lines 267 to 317). The responses serve no requests and no research records, so each list shows as not reported and its bar actions stay disabled. */
export function RequestsView({ tab }: { tab: RequestsTab }) {
  const requests = tab === 'req'
  return <div className="cortex-row-list">
    <div className="cortex-row-bar" role="toolbar" aria-label={requests ? 'Selected requests' : 'Selected research records'}>
      <Button variant="quiet" size="small" disabled>{`Select all ${NOT_REPORTED}`}</Button>
      <span className="cortex-row-bar__line">Tick rows to act on several at once, or open one</span>
      <span className="cortex-row-bar__spacer" />
      {requests
        ? <>
          <Button variant="primary" size="small" disabled title="Turn the selected requests into open tasks">Send to tasks</Button>
          <Button variant="consequential" size="small" disabled title="Retire the selected requests. Asks for a reason.">Retire</Button>
        </>
        : <Button variant="secondary" size="small" disabled title="Link the selected records to a task">Link to task</Button>}
    </div>
    <p className="cortex-overview__empty">{requests ? MISSING_REQUESTS : MISSING_RESEARCH}</p>
  </div>
}
