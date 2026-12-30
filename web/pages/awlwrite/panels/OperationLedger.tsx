import { useState, type FormEvent } from 'react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { MetricPill, Pill, Table, ValueCell } from '@/core/components/DataSurfaces'
import { ActionToolbar, Input, Select, type ControlOption } from '@/core/components/FormControls'
import { useAwlwriteLedger, type LedgerQuery } from '../data/useAwlwriteLedger'
import { FORMAT } from '../format/format'
import { OperationDetail } from './OperationDetail'
import { OUTCOME_TONE } from './OutcomeFigures'

const ALL = 'all'
const FIRST_PAGE: readonly number[] = []
const NO_FILTERS = { search: '', tool_name: '', provider_family: '', status: '' }

interface LedgerChoices {
  tools: readonly string[]
  families: readonly string[]
  statuses: readonly string[]
}

function choices(label: string, names: readonly string[]): ControlOption[] {
  return [{ value: ALL, label }, ...names.map(name => ({ value: name, label: name }))]
}

/** The operation ledger: a bounded, searchable, filterable, paged table of individual records with a drilldown per row. */
export function OperationLedger({ tools, families, statuses }: LedgerChoices) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const [draft, setDraft] = useState('')
  const [offset, setOffset] = useState(0)
  const [earlier, setEarlier] = useState(FIRST_PAGE)
  const [openId, setOpenId] = useState<number | null>(null)
  const query: LedgerQuery = { offset, ...filters }
  const page = useAwlwriteLedger(query)

  function refilter(next: typeof NO_FILTERS) {
    setFilters(next)
    setOffset(0)
    setEarlier(FIRST_PAGE)
  }
  function submitSearch(event: FormEvent) {
    event.preventDefault()
    refilter({ ...filters, search: draft.trim() })
  }
  function choose(key: 'tool_name' | 'provider_family' | 'status', value: string) {
    refilter({ ...filters, [key]: value === ALL ? '' : value })
  }
  function next() {
    if (page.next_offset === null) return
    setEarlier([...earlier, offset])
    setOffset(page.next_offset)
  }
  function previous() {
    const last = earlier[earlier.length - 1]
    if (last === undefined) return
    setEarlier(earlier.slice(0, -1))
    setOffset(last)
  }

  return (
    <>
      <form onSubmit={submitSearch}>
        <ActionToolbar label="Ledger search and filters">
          <Input type="search" name="search" aria-label="Search operations" placeholder="Search tool, status, kind or provider" maxLength={100}
            value={draft} onChange={event => setDraft(event.target.value)} />
          <Button type="submit" variant="secondary" size="small">Search</Button>
          <Select label="Filter by tool" name="tool_name" compact value={filters.tool_name || ALL} onValueChange={value => choose('tool_name', value)} options={choices('All tools', tools)} />
          <Select label="Filter by provider family" name="provider_family" compact value={filters.provider_family || ALL} onValueChange={value => choose('provider_family', value)} options={choices('All providers', families)} />
          <Select label="Filter by outcome" name="status" compact value={filters.status || ALL} onValueChange={value => choose('status', value)} options={choices('All outcomes', statuses)} />
          <Button type="button" variant="quiet" size="small" onClick={() => { setDraft(''); refilter(NO_FILTERS) }}>Clear</Button>
        </ActionToolbar>
      </form>
      {page.failure ? <ContentState status="error" detail={page.failure} /> :
        page.pending || !page.rows ? <ContentState status="loading" /> :
          page.rows.length === 0 ? <ContentState status="empty" /> : (
            <>
              <Table caption="Governed operations, newest first" bounded>
                <thead><tr>
                  <th scope="col">Operation</th><th scope="col">Time</th><th scope="col">Tool</th><th scope="col">Kind</th>
                  <th scope="col">Outcome</th><th scope="col">Provider</th><th scope="col">Resources</th><th scope="col">Script paths</th><th scope="col">Record</th>
                </tr></thead>
                <tbody>
                  {page.rows.map(row => (
                    <tr key={row.operation_id}>
                      <th scope="row">{row.operation_id}</th><ValueCell tone="quiet">{row.operation_at}</ValueCell><ValueCell tone="quiet">{row.tool_name}</ValueCell><ValueCell tone="quiet">{row.operation_kind}</ValueCell>
                      <td><Pill tone={OUTCOME_TONE[row.status] ?? 'quiet'}>{row.status}</Pill></td><ValueCell tone="quiet">{row.provider_family}</ValueCell>
                      <ValueCell tone="violet">{FORMAT.count(row.resources_count)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.script_paths_count)}</ValueCell>
                      <td><Button variant="quiet" size="small" aria-label={`Open operation ${row.operation_id}`} onClick={() => setOpenId(row.operation_id)}>Open</Button></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <ActionToolbar label="Ledger pages">
                <Button variant="secondary" size="small" disabled={earlier.length === 0} onClick={previous}>Previous</Button>
                <Button variant="secondary" size="small" disabled={page.next_offset === null} onClick={next}>Next</Button>
                <span role="status"><MetricPill tone="violet">{page.returned} of {page.available} operations</MetricPill></span>
              </ActionToolbar>
            </>
          )}
      <OperationDetail operationId={openId} onClose={() => setOpenId(null)} />
    </>
  )
}
