import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { SegmentedButtons } from '../../../../../foundation/frontend/src/core/components/SegmentedButtons'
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

const filterOptions = fleetFilters.map(([id, label]) => ({ id, label }))

export function FleetToolbar({ filter, onFilter, motionPaused, onToggleMotion, allSelected, onToggleSelectAll, scopeLabel, onClearScope }: FleetToolbarProps) {
  return <div className="synapse-fleet-toolbar">
    <span className="cortex-overview__subtitle">Select an agent to see details</span>
    <Button variant={allSelected ? 'primary' : 'secondary'} size="small" aria-pressed={allSelected} onClick={onToggleSelectAll}>{allSelected ? 'Clear all' : 'Select all'}</Button>
    {scopeLabel && <Button variant="secondary" size="small" title={scopeLabel} onClick={onClearScope}>All projects</Button>}
    <span className="synapse-fleet-toolbar__spacer" />
    <Button variant="quiet" size="small" aria-pressed={motionPaused} onClick={onToggleMotion}>{motionPaused ? 'Resume motion' : 'Pause motion'}</Button>
    <SegmentedButtons label="Agent filter" options={filterOptions} value={filter} onChange={onFilter} />
  </div>
}
