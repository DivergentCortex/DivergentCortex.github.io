import type { ReactNode } from 'react'
import { CircleHelp } from 'lucide-react'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import './SectionHeader.css'

export interface SectionHeaderProps {
  title: string
  /** Served facts about the section, normally RecessedWells, beside the title. */
  meta?: ReactNode
  onInfo?: () => void
  actions?: ReactNode
}

/** The one section title on every page: display face, panel-title size, help as an icon with a tooltip, as on DataCard. */
export function SectionHeader({ title, meta, onInfo, actions }: SectionHeaderProps) {
  return (
    <div className="cortex-section-header">
      <h2 className="cortex-section-header__title">{title}</h2>
      {meta && <div className="cortex-section-header__meta">{meta}</div>}
      <span className="cortex-section-header__spacer" />
      {actions && <div className="cortex-section-header__actions">{actions}</div>}
      {onInfo && (
        <Tooltip text={`About ${title}`}>
          <Button compact iconOnly variant="quiet" aria-label={`About ${title}`} onClick={onInfo}>
            <CircleHelp aria-hidden="true" />
          </Button>
        </Tooltip>
      )}
    </div>
  )
}
