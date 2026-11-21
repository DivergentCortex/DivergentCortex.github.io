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

export function FleetToolbar({ filter, onFilter, motionPaused, onToggleMotion, allSelected, onToggleSelectAll, scopeLabel, onClearScope }: FleetToolbarProps) {
  return <div className="synapse-fleet-toolbar">
    <span className="cortex-overview__subtitle">Select an agent to see details</span>
    <Button variant={allSelected ? 'primary' : 'secondary'} size="small" aria-pressed={allSelected} onClick={onToggleSelectAll}>{allSelected ? 'Clear all' : 'Select all'}</Button>
    {scopeLabel && <Button variant="secondary" size="small" title={scopeLabel} onClick={onClearScope}>All projects</Button>}
    <Button variant="quiet" size="small" aria-pressed={motionPaused} onClick={onToggleMotion}>{motionPaused ? 'Resume motion' : 'Pause motion'}</Button>
    <div role="radiogroup" aria-label="Agent filter" data-segmented="true" className="cortex-radio-group">
      {fleetFilters.map(([id, label]) => <label className="cortex-choice" key={id}>
        <button type="button" role="radio" className="cortex-radio" data-state={filter === id ? 'checked' : 'unchecked'} aria-checked={filter === id} onClick={() => onFilter(id)} />
        <span>{label}</span>
      </label>)}
    </div>
  </div>
}
