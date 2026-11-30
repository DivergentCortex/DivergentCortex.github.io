import type { ReactNode } from 'react'
import { RecessedWell } from './RecessedWell'
import './ContentState.css'

/**
 * The three ways a page can say its data is not what the card needs, each with its own lead word:
 * unserved (no captured read exists), wrongScope (a read exists, but not at the card's scope) and
 * wrongMeaning (a read exists, but its field does not mean what the card's title claims).
 */
export type DisclosureKind = 'unserved' | 'wrongScope' | 'wrongMeaning'

/** Wrong meaning reads in sodium: the field exists and returns data, so it is a different fault from a missing read. */
const DISCLOSURE_TONE: Record<DisclosureKind, 'warning' | 'sodium'> = { unserved: 'warning', wrongScope: 'warning', wrongMeaning: 'sodium' }

const DISCLOSURE_LEAD: Record<DisclosureKind, string> = {
  unserved: 'UNSERVED',
  wrongScope: 'WRONG SCOPE',
  wrongMeaning: 'WRONG MEANING',
}

/** A disclosure named in a warning well where the data would be: its kind, the route and the reason. */
export function DisclosureNotice({ kind, children, tooltip }: { kind: DisclosureKind; children: ReactNode; tooltip?: string }) {
  return <RecessedWell tone={DISCLOSURE_TONE[kind]} utilityIcon="noCapture" className={`cortex-unserved cortex-unserved--${kind}`} tooltip={tooltip}>
    <span className="cortex-unserved__lead">{DISCLOSURE_LEAD[kind]}:</span> {children}
  </RecessedWell>
}

/** A read the captures do not supply, named in a warning well where its data would be: the route and the reason. */
export function UnservedNotice({ children, tooltip }: { children: ReactNode; tooltip?: string }) {
  return <RecessedWell tone="warning" utilityIcon="noCapture" className="cortex-unserved cortex-unserved--unserved" tooltip={tooltip}>{children}</RecessedWell>
}
