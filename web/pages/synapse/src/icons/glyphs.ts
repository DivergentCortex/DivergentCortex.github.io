import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'

/**
 * The Agent performance summary cards: the visible name, its help entry, the icon beside the name, the scoreboard-summary
 * column it shows and the served band that colors it.
 */
export const performanceCards: readonly { label: string; help: string; utility: string; field: string; band?: string; percent?: boolean }[] = [
  { label: 'tasks resolved, measured', help: 'perf_card_resolved', utility: 'complete', field: 'tasks_resolved' },
  { label: 'output tokens per resolved task', help: 'perf_card_output', utility: 'tokens', field: 'output_tokens_per_resolved_task' },
  { label: 'output with no task', help: 'perf_card_no_task', utility: 'noCapture', field: 'no_task_output_pct', band: 'no_task_band', percent: true },
  { label: 'coding specialists ranked', help: 'perf_card_agents', utility: 'builder', field: 'agents_on_board' },
  { label: 'segments still measuring', help: 'perf_card_waiting', utility: 'queue', field: 'segments_waiting' },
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
