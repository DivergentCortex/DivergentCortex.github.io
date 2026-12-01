import type { CSSProperties } from 'react'
import { ProviderName, resolveProvider } from './ProviderName'
import { Well } from './Surface'
import { RecessedWell } from './RecessedWell'
import './ChipFilterBar.css'

export interface FilterChip {
  id: string
  label: string
  /** A CSS colour value, normally var(--cortex-project-*). */
  swatch?: string
  /** A served provider name: the chip prints in that provider's colour beside its animated mark, with no swatch. */
  provider?: string | null
  /** At most three are shown. */
  counters?: ReadonlyArray<{ text: string; tone: 'ok' | 'warning' | 'critical' | 'sodium' | 'quiet' }>
  title?: string
}

interface ChipFilterBarProps {
  chips: readonly FilterChip[]
  selected: readonly string[]
  onChange: (next: string[]) => void
  /** Renders a first chip that selects every chip. */
  allLabel?: string
  /** The bar never drops below this many selected chips. */
  minSelected?: number
  'aria-label': string
}

const MAX_COUNTERS = 3

/** Multi-select chips in a well. The row scrolls sideways when the chips overflow; chips never wrap. */
export function ChipFilterBar({ chips, selected, onChange, allLabel, minSelected = 1, 'aria-label': label }: ChipFilterBarProps) {
  const allOn = chips.length > 0 && chips.every((chip) => selected.includes(chip.id))
  const toggle = (id: string) => {
    if (!selected.includes(id)) onChange(chips.filter((chip) => chip.id === id || selected.includes(chip.id)).map((chip) => chip.id))
    else if (selected.length > minSelected) onChange(selected.filter((entry) => entry !== id))
  }
  const toggleAll = () => onChange(chips.slice(0, allOn ? minSelected : chips.length).map((chip) => chip.id))
  return (
    <Well role="group" aria-label={label} className="cortex-chip-bar">
      {allLabel && <button type="button" className="cortex-chip-bar__chip" aria-pressed={allOn} onClick={toggleAll}>{allLabel}</button>}
      {chips.map((chip) => (
        <button key={chip.id} type="button" className="cortex-chip-bar__chip" aria-pressed={selected.includes(chip.id)}
          title={chip.title} onClick={() => toggle(chip.id)}>
          {chip.provider && resolveProvider(chip.provider)
            ? <ProviderName provider={chip.provider}>{chip.label}</ProviderName>
            : <>{chip.swatch && <span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': chip.swatch } as CSSProperties} />}{chip.label}</>}
          {chip.counters?.slice(0, MAX_COUNTERS).map((counter) => (
            <RecessedWell key={counter.text} tone={counter.tone} className="cortex-chip-bar__counter">{counter.text}</RecessedWell>
          ))}
        </button>
      ))}
    </Well>
  )
}
