import type { CSSProperties, ReactNode } from 'react'
import './IdentityLabel.css'

/** A static identity on a contained strip, with optional project or provider color. */
export function IdentityLabel({ children, accent, primary }: { children: ReactNode; accent?: string | null; primary?: boolean }) {
  return <span className="cortex-identity-label" data-primary={primary || undefined}
    style={accent ? { '--identity-accent': accent } as CSSProperties : undefined}>{children}</span>
}
