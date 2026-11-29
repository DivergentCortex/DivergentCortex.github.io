import type { CSSProperties, ReactNode } from 'react'
import './PickList.css'

/** A scrolling list of rows, one of which is the current choice. */
export function PickList({ label, children }: { label: string; children: ReactNode }) {
  return <div role="list" aria-label={label} className="cortex-pick-list">{children}</div>
}

interface PickRowProps {
  title: ReactNode
  meta?: ReactNode
  current?: boolean
  onPick: () => void
}

/** One row of a PickList: a two-line title and a line of wells under it. */
export function PickRow({ title, meta, current = false, onPick }: PickRowProps) {
  return (
    <div role="listitem">
      <button type="button" className="cortex-pick-row" aria-current={current ? 'true' : undefined} onClick={onPick}>
        <span className="cortex-pick-row__title">{title}</span>
        {meta && <span className="cortex-pick-row__meta">{meta}</span>}
      </button>
    </div>
  )
}

/** A name drawn in its identity colour, such as a provider or an agent. */
export function IdentityText({ color, children }: { color: string; children: ReactNode }) {
  return <span className="cortex-identity-text" style={{ '--identity-color': color } as CSSProperties}>{children}</span>
}

/** Pushes the PickRow meta pieces after it to the row's end. */
export function PickRowSpacer() {
  return <span className="cortex-pick-row__spacer" aria-hidden="true" />
}

/** A meta piece that is cut with an ellipsis when the row is narrow. */
export function PickRowClip({ children }: { children: ReactNode }) {
  return <span className="cortex-pick-row__clip">{children}</span>
}
