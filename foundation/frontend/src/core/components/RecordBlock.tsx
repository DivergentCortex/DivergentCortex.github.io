import type { ReactNode } from 'react'
import './RecordBlock.css'

interface RecordBlockProps {
  /** The block's kind, set as a small caps label. */
  label: string
  /** frost marks the block as the reading's own record; plain is any other block. */
  tone?: 'plain' | 'frost'
  /** Wells after the label. */
  meta?: ReactNode
  /** Wells and buttons at the end of the header. */
  end?: ReactNode
  /** mono for a record printed field by field; prose for written text. */
  body: 'mono' | 'prose'
  children: ReactNode
}

/** One block of a record in a reader: a labelled header line and the block's text in a well. */
export function RecordBlock({ label, tone = 'plain', meta, end, body, children }: RecordBlockProps) {
  return (
    <article className="cortex-record-block" data-tone={tone}>
      <div className="cortex-record-block__head">
        <span className="cortex-record-block__label">{label}</span>
        {meta}
        {end && <span className="cortex-record-block__end">{end}</span>}
      </div>
      <div className="cortex-record-block__body" data-body={body}>{children}</div>
    </article>
  )
}
