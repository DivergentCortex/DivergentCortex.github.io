import type { WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'

export const NOT_REPORTED_TEXT = 'not reported'

const ACTIVITY_TONES: Readonly<Record<string, WellTone>> = {
  working: 'ok',
  active: 'ok',
  reviewing: 'frost',
  starting: 'frost',
  queued: 'violet',
  paused: 'violet',
  idle: 'quiet',
  offline: 'quiet',
  completed: 'ok',
  resolved: 'ok',
  attention: 'warning',
  unknown: 'warning',
  rework: 'sodium',
  stalled: 'critical',
  stalling: 'warning',
  stuck: 'critical',
  blocked: 'critical',
}

const ACTIVITY_ICONS: Readonly<Record<string, StatusKey>> = {
  working: 'working',
  active: 'working',
  reviewing: 'reviewing',
  review: 'reviewing',
  starting: 'starting',
  queued: 'queued',
  open: 'queued',
  claimed: 'queued',
  in_progress: 'working',
  paused: 'paused',
  deferred: 'paused',
  idle: 'idle',
  offline: 'offline',
  completed: 'completed',
  resolved: 'completed',
  attention: 'attention',
  rework: 'rework',
  stalled: 'stalled',
  stalling: 'attention',
  stuck: 'stalled',
  blocked: 'blocked',
}

const STATUS_TONES: Readonly<Record<string, WellTone>> = {
  online: 'ok',
  offline: 'quiet',
  active: 'ok',
  live: 'ok',
  connected: 'ok',
  ready: 'ok',
  healthy: 'ok',
  working: 'ok',
  resolved: 'ok',
  completed: 'ok',
  open: 'violet',
  claimed: 'violet',
  in_progress: 'frost',
  review: 'frost',
  reviewing: 'frost',
  documentation: 'frost',
  sync: 'frost',
  paused: 'warning',
  deferred: 'warning',
  warning: 'warning',
  stale: 'warning',
  attention: 'warning',
  rework: 'sodium',
  critical: 'critical',
  blocked: 'critical',
  stalled: 'critical',
  stuck: 'critical',
  stalling: 'warning',
  dead: 'critical',
  failed: 'critical',
  retired: 'quiet',
  superseded: 'quiet',
  archived: 'quiet',
  unknown: 'warning',
}

const SURFACE_TONES: Readonly<Record<string, WellTone>> = {
  Kitty: 'violet',
  Process: 'frost',
}

const ROLE_UTILITY_ICONS: Readonly<Record<string, string>> = {
  advisor: 'advisor',
  platform: 'maestro',
  engineering: 'builder',
  builder: 'builder',
  reviewer: 'reviewer',
  documentation: 'docs',
  transformation: 'skill',
  aggregation: 'queue',
  exhibition: 'exhibition',
  behavior: 'behavior',
}

const BAND_TONES: Readonly<Record<string, WellTone>> = {
  ok: 'ok',
  warning: 'warning',
  critical: 'critical',
  frost: 'frost',
  sodium: 'sodium',
  violet: 'violet',
  quiet: 'quiet',
}

/** Map a server-supplied activity string to its Foundation well tone. */
export function activityTone(activity: string | null | undefined): WellTone {
  return (activity && ACTIVITY_TONES[activity]) || 'quiet'
}

/** Map a server-supplied activity or task status string to a Foundation StatusIcon key, or undefined when unreported. */
export function statusIconKey(state: string | null | undefined): StatusKey | undefined {
  return state ? ACTIVITY_ICONS[state] : undefined
}

/** Map a server-supplied operational status, lifecycle, presence or task status string to a Foundation well tone. */
export function stateTone(state: string | null | undefined): WellTone {
  return (state && STATUS_TONES[state]) || 'quiet'
}

/** Map a server-supplied surface name to a Foundation well tone. */
export function surfaceTone(surface: string | null | undefined): WellTone {
  return (surface && SURFACE_TONES[surface]) || 'quiet'
}

/** Map a server-supplied agent role to a Foundation UtilityIcon name. */
export function roleUtilityIcon(role: string | null | undefined): string {
  return (role && ROLE_UTILITY_ICONS[role]) || 'agent'
}

/** Map a server-supplied band string to a Foundation well tone. */
export function bandTone(band: string | null | undefined): WellTone {
  return (band && BAND_TONES[band]) || 'quiet'
}

/** Map a server-supplied model_provider string to its ProviderIcon key. */
export function providerIconKey(model_provider: string | null | undefined): string | null {
  if (!model_provider) return null
  const prefix = model_provider.split('/')[0].toLowerCase()
  if (prefix === 'anthropic') return 'claude'
  if (prefix === 'openai') return 'codex'
  if (prefix === 'google') return 'gemini'
  if (prefix === 'xai') return 'grok'
  return prefix
}
