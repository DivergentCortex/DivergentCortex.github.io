import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import type { IconTipTone } from './IconTip'

/** The icon that stands in for each Agent performance summary card caption, keyed by the served card label. */
export const performanceCardIcons: Readonly<Record<string, { utility: string; tone: IconTipTone }>> = {
  'tasks resolved, measured': { utility: 'complete', tone: 'violet' },
  'output tokens per resolved task': { utility: 'tokens', tone: 'frost' },
  'output with no task': { utility: 'noCapture', tone: 'quiet' },
  'coding specialists ranked': { utility: 'builder', tone: 'violet' },
  'segments still measuring': { utility: 'queue', tone: 'violet' },
}

/** Agent performance leaderboard column icons, in column order. The tip is the column wording. */
export const leaderboardColumns: readonly { tip: string; utility?: string; status?: StatusKey }[] = [
  { tip: 'agent', utility: 'agent' },
  { tip: 'output tokens per resolved task', utility: 'tokens' },
  { tip: 'resolved', utility: 'complete' },
  { tip: 'first-review pass', utility: 'reviewer' },
  { tip: 'median time held', utility: 'history' },
  { tip: 'no-task output', utility: 'noCapture' },
  { tip: 'rework', status: 'rework' },
]

/** A served card state mapped to the Foundation status icon and tone that show it. */
export const cardStateIcons: Readonly<Record<string, { status: StatusKey; tone: IconTipTone }>> = {
  ok: { status: 'completed', tone: 'ok' },
  idle: { status: 'idle', tone: 'quiet' },
  warning: { status: 'attention', tone: 'warning' },
  critical: { status: 'blocked', tone: 'critical' },
}
