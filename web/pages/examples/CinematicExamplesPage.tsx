import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AttentionStrip } from '@/core/components/AttentionStrip'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { Dialog } from '@/core/components/Dialog'
import { ControlRow, Workspace, WorkspaceSection } from '@/core/layout/Workspace'
import { Streamgraph } from '@/core/charts/streamgraph/Streamgraph'
import { CalendarHeatmap } from '@/core/charts/calendar-heatmap/CalendarHeatmap'
import { Sankey } from '@/core/charts/sankey/Sankey'
import { CartesianChart } from '@/core/charts/cartesian/CartesianChart'
import { ChartExampleDates, ChartExampleFilters } from './ChartExampleControls'
import { stream, calendar, calendarRange, calendarMaximum, cost, ranked, nodes, links, costColumns, rankedColumns } from './chartFixtures'

export default function CinematicExamplesPage() {
  const [state, setState] = useState('ready')
  const [acknowledged, setAcknowledged] = useState(false)
  const [selection, setSelection] = useState<ReactNode>()
  const [open, setOpen] = useState(false)
  const returnFocus = useRef<HTMLElement | null>(null)
  const select = (content: ReactNode, origin: HTMLElement) => {
    returnFocus.current = origin
    setSelection(content)
  }
  const unavailable = <ContentState status="unavailable" detail="Intentional fixture state. No live service is queried." />
  return <Workspace dataDense title="Data in the environment" description="Foundation visual reference. Authored fixtures only, not live telemetry. Select an observation, then inspect its detail.">
    <AttentionStrip actions={<><a href="#fixture-feed">Open feed</a><Button variant="consequential" compact onClick={() => setAcknowledged(true)}>{acknowledged ? 'Acknowledged' : 'Acknowledge'}</Button></>}>
      {acknowledged ? 'Fixture alert acknowledged locally. No operation was sent.' : 'Disk space critical: data/ (demonstration only)'}
    </AttentionStrip>
    <ChartExampleFilters state={state} onState={setState} />
    <WorkspaceSection title="Token flow by model">
      {state === 'unavailable' ? unavailable : <Streamgraph rows={stream} label="Token flow by model. Tokens, October 1 through 12, 2026. Aligned authored fixtures."
        onSelect={(row, origin) => select(<>{row[0]} / {row[2]} / {row[1]} tokens</>, origin)} />}
    </WorkspaceSection>
    <WorkspaceSection title="Daily usage calendar">
      {state === 'unavailable' ? unavailable : <CalendarHeatmap rows={calendar} range={calendarRange} maximum={calendarMaximum}
        label="Daily usage calendar. September through November 2026, with authored October token observations. Empty days are missing, not zero."
        onSelect={(row, origin) => select(<>{row[0]} / {row[1]} tokens</>, origin)} />}
    </WorkspaceSection>
    <WorkspaceSection title="Cost by provider">
      {state === 'unavailable' ? unavailable : <CartesianChart rows={cost} columns={costColumns} units="USD" plot="areaLine"
        label="Provider A cost. USD, October 1 through 12, 2026. Authored fixtures."
        onSelect={(row, origin) => select(<>{row.local_date} / {row.total_cost} USD</>, origin)} />}
    </WorkspaceSection>
    <ChartExampleDates />
    <WorkspaceSection title="Token flow">
      {state === 'unavailable' ? unavailable : <Sankey rows={nodes} links={links} label="Token flow. Supplied provider-to-model links, tokens."
        onSelect={(row, origin) => select(<>{row.name} / {row.value} tokens</>, origin)} />}
    </WorkspaceSection>
    <WorkspaceSection title="Top models by tokens">
      {state === 'unavailable' ? unavailable : <CartesianChart rows={ranked} columns={rankedColumns} units="tokens" plot="bars"
        label="Top models by tokens. Supplied rank order and exact values."
        onSelect={(row, origin) => select(<>{row.exact_model} / {row.total_tokens_display} tokens</>, origin)} />}
    </WorkspaceSection>
    <WorkspaceSection title="Selected observation" wide surface="contained">
      <div role="status">{selection ?? 'Select a plot mark or use its observations disclosure.'}</div>
      <ControlRow><Button disabled={!selection} onClick={event => { returnFocus.current = event.currentTarget; setOpen(true) }}>Inspect selected observation</Button></ControlRow>
      <p id="fixture-feed">Fixture feed: the critical strip, filters, plots and dates above are local demonstrations. No operational data or commands.</p>
    </WorkspaceSection>
    <Dialog open={open} onClose={() => setOpen(false)} title="Observation detail" description="The selected authored observation, unchanged by visual effects." returnFocus={returnFocus}>
      <p>{selection}</p>
    </Dialog>
  </Workspace>
}
