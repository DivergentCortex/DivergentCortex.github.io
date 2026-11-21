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

const filters: readonly { id: ThreadFilter; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'mine', label: 'from you' },
  { id: 'response', label: 'response requested' },
  { id: 'decisions', label: 'proposals & decisions' },
]

export function ThreadControls({ title, filter, order, onFilter, onOrder }: ThreadControlsProps) {
  return (
    <div className="synapse-threads__heading">
      <h2>{title}</h2>
      <div role="radiogroup" aria-label="Thread filter" data-segmented="true" className="cortex-radio-group">
        {filters.map(item => <label className="cortex-choice" key={item.id}>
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
