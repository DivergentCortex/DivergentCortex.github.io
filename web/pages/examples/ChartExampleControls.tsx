import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { Input, Select } from '@/core/components/FormControls'
import { ControlRow, Field, WorkspaceSection } from '@/core/layout/Workspace'

const ALL = [{ value: 'all', label: 'All (fixture)' }]
const DAY = [{ value: 'day', label: 'Day' }]
const STATES = [{ value: 'ready', label: 'Supplied observations' }, { value: 'unavailable', label: 'Unavailable' }]

export function ChartExampleFilters({ state, onState }: { state: string; onState: (state: string) => void }) {
  return <WorkspaceSection title="Filters" wide>
    <ControlRow>
      <Field label="Bucket"><Select label="Bucket" options={DAY} value="day" /></Field>
      <Field label="Provider"><Select label="Provider" options={ALL} value="all" /></Field>
      <Field label="Model"><Select label="Model" options={ALL} value="all" /></Field>
      <Field label="Project"><Select label="Project" options={ALL} value="all" /></Field>
      <Field label="Fixture state"><Select label="Fixture state" options={STATES} value={state} onValueChange={onState} /></Field>
    </ControlRow>
  </WorkspaceSection>
}

export function ChartExampleDates() {
  const [from, setFrom] = useState('2026-10-01')
  const [to, setTo] = useState('2026-10-31')
  const [notice, setNotice] = useState('Authored October fixture. Date inputs demonstrate controls, not live filtering.')
  return <WorkspaceSection title="2026-10-01 / 2026-10-31">
    <form onSubmit={event => { event.preventDefault(); setNotice('Range retained locally. The authored fixture values remain unchanged.') }}>
      <Field label="From" htmlFor="chart-from"><Input id="chart-from" type="date" value={from} onChange={event => setFrom(event.target.value)} required /></Field>
      <Field label="To" htmlFor="chart-to"><Input id="chart-to" type="date" value={to} onChange={event => setTo(event.target.value)} required /></Field>
      <ControlRow>
        <Button type="submit">Apply</Button>
        <Button variant="quiet" onClick={() => { setFrom(''); setTo(''); setNotice('Local date inputs cleared. Fixture values are unchanged.') }}>Clear</Button>
      </ControlRow>
    </form>
    <p role="status">{notice}</p>
  </WorkspaceSection>
}
