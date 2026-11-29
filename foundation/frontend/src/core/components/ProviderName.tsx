import type { CSSProperties, ReactNode } from 'react'
import { ProviderIcon, providerColor, resolveProvider } from './icons/VisageIcons'
import './ProviderName.css'

interface ProviderNameProps {
  /** The served provider, agent or collector name the identity is read from. */
  provider: string | null | undefined
  /** What to print; the served name when left out. */
  children?: ReactNode
  /** Icon size in pixels. */
  size?: number
  /** The icon breathes while true; reduced motion stills it. */
  live?: boolean
}

/** A name drawn in its provider's identity colour beside the provider's animated mark. A name that belongs to no provider prints plain. */
export function ProviderName({ provider, children, size = 14, live = true }: ProviderNameProps) {
  const key = resolveProvider(provider)
  const text = children ?? provider
  if (!key) return <span className="cortex-provider-name" data-provider="none">{text}</span>
  return (
    <span className="cortex-provider-name" data-provider={key} data-live={live || undefined}
      style={{ '--provider-ink': providerColor(key) } as CSSProperties}>
      <ProviderIcon provider={key} size={size} />
      <span className="cortex-provider-name__text">{text}</span>
    </span>
  )
}

/** The identity colour for a served name, for pieces that tint an edge or a swatch rather than print the name. */
export { providerColor, resolveProvider }
