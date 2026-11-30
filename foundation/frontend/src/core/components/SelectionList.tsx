import type { CSSProperties, ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import { RecessedWell, type WellTone } from './RecessedWell'
import { Tooltip } from './Tooltip'
import './SelectionList.css'

export interface SelectionListItem {
  id: string
  name: string
  /** The item's mark, such as a provider icon. */
  mark?: ReactNode
  /** An identity colour for the name, such as a provider's seat colour. Identity only, never state. */
  accent?: string
  /** A plain secondary line under the name, such as a role. */
  detail?: ReactNode
  /** A short served note in a recessed well, such as whether the item can take the action. */
  note?: ReactNode
  noteTone?: WellTone
}

/** The items an action will go to, shown as raised rows: mark, name in its identity colour, a detail line and a note well, with a remove key when the set can change. */
export function SelectionList({ label, items, onRemove }: { label: string; items: readonly SelectionListItem[]; onRemove?: (id: string) => void }) {
  return (
    <ul className="cortex-selection-list" aria-label={label}>
      {items.map(item => (
        <li key={item.id} className="cortex-selection-list__row" style={item.accent ? { '--selection-ink': item.accent } as CSSProperties : undefined}>
          {item.mark !== undefined && <span className="cortex-selection-list__mark">{item.mark}</span>}
          <span className="cortex-selection-list__body">
            <span className="cortex-selection-list__name">{item.name}</span>
            {item.detail !== undefined && item.detail !== '' && <span className="cortex-selection-list__detail">{item.detail}</span>}
          </span>
          {item.note !== undefined && item.note !== '' && <RecessedWell tone={item.noteTone ?? 'quiet'} className="cortex-selection-list__note">{item.note}</RecessedWell>}
          {onRemove && <Tooltip text={`Remove ${item.name}`}><Button compact iconOnly variant="quiet" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}><X aria-hidden="true" /></Button></Tooltip>}
        </li>
      ))}
    </ul>
  )
}
