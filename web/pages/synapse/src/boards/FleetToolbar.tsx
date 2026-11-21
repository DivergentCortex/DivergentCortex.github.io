import type { KeyboardEvent } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { fleetFilters, type FleetFilter } from './fleetFilter'

interface FleetToolbarProps {
  filter: FleetFilter
  onFilter: (filter: FleetFilter) => void
  motionPaused: boolean
  onToggleMotion: () => void
  allSelected: boolean
  onToggleSelectAll: () => void
  scopeLabel: string | null
  onClearScope: () => void
}

const FORWARD_KEYS = ['ArrowRight', 'ArrowDown']
const BACKWARD_KEYS = ['ArrowLeft', 'ArrowUp']

/** Arrow keys move the checked radio, as the ARIA radio group pattern requires; the focused radio is the only tab stop. */
function moveFilter(event: KeyboardEvent<HTMLDivElement>, filter: FleetFilter, onFilter: (filter: FleetFilter) => void) {
  const step = FORWARD_KEYS.includes(event.key) ? 1 : BACKWARD_KEYS.includes(event.key) ? -1 : 0
  if (step === 0) return
  event.preventDefault()
  const index = fleetFilters.findIndex(([id]) => id === filter)
  const next = fleetFilters[(index + step + fleetFilters.length) % fleetFilters.length][0]
  onFilter(next)
  const radios = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]')
  radios[fleetFilters.findIndex(([id]) => id === next)]?.focus()
}

export function FleetToolbar({ filter, onFilter, motionPaused, onToggleMotion, allSelected, onToggleSelectAll, scopeLabel, onClearScope }: FleetToolbarProps) {
  return <div className="synapse-fleet-toolbar">
    <span className="cortex-overview__subtitle">Select an agent to see details</span>
    <Button variant={allSelected ? 'primary' : 'secondary'} size="small" aria-pressed={allSelected} onClick={onToggleSelectAll}>{allSelected ? 'Clear all' : 'Select all'}</Button>
    {scopeLabel && <Button variant="secondary" size="small" title={scopeLabel} onClick={onClearScope}>All projects</Button>}
    <span className="synapse-fleet-toolbar__spacer" />
    <Button variant="quiet" size="small" aria-pressed={motionPaused} onClick={onToggleMotion}>{motionPaused ? 'Resume motion' : 'Pause motion'}</Button>
    <div role="radiogroup" aria-label="Agent filter" data-segmented="true" className="cortex-radio-group" onKeyDown={event => moveFilter(event, filter, onFilter)}>
      {fleetFilters.map(([id, label]) => <label className="cortex-choice" key={id}>
        <button type="button" role="radio" tabIndex={filter === id ? 0 : -1} className="cortex-radio" data-state={filter === id ? 'checked' : 'unchecked'} aria-checked={filter === id} onClick={() => onFilter(id)} />
        <span>{label}</span>
      </label>)}
    </div>
  </div>
}
