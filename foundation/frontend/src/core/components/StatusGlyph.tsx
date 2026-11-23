import './StatusGlyph.css'

export type StatusKind = 'working' | 'reviewing' | 'stalling' | 'stuck' | 'idle' | 'unknown'

const GLYPHS: Record<StatusKind, string> = {
  working: '●',
  reviewing: '●',
  stalling: '▲',
  stuck: '◆',
  idle: '○',
  unknown: '○',
}

/** A status as glyph, colour and word together, so it never rests on colour alone. `text` is the word, e.g. "stuck 13m". */
export function StatusGlyph({ kind, text }: { kind: StatusKind; text?: string }) {
  return (
    <span className="cortex-status-glyph" data-kind={kind}>
      <span aria-hidden="true">{GLYPHS[kind]}</span>
      {text && <span>{text}</span>}
    </span>
  )
}

/** The status word in its status colour, for a line whose glyph is already shown beside the name. */
export function StatusWord({ kind, text }: { kind: StatusKind; text: string }) {
  return <span className="cortex-status-glyph" data-kind={kind}>{text}</span>
}
