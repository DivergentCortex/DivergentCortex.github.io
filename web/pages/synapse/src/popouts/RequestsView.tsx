import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RadioGroup } from '../controls/RadioGroup'
import '../styles/popouts.css'

export type RequestsTab = 'req' | 'res'

const NOT_REPORTED = String.fromCodePoint(0x2014)

const tabs: readonly { id: RequestsTab; label: string }[] = [
  { id: 'req', label: `requests · ${NOT_REPORTED}` },
  { id: 'res', label: `research · ${NOT_REPORTED}` },
]

const footNotes: Readonly<Record<RequestsTab, string>> = {
  req: 'A request is a deferred task. Open one to send it to tasks or retire it.',
  res: 'Records are independent of task review and status.',
}

/** A deferred task as the requests list renders it. No supplied response carries request records. */
interface RequestRecord {
  id: string | number
  owner: string | null
  age: string | null
  title: string | null
  body: string | null
}

/** A research record as the research list renders it. No supplied response carries research records. */
interface ResearchRecord {
  id: string | number
  title: string | null
  at: string | null
  revision: string | null
  citations: string | null
  file: string | null
}

const requestRecords: readonly RequestRecord[] = []
const researchRecords: readonly ResearchRecord[] = []

function shown(value: string | number | null | undefined): string {
  return value == null || value === '' ? NOT_REPORTED : String(value)
}

/** Switch between requests and research. */
export function RequestsTabs({ tab, onTab }: { tab: RequestsTab; onTab: (tab: RequestsTab) => void }) {
  return <RadioGroup label="Section" options={tabs} value={tab} onChange={onTab} />
}

export function requestsFootNote(tab: RequestsTab): string {
  return footNotes[tab]
}

interface RowProps<RecordType> {
  record: RecordType
  selected: boolean
  expanded: boolean
  onToggle: () => void
  onExpand: () => void
}

function rowKeys(onExpand: () => void) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onExpand()
  }
}

function RequestRow({ record, selected, expanded, onToggle, onExpand }: RowProps<RequestRecord>) {
  const ownerColor = 'var(--cortex-steel)' as string
  return <article className="cortex-row cortex-data-board-row" data-selected={selected ? 'true' : 'false'} data-open={expanded ? 'true' : 'false'}>
    <button type="button" className="cortex-select-box cortex-row__box" data-state={selected ? 'staged' : 'empty'} aria-pressed={selected}
      aria-label={selected ? 'Selected. Click to untick.' : 'Select this request'}
      title={selected ? 'Selected. Click to untick.' : 'Select this request'} onClick={onToggle} />
    <div className="cortex-row__main">
      <div className="cortex-row__hit" role="button" tabIndex={0} onClick={onExpand} onKeyDown={rowKeys(onExpand)}
        aria-expanded={expanded} title={expanded ? 'Click to collapse' : 'Click to read all of it and act'}>
        <div className="cortex-row__head">
          <div className="cortex-row__chips">
            <button type="button" className="cortex-chip-bar__chip" aria-pressed="false" onClick={onExpand}
              title={`Open request #${shown(record.id)}`}><span>#{shown(record.id)}</span></button>
            <span className="cortex-tag" data-tone="quiet">deferred</span>
            <button type="button" className="cortex-chip-bar__chip" aria-pressed="false" title={`Owner: ${shown(record.owner)}`}>
              <span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': ownerColor } as CSSProperties} />
              <span>{shown(record.owner)}</span>
            </button>
          </div>
          <span className="cortex-row__end"><span>parked {shown(record.age)} ago</span>
            <span className="cortex-row__chev" aria-hidden="true">{expanded ? '▴' : '▾'}</span></span>
        </div>
        <p className="cortex-row__body"><span className="cortex-row__title">{shown(record.title)}</span>
          <span className="cortex-row__sep"> · </span>{shown(record.body)}</p>
      </div>
      {expanded && <div className="cortex-row__actions" role="group" aria-label="This request">
        <Button variant="primary" size="small" disabled title="Turn this request into an open task">Send to tasks</Button>
        <Button variant="consequential" size="small" disabled title="Retire this request. Asks for a reason.">Retire</Button>
      </div>}
    </div>
  </article>
}

