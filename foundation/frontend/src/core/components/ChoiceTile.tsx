import { Children, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '../layout/BalancedCardGrid'
import { RecessedWell, type WellTone } from './RecessedWell'
import { Tooltip } from './Tooltip'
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

/** A scrolling set of choice tiles. The scroller takes the overflow, so the grid keeps its natural height and every row is as tall as its tallest tile. */
export function ChoiceTiles({ label, children, style, className }: ChoiceTilesProps) {
  return (
    <div className={['cortex-choice-tiles-scroll', className].filter(Boolean).join(' ')} style={style}>
      <div className="cortex-choice-tiles" role="group" aria-label={label}>{children}</div>
    </div>
  )
}

/** A scrolling set of ChoiceTileGroups, one labelled group after another. */
export function ChoiceTileSections({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={['cortex-choice-tiles-scroll', 'cortex-choice-sections', className].filter(Boolean).join(' ')} role="group" aria-label={label}>{children}</div>
}

/** One labelled group of choice tiles, laid out by Foundation's balanced grid so no row is left with a lone tile. */
export function ChoiceTileGroup({ label, count, children }: { label: string; count?: ReactNode; children: ReactNode }) {
  return (
    <section className="cortex-choice-group" aria-label={label}>
      <h3 className="cortex-section-label cortex-choice-group__label">
        <span>{label}</span>
        {count !== undefined && <span className="cortex-choice-group__count">{count}</span>}
      </h3>
      <BalancedCardGrid>
        {Children.map(children, child => <BalancedCardGridItem size="compact">{child}</BalancedCardGridItem>)}
      </BalancedCardGrid>
    </section>
  )
}

interface ChoiceTileProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-pressed'> {
  label: string
  /** A short value in a recessed well, such as a count that carries a tone. */
  meta?: ReactNode
  metaTone?: WellTone
  /** A plain secondary line under the name, such as a vendor or a role. */
  detail?: ReactNode
  /** What the item is for, in a recessed well held to two lines. Pass the same text as tooltip so the full text is one hover away. */
  description?: string
  /** The full text shown on hover and focus. */
  tooltip?: string
  selected: boolean
  /** An image file, drawn as an img. */
  icon?: string
  /** A CSS background image value, such as url(...), drawn as artwork. */
  artwork?: string
  /** Any other mark, such as a provider icon. */
  mark?: ReactNode
  /** An identity colour for the name, such as a provider's seat colour. Identity only, never state. */
  accent?: string
}

/** A large pressable key: a mark, the name in full, a plain detail line, its purpose in a recessed well, and the full text on hover. */
export function ChoiceTile({ label, meta, metaTone = 'quiet', detail, description, tooltip, selected, icon, artwork, mark, accent, style, ...props }: ChoiceTileProps) {
  const plain = icon === undefined && artwork === undefined && mark === undefined
  const ink = accent === undefined ? style : { ...style, '--choice-tile-ink': accent } as CSSProperties
  const tile = (
    <button {...props} type="button" className="cortex-choice-tile" data-plain={plain || undefined} aria-pressed={selected} style={ink}>
      {icon !== undefined && <img className="cortex-choice-tile__icon" src={icon} alt="" />}
      {artwork !== undefined && <ChoiceTileArtwork image={artwork} />}
      {mark !== undefined && <span className="cortex-choice-tile__mark">{mark}</span>}
      <span className="cortex-choice-tile__body">
        <span className="cortex-choice-tile__name">{label}</span>
        {detail !== undefined && detail !== '' && <span className="cortex-choice-tile__meta">{detail}</span>}
        {meta !== undefined && (
          <span className="cortex-choice-tile__wells">
            <RecessedWell tone={metaTone}>{meta}</RecessedWell>
          </span>
        )}
        {description !== undefined && description !== '' && <RecessedWell className="cortex-choice-tile__description"><span className="cortex-choice-tile__description-text">{description}</span></RecessedWell>}
      </span>
    </button>
  )
  return tooltip ? <Tooltip text={tooltip}>{tile}</Tooltip> : tile
}
