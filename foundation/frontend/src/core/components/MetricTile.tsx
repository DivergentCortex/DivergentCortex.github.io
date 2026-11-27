import type { ReactNode } from 'react'
import { Button } from './Button'
import { InfoButton } from './InfoButton'
import { RecessedWell, type ValueState } from './RecessedWell'
import { Pill, type SurfaceTone } from './DataSurfaces'
import './DataSurfaces.css'
import './Row.css'
import './MetricTile.css'

export interface MetricTileProps {
  label: string
  value: ReactNode
  valueState?: ValueState
  valueThreshold?: string
  tone: SurfaceTone
  note: ReactNode
  onInfo: () => void
  onOpen: () => void
  openHelp: string
  exampleReason?: string
  children?: ReactNode
}

export function MetricTile({ label, value, valueState, valueThreshold, tone, note, onInfo, onOpen, openHelp, exampleReason, children }: MetricTileProps) {
  const valueTone = value == null ? 'quiet' : tone
  return (
    <div className={`cortex-metric-tile cortex-panel cortex-tone--${valueTone}`}>
      <div className="cortex-metric-tile__header">
        <Pill>{label}</Pill>
        <span className="cortex-metric-tile__spacer" />
        {exampleReason && <span className="cortex-tag" data-tone="warning" title={exampleReason}>example</span>}
        <InfoButton onClick={onInfo} label="How this number is calculated" />
        <Button variant="quiet" compact onClick={onOpen} title={openHelp}>open</Button>
      </div>
      {valueState || value == null ? <RecessedWell className="cortex-metric-tile__value" valueState={valueState ?? 'info'} valueThreshold={valueThreshold}>{value}</RecessedWell> : <span className="cortex-metric-tile__value">{value}</span>}
      <span className="cortex-badge cortex-tone--quiet cortex-metric-tile__note">{note}</span>
      {children}
    </div>
  )
}
