import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { RadioGroup } from '@/core/components/FormControls'
import { FactWell, OverviewCard, OverviewModal } from '@/core/components/OverviewModal'
import { TextAction } from '@/core/components/TextAction'
import { WorkspaceSection } from '@/core/layout/Workspace'

interface ExampleItem { id: string; label: string; detail: string; tone: 'plain' | 'warning' | 'critical' }

const GROUPS: ReadonlyArray<{ id: string; label: string; swatch: string; summary: string; items: readonly ExampleItem[] }> = [
  {
    id: 'north', label: 'north', swatch: 'var(--cortex-project-myelindrite)', summary: 'example group',
    items: [
      { id: 'north-one', label: 'north-one', detail: 'A plain card. Click the body to drill in.', tone: 'plain' },
      { id: 'north-two', label: 'north-two', detail: 'A warning card with an amber stripe.', tone: 'warning' },
    ],
  },
  {
    id: 'east', label: 'east', swatch: 'var(--cortex-project-cortex-axon)', summary: 'example group',
    items: [{ id: 'east-one', label: 'east-one', detail: 'A critical card with a red stripe and ground.', tone: 'critical' }],
  },
]
const FILTERS = [{ value: 'all', label: 'all' }, { value: 'flagged', label: 'flagged' }]
const SELECT_LABELS = { empty: 'Tick to select this card.', staged: 'Selected. Click to untick.' }

export function OverviewExample() {
  const [open, setOpen] = useState(false)
  const [drillId, setDrillId] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [filter, setFilter] = useState('all')
  const groups = GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => filter === 'all' || item.tone !== 'plain') }))
  return (
    <WorkspaceSection title="Overview modal" caption="Every item at once, one item on its own in the same dialog, and a controls footer. Authored example items.">
      <Button variant="secondary" size="small" onClick={() => setOpen(true)}>Open the example overview</Button>
      <OverviewModal open={open} onClose={() => { setOpen(false); setDrillId(null) }} title="Example overview" backLabel="‹ all items"
        subtitle="click a card to drill in"
        filters={<RadioGroup segmented label="Example filter" options={FILTERS} value={filter} onValueChange={setFilter} />}
        groups={groups} emptyText="No items match this filter."
        selected={selected} onSelected={setSelected} drillId={drillId} onDrill={setDrillId}
        drillAccent={(item) => GROUPS.find((group) => group.items.includes(item))?.swatch ?? 'var(--cortex-project-fallback)'}
        renderCard={(item, isSelected, toggle, openCard) => (
          <OverviewCard key={item.id} selected={isSelected} onToggle={toggle} onOpen={openCard} tone={item.tone} selectLabels={SELECT_LABELS}>
            <span>{item.label}</span>
            <span>{item.detail}</span>
          </OverviewCard>
        )}
        renderDrill={(item) => (
          <>
            <h3>{item.label}</h3>
            <FactWell label="tone">{item.tone}</FactWell>
            <p>{item.detail} Esc or the back link returns to the overview; the arrow keys step through the items.</p>
          </>
        )}
        footer={selected.length === 0 && drillId === null
          ? <span>Open an item, or tick several, to act on them here.</span>
          : <span>{drillId ?? selected.join(', ')} <TextAction inline onClick={() => setSelected([])}>clear selection</TextAction></span>} />
    </WorkspaceSection>
  )
}
