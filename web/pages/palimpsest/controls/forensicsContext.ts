import type { CaptureEnvelope, ChartOrModalSpec } from '../data/types'
import type { ServedRow } from './forensicsSpecs'

/** What every Forensics section reads: the served envelopes by request name, which reads are still settling, and the two ways to open evidence. */
export interface ForensicsContext {
  apiData: Record<string, unknown>
  /** True per request name while its first read has not settled. */
  pending: Record<string, boolean>
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function envelopeOf(context: ForensicsContext, route: string): CaptureEnvelope<ServedRow> | undefined {
  return context.apiData[route] as CaptureEnvelope<ServedRow> | undefined
}

/** True while a read has neither arrived nor failed. */
export function settlingOf(context: ForensicsContext, route: string): boolean {
  return Boolean(context.pending[route]) && !envelopeOf(context, route)
}
