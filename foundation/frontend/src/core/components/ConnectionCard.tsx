import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import type { ValueState } from './RecessedWell'
import './ConnectionCard.css'

export interface ConnectionEndProps {
  label: string
  /** The served text of this end, shown as written. */
  text: string
  /** The end's own marks, set beside its label. */
  marks?: ReactNode
  /** Served names attached to this end, one key each. */
  keys?: readonly { id: string; label: string; detail: string }[]
  /** Stands where keys would be when none were served. */
  keysNote?: string
  /** warning and critical draw the end's stripe; the rest draw none. */
  valueState?: ValueState
}

interface ConnectionCardProps {
  from: ConnectionEndProps
  to: ConnectionEndProps
  /** The served name of the connection. */
  relation: string
  /** A solid line for a stated connection, a dashed one for an inferred connection. */
  line?: 'solid' | 'dashed'
  /** The mark for the connection itself. */
  linkMark?: ReactNode
  /** Readouts and controls under the connection. */
  footer?: ReactNode
}

function End({ side, label, text, marks, keys, keysNote, valueState }: ConnectionEndProps & { side: 'from' | 'to' }) {
  return (
    <div className="cortex-connection__end" data-side={side} data-value-state={valueState}>
      <div className="cortex-connection__head">
        <span className="cortex-connection__label">{label}</span>
        {marks}
      </div>
      <p className="cortex-connection__text">{text}</p>
      {keys && keys.length > 0
        ? <ul className="cortex-connection__keys">
            {keys.map(key => <li className="cortex-connection__key" key={key.id} title={key.detail}>{key.label}</li>)}
          </ul>
        : keysNote && <span className="cortex-connection__note">{keysNote}</span>}
    </div>
  )
}

/** Two served statements and the connection between them, read left to right. */
export function ConnectionCard({ from, to, relation, line = 'solid', linkMark, footer }: ConnectionCardProps) {
  return (
    <article className="cortex-connection">
      <div className="cortex-connection__body">
        <End side="from" {...from} />
        <div className="cortex-connection__link" data-line={line}>
          {linkMark}
          <span className="cortex-connection__relation">{relation}</span>
          <ArrowRight className="cortex-connection__arrow" aria-hidden="true" />
        </div>
        <End side="to" {...to} />
      </div>
      {footer && <div className="cortex-connection__foot">{footer}</div>}
    </article>
  )
}
