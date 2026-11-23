import './SelectBox.css'

export type SelectBoxState = 'empty' | 'staged' | 'done'

interface SelectBoxProps {
  state: SelectBoxState
  onToggle: () => void
  /** The accessible name and tooltip for each state, e.g. "Not sent. Click to stage for copy." */
  labels: Record<SelectBoxState, string>
}

/** A tri-state box. The parent decides what each click does; the box never changes its own state. */
export function SelectBox({ state, onToggle, labels }: SelectBoxProps) {
  return <button type="button" className="cortex-select-box" data-state={state} aria-pressed={state === 'staged'}
    aria-label={labels[state]} title={labels[state]} onClick={onToggle} />
}

/** The same box as a mark, for a row that is itself the control. */
export function SelectMark({ state }: { state: SelectBoxState }) {
  return <span className="cortex-select-box" data-state={state} aria-hidden="true" />
}
