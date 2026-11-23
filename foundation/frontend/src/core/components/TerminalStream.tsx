import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { Button } from './Button'
import { Terminal } from './CodeSurface'
import { Pill, type SurfaceTone } from './DataSurfaces'
import { useTerminalStream, type TerminalEntry } from './useTerminalStream'

interface TerminalStreamProps {
  label: string
  title: string
  state: string
  tone?: SurfaceTone
  /** Append-only entries with stable keys; remount when the stream identity changes. */
  entries: readonly TerminalEntry[]
  empty?: ReactNode
  style?: CSSProperties
}

export function TerminalStream({ label, title, state, tone, entries, empty, style }: TerminalStreamProps) {
  const reader = useTerminalStream(entries)
  return (
    <Terminal label={label} title={title} state={state} tone={tone} style={style} stream
      bodyProps={{ ref: reader.bodyRef, onScroll: reader.onScroll }}
      actions={<><Button size="small" variant="quiet" onClick={reader.jumpToNew} disabled={reader.boundary === null}>Jump to new</Button>
        <Button size="small" variant="quiet" onClick={reader.copyNew} disabled={!reader.canCopy} pending={reader.copyPending}>Copy new</Button>
        {reader.copyFailed && <Pill tone="warning">Copy failed</Pill>}</>}>
      {entries.length === 0 && empty !== undefined && <div className="cortex-terminal__line" data-tone="verbose"><span className="cortex-terminal__tag" /><span>{empty}</span></div>}
      {entries.map((entry, position) => (
        <Fragment key={entry.key}>
          {reader.boundary === position && <Pill tone="violet">New</Pill>}
          <div className="cortex-terminal__line cortex-terminal__line--log" data-tone={entry.tone}>
            <span className="cortex-terminal__time"><Pill>{entry.log_time}</Pill></span>
            <span className="cortex-terminal__tag"><Pill>{entry.log_severity_label}</Pill></span>
            <Pill>{entry.log_message}</Pill>
          </div>
        </Fragment>
      ))}
    </Terminal>
  )
}
