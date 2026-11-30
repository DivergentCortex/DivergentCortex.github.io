import type { ReactNode } from 'react'
import { RecessedWell } from './RecessedWell'
import './ContentState.css'

/** A read the captures do not supply, named in a warning well where its data would be: the route and the reason. */
export function UnservedNotice({ children, tooltip }: { children: ReactNode; tooltip?: string }) {
  return <RecessedWell tone="warning" utilityIcon="noCapture" className="cortex-unserved" tooltip={tooltip}>{children}</RecessedWell>
}
