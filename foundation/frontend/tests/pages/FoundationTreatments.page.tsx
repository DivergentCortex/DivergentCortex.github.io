import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '../../src/core/components/Button'
import { Card } from '../../src/core/components/Surface'
import { ChipFilterBar } from '../../src/core/components/ChipFilterBar'
import { RecessedWell } from '../../src/core/components/RecessedWell'
import { MetricTile } from '../../src/core/components/MetricTile'
import { Dialog } from '../../src/core/components/Dialog'
import { AreaTrendDrillChart } from '../../src/core/charts/area-trend-drill/AreaTrendDrillChart'
import '../../src/core/foundation.css'
import { PanelTilePreview } from './PanelTilePreview'

const rows = [
  { provider: 'Example A', local_dates: ['Day 1', 'Day 2', 'Day 3'], cost_usd_series: [1, 3, 2] },
  { provider: 'Example B', local_dates: ['Day 1', 'Day 2', 'Day 3'], cost_usd_series: [2, 1, 3] },
]
const chips = [{ id: 'a', label: 'Example A', swatch: 'var(--cortex-data-frost)' }, { id: 'b', label: 'Example B', swatch: 'var(--cortex-threshold-luminous)' }]

function ExampleChart() {
  return <AreaTrendDrillChart title="Example chart" units="example" rows={{ rows, returned: 2, available: 2, complete: true }}
    columns={{ category: 'local_dates', series: 'provider', value: 'cost_usd_series' }}
    prepared={{ category: 'local_dates', id: 'provider', values: 'cost_usd_series', rows }}
    selectionKeys={['provider']} levels={[]} frame="plain" display={{ areaMode: 'overlay', tooltip: 'native', selectable: false }} />
}

function FoundationTreatments() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(['a', 'b'])
  return <main style={{ padding: 'var(--cortex-space-lg)', display: 'grid', gap: 'var(--cortex-space-md)' }}>
    <Card title="Foundation treatments" actions={<Button variant="quiet" size="small" onClick={() => setOpen(true)}>open</Button>}>
      <div style={{ display: 'flex', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
        <RecessedWell valueState="info">0</RecessedWell>
        <RecessedWell valueState="good" valueThreshold="90">95</RecessedWell>
        <RecessedWell valueState="warning" valueThreshold="80">75</RecessedWell>
        <RecessedWell valueState="critical" valueThreshold="50">40</RecessedWell>
        <RecessedWell valueState="missing" />
      </div>
      <RecessedWell tone="frost" tooltip="Example range">Example range</RecessedWell>
      <ChipFilterBar aria-label="Example sources" chips={chips} selected={selected} onChange={setSelected} />
      <div style={{ display: 'flex', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
        <Button variant="primary">primary</Button><Button variant="secondary">secondary</Button>
        <Button variant="quiet">quiet</Button><Button variant="ghost">ghost</Button>
        <Button variant="consequential">consequential</Button><Button variant="destructive">destructive</Button>
      </div>
      <MetricTile label="Example value" value="3" tone="frost" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <MetricTile label="Measured zero" value={0} valueState="info" tone="quiet" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <MetricTile label="Good value" value={95} valueState="good" valueThreshold="90" tone="quiet" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <MetricTile label="Warning value" value={75} valueState="warning" valueThreshold="80" tone="quiet" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <MetricTile label="Critical value" value={40} valueState="critical" valueThreshold="50" tone="quiet" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <MetricTile label="Missing value" value={null} tone="quiet" note="Example" onInfo={() => setOpen(true)} onOpen={() => setOpen(true)} openHelp="Open example" />
      <RecessedWell tone="quiet"><span style={{ fontFamily: 'var(--cortex-font-display)', fontSize: 'var(--cortex-text-heading)' }}>Heading</span></RecessedWell>
      <RecessedWell tone="quiet"><span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-data)' }}>Data</span></RecessedWell>
      <ExampleChart />
    </Card>
    <Dialog open={open} onClose={() => setOpen(false)} title="Example dialog">
      <RecessedWell tone="quiet">Example dialog content</RecessedWell>
      <ExampleChart />
    </Dialog>
    <PanelTilePreview />
  </main>
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<FoundationTreatments />)
