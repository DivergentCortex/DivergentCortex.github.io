import type { ReactNode } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import '../styles/unserved.css'

/** A read the captures do not supply, named in a warning well where its data would be. */
export function UnservedState({ children }: { children: ReactNode }) {
  return <RecessedWell tone="warning" utilityIcon="noCapture" className="synapse-unserved">{children}</RecessedWell>
}
