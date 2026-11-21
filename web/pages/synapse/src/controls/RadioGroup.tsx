import { useRef, type KeyboardEvent } from 'react'

export interface RadioOption<Id extends string | null> { id: Id; label: string }

interface RadioGroupProps<Id extends string | null> {
  label: string
  options: readonly RadioOption<Id>[]
  value: Id
  onChange: (id: Id) => void
}

const STEP_BY_KEY: Readonly<Record<string, 1 | -1>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * A segmented radio group on Foundation's radio classes. The checked radio is the only tab stop and the arrow
 * keys move the selection and focus to the neighbouring radio, wrapping at the ends, as the ARIA radio group
 * pattern requires.
 */
export function RadioGroup<Id extends string | null>({ label, options, value, onChange }: RadioGroupProps<Id>) {
  const group = useRef<HTMLDivElement>(null)

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP_BY_KEY[event.key]
    if (step === undefined) return
    event.preventDefault()
    const index = options.findIndex(option => option.id === value)
    const target = (index + step + options.length) % options.length
    onChange(options[target].id)
    group.current?.querySelectorAll<HTMLButtonElement>('[role=radio]')[target]?.focus()
  }

  return <div ref={group} role="radiogroup" aria-label={label} data-segmented="true" className="cortex-radio-group" onKeyDown={onKeyDown}>
    {options.map(option => <RadioChoice key={String(option.id)} option={option} checked={option.id === value} onSelect={() => onChange(option.id)} />)}
  </div>
}

function RadioChoice<Id extends string | null>({ option, checked, onSelect }: { option: RadioOption<Id>; checked: boolean; onSelect: () => void }) {
  return <label className="cortex-choice">
    <button type="button" role="radio" tabIndex={checked ? 0 : -1} className="cortex-radio" data-state={checked ? 'checked' : 'unchecked'} aria-checked={checked} onClick={onSelect}><span className="cortex-radio__indicator" /></button>
    <span>{option.label}</span>
  </label>
}
