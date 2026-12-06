import type {
  BreakdownSection,
  ClaudeUsageLatestCapture,
  ClaudeUsageQuotaRow,
  ClaudeUsageWindowBehaviorRow,
  ClaudeUsageWindowItemRow,
  ClaudeUsageWindowRow,
} from '../data/types'
import { formatLabel, formatSharePercent, NOT_REPORTED, PAL, T } from '../format/format'

const SHARE_NOTE = 'The share Anthropic reports for each item. Shares are approximate, overlap, and are not parts of one total.'

/** The served sub-lists arrive in a completeness envelope; accept a bare array for older captures. */
function subList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  const rows = (value as { rows?: unknown } | undefined)?.rows
  return Array.isArray(rows) ? (rows as T[]) : []
}

export function claudeUsageQuotaRows(capture: ClaudeUsageLatestCapture | undefined): ClaudeUsageQuotaRow[] {
  return subList<ClaudeUsageQuotaRow>(capture?.quota)
}

export function claudeUsageWindowRows(capture: ClaudeUsageLatestCapture | undefined): ClaudeUsageWindowRow[] {
  return subList<ClaudeUsageWindowRow>(capture?.windows)
}

export function claudeUsageItemRows(capture: ClaudeUsageLatestCapture | undefined): ClaudeUsageWindowItemRow[] {
  return subList<ClaudeUsageWindowItemRow>(capture?.window_items)
}

export function claudeUsageBehaviorRows(capture: ClaudeUsageLatestCapture | undefined): ClaudeUsageWindowBehaviorRow[] {
  return subList<ClaudeUsageWindowBehaviorRow>(capture?.window_behaviors)
}

/** The served dimension as a section name; the served value stays on the row. */
function dimensionName(dimension: string): string {
  if (dimension === 'mcp_server') return 'MCP servers'
  if (dimension === 'plugin') return 'Plugins'
  if (dimension === 'skill') return 'Skills'
  return formatLabel(dimension)
}

/** The served dimension as a note name, singular. */
function dimensionNoteName(dimension: string): string {
  if (dimension === 'mcp_server') return 'MCP server'
  if (dimension === 'plugin') return 'plugin'
  if (dimension === 'skill') return 'skill'
  return formatLabel(dimension)
}

function windowLabelFor(windows: ClaudeUsageWindowRow[], windowIndex: number): string {
  const window = windows.find(row => row.window_index === windowIndex)
  return window?.window_label ?? 'served window'
}

/** Consecutive served rows that share a key stay in one section; no row is selected out. */
function contiguousGroups<T>(rows: T[], key: (row: T) => string): T[][] {
  const groups: T[][] = []
  let currentKey: string | null = null
  for (const row of rows) {
    const rowKey = key(row)
    if (rowKey !== currentKey) {
      groups.push([])
      currentKey = rowKey
    }
    groups[groups.length - 1].push(row)
  }
  return groups
}

export function claudeUsageSections(capture: ClaudeUsageLatestCapture | undefined): BreakdownSection[] {
  if (!capture) return []
  const sections: BreakdownSection[] = []
  const quota = claudeUsageQuotaRows(capture)
  if (quota.length > 0) {
    sections.push({
      title: 'Session and week limits',
      note: 'Percent of each limit Anthropic reported in the latest usage reading.',
      rows: quota,
    })
  }
  const windows = claudeUsageWindowRows(capture)
  if (windows.length > 0) {
    sections.push({
      title: 'Request windows',
      note: 'Requests and sessions Anthropic reported for each window.',
      rows: windows,
    })
  }
  const itemGroups = contiguousGroups(claudeUsageItemRows(capture), row => `${row.window_index}:${row.dimension}`)
  for (const rows of itemGroups) {
    const first = rows[0]
    sections.push({
      title: `${dimensionName(first.dimension)} · ${windowLabelFor(windows, first.window_index)}`,
      note: SHARE_NOTE,
      rows,
    })
  }
  const behaviorGroups = contiguousGroups(claudeUsageBehaviorRows(capture), row => String(row.window_index))
  for (const rows of behaviorGroups) {
    const first = rows[0]
    sections.push({
      title: `What is contributing · ${windowLabelFor(windows, first.window_index)}`,
      note: 'Anthropic writes these notes from the same reading. Shares are approximate and overlap.',
      rows,
    })
  }
  return sections
}

export function claudeUsageTop(capture: ClaudeUsageLatestCapture | undefined): { value: string; note: string } {
  const top = claudeUsageItemRows(capture)[0] ?? null
  if (!top) return { value: NOT_REPORTED, note: 'Claude usage breakdown' }
  const label = windowLabelFor(claudeUsageWindowRows(capture), top.window_index)
  return {
    value: `${top.member_name} · ${formatSharePercent(top.percent)}`,
    note: `top ${dimensionNoteName(top.dimension)} · ${label}`,
  }
}

export function claudeUsageNums(capture: ClaudeUsageLatestCapture | undefined): Array<{ label: string; value: string; color: string; stripe: string }> {
  const rows = claudeUsageItemRows(capture)
  const shown = rows.slice(0, 3).map((row, index) => ({
    label: row.member_name,
    value: formatSharePercent(row.percent),
    color: T.text,
    stripe: PAL[index % PAL.length],
  }))
  // The card lists the first three served rows. The total is the slice's served available; nothing is counted here.
  const available = capture?.window_items?.available ?? null
  return available != null && available > shown.length
    ? [...shown, { label: `top ${shown.length} of ${available}`, value: 'open for all', color: T.steel, stripe: 'transparent' }]
    : shown
}
