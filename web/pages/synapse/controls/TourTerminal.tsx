import type { TerminalExample } from './tourTypes'

/** A small kitty-style window showing the kind of output the Terminal Movement and Tool Activity readings notice. */
export function TourTerminal({ example, side }: { example: TerminalExample; side: 'right' | 'left' | 'stack' }) {
  return (
    <aside className="synapse-tour-terminal" data-side={side} aria-label={`${example.note}: ${example.window_title}`}>
      <header className="synapse-tour-terminal__bar">
        <span className="synapse-tour-terminal__dots" aria-hidden="true"><i /><i /><i /></span>
        <strong>{example.window_title} · {example.tab}</strong>
        <span className="cortex-field-label">{example.note}</span>
      </header>
      <pre className="synapse-tour-terminal__screen">
        {example.lines.map((line, index) => <span key={index} data-kind={line.kind}>{line.text}{'\n'}</span>)}
      </pre>
      <p className="synapse-tour-terminal__caption">{example.caption}</p>
    </aside>
  )
}
