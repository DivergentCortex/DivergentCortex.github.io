import { type ControlOption, RadioGroup } from '../../../../../foundation/frontend/src/core/components/FormControls'

export type ThreadFilter = 'all' | 'mine' | 'response' | 'decisions'
export type ThreadOrder = 'newest' | 'oldest'

interface ThreadControlsProps {
  filter: ThreadFilter
  order: ThreadOrder
  onFilter: (filter: ThreadFilter) => void
  onOrder: (order: ThreadOrder) => void
}

/** The filters in the order of Synapse Watch.dc.html. 'to you' needs a recipient field, which the messages response does not serve, so it is shown unavailable. */
const filters: readonly ControlOption[] = [
  { value: 'all', label: 'all' },
  { value: 'to_you', label: 'to you', disabled: true },
  { value: 'mine', label: 'from you' },
  { value: 'response', label: 'response requested' },
  { value: 'decisions', label: 'proposals & decisions' },
]

const orders: readonly ControlOption[] = [
  { value: 'newest', label: 'newest first' },
  { value: 'oldest', label: 'oldest first' },
]

const TO_YOU_REASON = "'to you' is unavailable: the messages response serves no recipient field."

export function ThreadControls({ filter, order, onFilter, onOrder }: ThreadControlsProps) {
  return (
    <>
      <div title={TO_YOU_REASON}>
        <RadioGroup segmented label="Thread filter" options={filters} value={filter}
          onValueChange={(next) => {
            if (next === 'all' || next === 'mine' || next === 'response' || next === 'decisions') onFilter(next)
          }} />
      </div>
      <RadioGroup segmented label="Message order" options={orders} value={order}
        onValueChange={(next) => onOrder(next === 'oldest' ? 'oldest' : 'newest')} />
    </>
  )
}
