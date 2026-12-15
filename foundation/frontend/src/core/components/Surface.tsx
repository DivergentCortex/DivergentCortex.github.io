import { ProviderName } from './ProviderName'
import type { ComponentProps, CSSProperties, ReactNode, Ref } from 'react'
import type { ValueState } from './RecessedWell'
import './Surface.css'

interface CardProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: ReactNode
  /** A numerical readout or supporting fact beside the title. */
  titleMeta?: ReactNode
  /** Elevate a major contained section's title. */
  headingTreatment?: 'elevated'
  /** 3 for a card inside a titled section, so its title sits under the section's. */
  headingLevel?: 2 | 3
  /** A served provider, agent or collector name: the title then prints in that provider's colour beside its animated mark. */
  provider?: string | null
  actions?: ReactNode
  /** Stays under the body when the body scrolls, e.g. a selection summary or a composer. */
  footer?: ReactNode
  /** The body scrolls while the header and footer stay put. The card then fills the height its parent gives it. */
  scroll?: boolean
  /** An identity colour drawn as a line along the top edge, normally var(--cortex-project-*). */
  accent?: string
  /** Sits between the header and the body and does not scroll with the body, e.g. a batch action bar. */
  toolbar?: ReactNode
  /** The scrolling body element, for a list that keeps its newest row in view. */
  bodyRef?: Ref<HTMLDivElement>
  /** The served state of what the card stands for. ready glows green, warning glows amber and pulses, critical takes a hard red edge and glow; the rest draw no state. */
  valueState?: ValueState
}

/** The raised panel, for content that is not a workspace section: columns, lanes and other free-standing cards. */
export function Card({ title, titleMeta, headingTreatment, headingLevel = 2, provider, actions, footer, scroll = false, accent, toolbar, bodyRef, valueState, children, className = '', style, ...props }: CardProps) {
  const accentStyle = accent ? { ...style, '--card-accent': accent } as CSSProperties : style
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  const heading = title && <Heading className="cortex-card__title">{provider ? <ProviderName provider={provider}>{title}</ProviderName> : title}</Heading>
  return (
    <section {...props} data-value-state={valueState} data-scroll={scroll || undefined} data-accent={accent ? '' : undefined} style={accentStyle} className={`cortex-card ${className}`}>
      {(title || actions) && (
        <div className="cortex-card__head" data-treatment={headingTreatment}>
          {heading && titleMeta ? <div className="cortex-card__heading">{heading}{titleMeta}</div> : heading}
          {actions && <div className="cortex-card__actions">{actions}</div>}
        </div>
      )}
      {toolbar && <div className="cortex-card__toolbar">{toolbar}</div>}
      <div ref={bodyRef} className="cortex-card__body">{children}</div>
      {footer && <div className="cortex-card__foot">{footer}</div>}
    </section>
  )
}

/** The recessed surface that holds inputs, segmented controls and action bars. */
export function Well({ className = '', ...props }: ComponentProps<'div'>) {
  return <div {...props} className={`cortex-well ${className}`} />
}
