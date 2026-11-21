import '../styles/threads.css'

export type ThreadFilter = 'all' | 'mine' | 'response' | 'decisions'
export type ThreadOrder = 'newest' | 'oldest'

interface ThreadControlsProps {
  title: string
  filter: ThreadFilter
  order: ThreadOrder
  onFilter: (filter: ThreadFilter) => void
  onOrder: (order: ThreadOrder) => void
}

type FilterItem = { id: ThreadFilter; label: string } | { id: 'to_you'; label: string; unavailable: string }

/** The filters in the order of Synapse Watch.dc.html. 'to you' needs a recipient field, which the messages response does not serve, so it is shown unavailable. */
const filters: readonly FilterItem[] = [
  { id: 'all', label: 'all' },
  { id: 'to_you', label: 'to you', unavailable: 'Not available: the messages response serves no recipient field.' },
  { id: 'mine', label: 'from you' },
  { id: 'response', label: 'response requested' },
  { id: 'decisions', label: 'proposals & decisions' },
]

export function ThreadControls({ title, filter, order, onFilter, onOrder }: ThreadControlsProps) {
  return (
    <div className="synapse-threads__heading">
      <h2>{title}</h2>
      <div role="radiogroup" aria-label="Thread filter" data-segmented="true" className="cortex-radio-group">
        {filters.map(item => 'unavailable' in item
          ? <label className="cortex-choice" key={item.id}>
            <button type="button" role="radio" className="cortex-radio" data-state="unchecked" aria-checked={false} disabled title={item.unavailable} /><span>{item.label}</span>
          </label>
          : <label className="cortex-choice" key={item.id}>
            <button type="button" role="radio" className="cortex-radio" data-state={filter === item.id ? 'checked' : 'unchecked'}
              aria-checked={filter === item.id} onClick={() => onFilter(item.id)} /><span>{item.label}</span>
          </label>)}
      </div>
      <div role="radiogroup" aria-label="Message order" data-segmented="true" className="cortex-radio-group synapse-threads__order">
        {(['newest', 'oldest'] as const).map(item => <label className="cortex-choice" key={item}>
          <button type="button" role="radio" className="cortex-radio" data-state={order === item ? 'checked' : 'unchecked'}
            aria-checked={order === item} onClick={() => onOrder(item)} /><span>{item} first</span>
        </label>)}
      </div>
    </div>
  )
}