function ResearchRow({ record, selected, expanded, onToggle, onExpand }: RowProps<ResearchRecord>) {
  return <article className="cortex-row cortex-data-board-row synapse-popouts__research-row" data-selected={selected ? 'true' : 'false'} data-open={expanded ? 'true' : 'false'}>
    <button type="button" className="cortex-select-box cortex-row__box" data-state={selected ? 'staged' : 'empty'} aria-pressed={selected}
      aria-label={selected ? 'Selected. Click to untick.' : 'Select this record'}
      title={selected ? 'Selected. Click to untick.' : 'Select this record'} onClick={onToggle} />
    <div className="cortex-row__main">
      <div className="cortex-row__hit" role="button" tabIndex={0} onClick={onExpand} onKeyDown={rowKeys(onExpand)}
        aria-expanded={expanded} title={expanded ? 'Click to collapse' : 'Click for the file and actions'}>
        <div className="cortex-row__head">
          <div className="cortex-row__chips">
            <button type="button" className="cortex-chip-bar__chip" aria-pressed="false" onClick={onExpand}
              title={`Open research record ${shown(record.id)}`}><span>R{shown(record.id)}</span></button>
            <span className="cortex-tag" data-tone="frost">imported document</span>
            <span className="cortex-tag" data-tone="quiet">revision {shown(record.revision)}</span>
            <span className="cortex-tag" data-tone="quiet">citations {shown(record.citations)}</span>
            <span className="cortex-tag" data-tone="quiet">{NOT_REPORTED}</span>
          </div>
          <span className="cortex-row__end"><span>{shown(record.at)}</span>
            <span className="cortex-row__chev" aria-hidden="true">{expanded ? '▴' : '▾'}</span></span>
        </div>
        <p className="cortex-row__body"><span className="cortex-row__title">{shown(record.title)}</span></p>
      </div>
      {expanded && <div className="cortex-row__actions">
        <span className="cortex-row__file">{shown(record.file)}</span>
        <Button variant="secondary" size="small" disabled title="Open the research file">Open file</Button>
        <Button variant="quiet" size="small" disabled title="Link this record to a task">Link to task</Button>
      </div>}
    </div>
  </article>
}

/** Render the request or research list with its selection bar and actions. */
export function RequestsView({ tab }: { tab: RequestsTab }) {
  const requests = tab === 'req'
  const [selected, setSelected] = useState<readonly (string | number)[]>([])
  const [expanded, setExpanded] = useState<string | number | null>(null)
  const ids = requests ? requestRecords.map(record => record.id) : researchRecords.map(record => record.id)
  const all = ids.length > 0 && ids.every(id => selected.includes(id))
  const noun = requests ? 'request' : 'record'
  const toggle = (id: string | number) => setSelected(current =>
    current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  const expand = (id: string | number) => setExpanded(current => current === id ? null : id)
  return <div className="cortex-row-list">
    <div className="cortex-row-bar" role="toolbar" aria-label={requests ? 'Selected requests' : 'Selected research records'}>
      <Button variant={all ? 'primary' : 'quiet'} size="small" disabled={ids.length === 0} aria-pressed={all}
        onClick={() => setSelected(all ? [] : ids)}>{all ? 'Clear all' : `Select all ${NOT_REPORTED}`}</Button>
      <span className="cortex-row-bar__line">{selected.length
        ? `${selected.length} ${noun}${selected.length === 1 ? '' : 's'} selected`
        : 'Tick rows to act on several at once, or open one'}</span>
      <span className="cortex-row-bar__spacer" />
      {requests
        ? <>
          <Button variant="primary" size="small" disabled title="Turn the selected requests into open tasks">Send to tasks{selected.length ? ` · ${selected.length}` : ''}</Button>
          <Button variant="consequential" size="small" disabled title="Retire the selected requests. Asks for a reason.">Retire{selected.length ? ` · ${selected.length}` : ''}</Button>
        </>
        : <Button variant="secondary" size="small" disabled title="Link the selected records to a task">Link to task{selected.length ? ` · ${selected.length}` : ''}</Button>}
    </div>
    {requests
      ? requestRecords.map(record => <RequestRow key={record.id} record={record} selected={selected.includes(record.id)}
        expanded={expanded === record.id} onToggle={() => toggle(record.id)} onExpand={() => expand(record.id)} />)
      : researchRecords.map(record => <ResearchRow key={record.id} record={record} selected={selected.includes(record.id)}
        expanded={expanded === record.id} onToggle={() => toggle(record.id)} onExpand={() => expand(record.id)} />)}
  </div>
}
