import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { RecessedWell, type WellTone } from './RecessedWell'
import './ChoiceTile.css'

export function ChoiceTileArtwork({ image }: { image: string }) {
  return <span className="cortex-choice-tile__icon" style={{ background: 'center / cover no-repeat ' + image }} />
}

/** The mark for an item with no artwork: the first letter of its name in a recessed well. Pass it as a tile's mark. */
export function ChoiceTileMonogram({ label }: { label: string }) {
  return <span className="cortex-choice-tile__monogram" aria-hidden="true">{label.trim().charAt(0)}</span>
}

interface ChoiceTilesProps {
  label: string
  children: ReactNode
  style?: CSSProperties
  className?: string
}

/** A scrolling set of choice tiles. The scroller takes the overflow, so the grid keeps its natural height and every row is as tall as its tallest tile. */
export function ChoiceTiles({ label, children, style, className }: ChoiceTilesProps) {
  return (
    <div className={['cortex-choice-tiles-scroll', className].filter(Boolean).join(' ')} style={style}>
      <div className="cortex-choice-tiles" role="group" aria-label={label}>{children}</div>
    </div>
  )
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
  /** Any other mark, such as a provider icon or a ChoiceTileMonogram. */
  mark?: ReactNode
  /** An identity colour for the name, such as a provider's seat colour. Identity only, never state. */
  accent?: string
}

/** A large pressable key: a mark, the name in full, and its meta in a recessed well. */
export function ChoiceTile({ label, meta, metaTone = 'quiet', selected, icon, artwork, mark, accent, style, ...props }: ChoiceTileProps) {
  const plain = icon === undefined && artwork === undefined && mark === undefined
  const ink = accent === undefined ? style : { ...style, '--choice-tile-ink': accent } as CSSProperties
  return (
    <button {...props} type="button" className="cortex-choice-tile" data-plain={plain || undefined} aria-pressed={selected} style={ink}>
      {icon !== undefined && <img className="cortex-choice-tile__icon" src={icon} alt="" />}
      {artwork !== undefined && <ChoiceTileArtwork image={artwork} />}
      {mark !== undefined && <span className="cortex-choice-tile__mark">{mark}</span>}
      <span className="cortex-choice-tile__body">
        <span className="cortex-choice-tile__name">{label}</span>
        {meta !== undefined && (
          <span className="cortex-choice-tile__wells">
            <RecessedWell tone={metaTone}>{meta}</RecessedWell>
          </span>
        )}
      </span>
    </button>
  )
}
