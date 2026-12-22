import { Button } from '@/core/components/Button'
import { Input } from '@/core/components/FormControls'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { fleetFilters, type FleetFilter } from './fleetFilter'

interface FleetToolbarProps {
  filter: FleetFilter
  onFilter: (filter: FleetFilter) => void
  motionPaused: boolean
  onToggleMotion: () => void
  allSelected: boolean
  hasAgents: boolean
  onToggleSelectAll: () => void
  scopeLabel: string | null
  onClearScope: () => void
  modelSearch: string
  onModelSearch: (value: string) => void
}

const filterOptions = fleetFilters.map(([id, label]) => ({ id, label, disabled: id === 'stalled', title: id === 'stalled' ? 'LinchMoot reports stalled seats in the attention group.' : undefined }))

export function FleetToolbar({ filter, onFilter, motionPaused, onToggleMotion, allSelected, hasAgents, onToggleSelectAll, scopeLabel, onClearScope, modelSearch, onModelSearch }: FleetToolbarProps) {
  return <div className="cortex-fleet-toolbar" role="toolbar" aria-label="Fleet controls">
    <Button variant={allSelected ? 'primary' : 'secondary'} size="small" aria-pressed={allSelected} disabled={!hasAgents} onClick={onToggleSelectAll}>{allSelected ? 'Clear all' : 'Select all'}</Button>
    {scopeLabel && <Button variant="secondary" size="small" title={scopeLabel} onClick={onClearScope}>All projects</Button>}
    {filter !== 'offline' && <Input type="search" compact aria-label="Filter agents by running model or effort"
      placeholder="Search running models" value={modelSearch} onChange={event => onModelSearch(event.target.value)} />}
    <span className="cortex-fleet-toolbar__spacer" />
    <Button variant="quiet" size="small" aria-pressed={motionPaused} onClick={onToggleMotion}>{motionPaused ? 'Resume motion' : 'Pause motion'}</Button>
    <SegmentedButtons label="Agent filter" options={filterOptions} value={filter} onChange={onFilter} />
  </div>
}
