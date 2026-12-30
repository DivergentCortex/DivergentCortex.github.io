import { type ControlOption, RadioGroup } from '@/core/components/FormControls'
import { Button } from '@/core/components/Button'

export type ThreadFilter = 'all' | 'mine' | 'response' | 'decisions'
export type ThreadOrder = 'newest' | 'oldest'

interface ThreadControlsProps {
  filter: ThreadFilter
  order: ThreadOrder
  onFilter: (filter: ThreadFilter) => void
  onOrder: (order: ThreadOrder) => void
}

/** The filters in the order of LinchMoot Watch.dc.html. 'to you' needs a recipient field, which the messages response does not serve, so it is shown unavailable. */
const filters: readonly ControlOption[] = [
  { value: 'all', label: 'all' },
  { value: 'to_you', label: 'to you', disabled: true },
  { value: 'mine', label: 'from you', disabled: true },
  { value: 'response', label: 'response requested' },
  { value: 'decisions', label: 'proposals & decisions', disabled: true },
]

const orders: readonly ControlOption[] = [
  { value: 'newest', label: 'newest first' },
  { value: 'oldest', label: 'oldest first', disabled: true },
]

export function ThreadControls({ filter, order, onFilter, onOrder }: ThreadControlsProps) {
  return <>
    <RadioGroup segmented label="Message filter" options={filters} value={filter}
      onValueChange={next => {
        if (next === 'all' || next === 'mine' || next === 'response' || next === 'decisions') onFilter(next)
      }} />
    <RadioGroup segmented label="Message order" options={orders} value={order}
      onValueChange={next => onOrder(next === 'oldest' ? 'oldest' : 'newest')} />
  </>
}

export function SystemMessagesButton({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return <Button variant="secondary" size="small" onClick={onToggle}>
    {show ? 'Hide system messages' : 'Show system messages'}
  </Button>
}
