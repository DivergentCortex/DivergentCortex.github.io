import type { ReactNode } from 'react'
import './Hero.css'

export interface HeroProps {
  title: string
  description?: string
  /** The page's main actions, set under the description. */
  actions?: ReactNode
  /** Decorative picture or film behind the words. It fills its box and reads its focal point from --cortex-media-anchor.
      Left out, the words stand over the scene the shell draws behind the page (AppShell `scene`). */
  media?: ReactNode
  /** Longer opening paragraphs, shown in place of the description and set to the width of the title. */
  lead?: readonly string[]
}

/** A page's opening scene: the media runs edge to edge under the shell bar, with the title, description and actions on its dark side. */
export function Hero({ title, description, actions, media, lead }: HeroProps) {
  return (
    <header className="cortex-hero" data-shell-scene={media ? undefined : true} data-lead={lead ? true : undefined}>
      <div className="cortex-hero__stage">
        {media && <div className="cortex-hero__media" aria-hidden="true">{media}</div>}
        <div className="cortex-hero__words">
          <h1>{title}</h1>
          {lead ? lead.map(paragraph => <p key={paragraph}>{paragraph}</p>) : description && <p>{description}</p>}
          {actions}
        </div>
      </div>
    </header>
  )
}
