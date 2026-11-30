import type { KeyboardEvent } from 'react'
import { ProviderName } from './ProviderName'
import './FormControls.css'

export interface SegmentedOption<Id extends string | null> {
  id: Id
  label: string
  disabled?: boolean
  /** Why the option is as it is, shown on hover (for example why it is disabled). */
  title?: string
  /** A served provider name: the label prints in that provider's colour beside its animated mark. */
  provider?: string | null
}

interface SegmentedButtonsProps<Id extends string | null> {
  label: string
  options: readonly SegmentedOption<Id>[]
  value: Id
  onChange: (id: Id) => void
}

export function SegmentedButtons<Id extends string | null>({ label, options, value, onChange }: SegmentedButtonsProps<Id>) {
  const tabStop = options.find(option => option.id === value && !option.disabled) ?? options.find(option => !option.disabled)
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    if (!forward && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return
    const choices = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
    const index = choices.findIndex(choice => choice === event.target)
    if (index < 0) return
    event.preventDefault()
    const next = choices[index + (forward ? 1 : -1)] ?? (forward ? choices[0] : choices[choices.length - 1])
    next.focus()
    next.click()
  }
  return <div role="radiogroup" aria-label={label} data-segmented="true" className="cortex-radio-group" onKeyDown={move}>
    {options.map(option => <label key={option.id === null ? 'null:' : 'id:' + option.id} className="cortex-choice" title={option.title}>
      <button type="button" role="radio" aria-label={option.label} aria-checked={option.id === value} disabled={option.disabled}
        tabIndex={tabStop === option ? 0 : -1} className="cortex-radio" data-state={option.id === value ? 'checked' : 'unchecked'}
        onClick={() => onChange(option.id)}><span className="cortex-radio__indicator" /></button>
      <span>{option.provider ? <ProviderName provider={option.provider}>{option.label}</ProviderName> : option.label}</span>
    </label>)}
  </div>
}
