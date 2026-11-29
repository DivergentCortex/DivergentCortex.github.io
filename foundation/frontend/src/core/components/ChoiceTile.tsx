import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { RecessedWell, type WellTone } from './RecessedWell'
import './ChoiceTile.css'

export function ChoiceTileArtwork({ image }: { image: string }) {
  return <span className="cortex-choice-tile__icon" style={{ background: 'center / cover no-repeat ' + image }} />
}

interface ChoiceTilesProps {
  label: string
  children: ReactNode
  style?: CSSProperties
  className?: string
}

export function ChoiceTiles({ label, children, style, className }: ChoiceTilesProps) {
  return <div className={['cortex-choice-tiles', className].filter(Boolean).join(' ')} role="group" aria-label={label} style={style}>{children}</div>
}

interface ChoiceTileProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-pressed'> {
  label: string
  meta?: ReactNode
  metaTone?: WellTone
  selected: boolean
  /** An image file, drawn as an img. */
  icon?: string
  /** A CSS background image value, such as url(...), drawn as artwork. */
  artwork?: string
  swatch?: string
  /** Marks the tile as an example; the text is the reason, shown on hover. */
  example?: string
}

/** A large pressable key: artwork or swatch, the name in full, and its meta and example marker in recessed wells. */
export function ChoiceTile({ label, meta, metaTone = 'quiet', selected, icon, artwork, swatch, example, ...props }: ChoiceTileProps) {
  const plain = icon === undefined && artwork === undefined && swatch === undefined
  return (
    <button {...props} type="button" className="cortex-choice-tile" data-plain={plain || undefined} aria-pressed={selected}>
      {icon !== undefined && <img className="cortex-choice-tile__icon" src={icon} alt="" />}
      {artwork !== undefined && <ChoiceTileArtwork image={artwork} />}
      {swatch !== undefined && <span className="cortex-choice-tile__swatch" style={{ '--tile-swatch': swatch } as CSSProperties} />}
      <span className="cortex-choice-tile__body">
        <span className="cortex-choice-tile__name">{label}</span>
        {(meta !== undefined || example !== undefined) && (
          <span className="cortex-choice-tile__wells">
            {meta !== undefined && <RecessedWell tone={metaTone}>{meta}</RecessedWell>}
            {example !== undefined && <RecessedWell tone="warning" statusIcon="attention" title={example}>example</RecessedWell>}
          </span>
        )}
      </span>
    </button>
  )
}
