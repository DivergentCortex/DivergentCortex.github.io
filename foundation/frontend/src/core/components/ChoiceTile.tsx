import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Pill } from './DataSurfaces'
import './ChoiceTile.css'

export function ChoiceTileArtwork({ image }: { image: string }) {
  return <span className="cortex-choice-tile__icon" style={{ background: 'center / cover no-repeat ' + image }} />
}

interface ChoiceTilesProps {
  label: string
  children: ReactNode
  style?: CSSProperties
}

export function ChoiceTiles({ label, children, style }: ChoiceTilesProps) {
  return <div className="cortex-choice-tiles" role="group" aria-label={label} style={style}>{children}</div>
}

interface ChoiceTileProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-pressed'> {
  label: string
  meta?: ReactNode
  selected: boolean
  icon?: string
  swatch?: string
}

export function ChoiceTile({ label, meta, selected, icon, swatch, ...props }: ChoiceTileProps) {
  return (
    <button {...props} type="button" className="cortex-choice-tile" data-plain={icon === undefined && swatch === undefined || undefined} aria-pressed={selected}>
      {icon !== undefined && <img className="cortex-choice-tile__icon" src={icon} alt="" />}
      {swatch !== undefined && <span className="cortex-choice-tile__swatch" style={{ '--tile-swatch': swatch } as CSSProperties} />}
      <span className="cortex-choice-tile__name"><Pill>{label}</Pill></span>
      {meta !== undefined && <span className="cortex-choice-tile__meta"><Pill>{meta}</Pill></span>}
    </button>
  )
}
