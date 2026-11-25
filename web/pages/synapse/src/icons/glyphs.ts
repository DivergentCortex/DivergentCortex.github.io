import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'

/**
 * The Agent performance summary cards: the visible name, its help entry and the icon beside the name.
 */
export const performanceCards: readonly { label: string; help: string; utility: string }[] = [
  { label: 'tasks resolved, measured', help: 'perf_card_resolved', utility: 'complete' },
  { label: 'output tokens per resolved task', help: 'perf_card_output', utility: 'tokens' },
  { label: 'output with no task', help: 'perf_card_no_task', utility: 'noCapture' },
  { label: 'coding specialists ranked', help: 'perf_card_agents', utility: 'builder' },
  { label: 'segments still measuring', help: 'perf_card_waiting', utility: 'queue' },
]

/** Agent performance leaderboard columns, in column order: the visible name, its help entry and the icon beside it. */
export const leaderboardColumns: readonly { label: string; help: string; utility?: string; status?: StatusKey }[] = [
  { label: 'agent', help: 'perf_col_agent', utility: 'agent' },
  { label: 'output tokens per resolved task', help: 'perf_col_output', utility: 'tokens' },
  { label: 'resolved', help: 'perf_col_resolved', utility: 'complete' },
  { label: 'first-review pass', help: 'perf_col_first_pass', utility: 'reviewer' },
  { label: 'median time held', help: 'perf_col_held', utility: 'history' },
  { label: 'no-task output', help: 'perf_col_no_task', utility: 'noCapture' },
  { label: 'rework', help: 'perf_col_rework', status: 'rework' },
]
