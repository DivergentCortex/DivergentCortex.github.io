import type { TerminalExample } from './tourTypes'

/** A small kitty-style window showing the kind of output the Terminal Movement and Tool Activity readings notice. */
export function TourTerminal({ example, side }: { example: TerminalExample; side: 'right' | 'left' | 'stack' }) {
  return (
    <aside className="linchmoot-tour-terminal" data-side={side} aria-label={`${example.note}: ${example.window_title}`}>
      <header className="linchmoot-tour-terminal__bar">
        <span className="linchmoot-tour-terminal__dots" aria-hidden="true"><i /><i /><i /></span>
        <strong>{example.window_title} · {example.tab}</strong>
        <span className="cortex-field-label">{example.note}</span>
      </header>
      <pre className="linchmoot-tour-terminal__screen">
        {example.lines.map((line, index) => <span key={index} data-kind={line.kind}>{line.text}{'\n'}</span>)}
      </pre>
      <p className="linchmoot-tour-terminal__caption">{example.caption}</p>
    </aside>
  )
}
