import type {
  BreakdownRow,
  BreakdownSection,
  ClaudeUsageLatestCapture,
  ClaudeUsageQuotaRow,
  ClaudeUsageWindowBehaviorRow,
  ClaudeUsageWindowItemRow,
  ClaudeUsageWindowRow,
} from '../data/types'
import { formatCount, formatLabel, NOT_REPORTED, PAL, T } from '../format/format'

const SHARE_NOTE = 'The share Anthropic reports for each item. Shares are approximate, overlap, and are not parts of one total.'

function percentText(percent: number | null | undefined): string {
  if (percent == null || Number.isNaN(percent)) return NOT_REPORTED
  return `${percent}%`
}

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

/** The first served window (Last 24h in the capture) is the window the shares and notes are shown for. */
function activeWindow(capture: ClaudeUsageLatestCapture | undefined): ClaudeUsageWindowRow | null {
  return claudeUsageWindowRows(capture)[0] ?? null
}

function detailParts(namespace: string | null, origin: string): string | undefined {
  const parts = [namespace, origin].filter(part => part != null && part !== '')
  return parts.length > 0 ? parts.join(' · ') : undefined
}

function shareRow(row: ClaudeUsageWindowItemRow): BreakdownRow {
  return {
    key: `item:${row.window_index}:${row.dimension}:${row.item_index}`,
    label: row.member_name,
    detail: detailParts(row.member_namespace, row.member_origin),
    value: percentText(row.percent),
    share_percent: row.percent,
  }
}

export function claudeUsageSections(capture: ClaudeUsageLatestCapture | undefined): BreakdownSection[] {
  if (!capture) return []
  const windows = claudeUsageWindowRows(capture)
  const active = activeWindow(capture)
  const windowIndex = active?.window_index ?? 0
  const windowLabel = active?.window_label ?? 'latest window'
  const sections: BreakdownSection[] = []

  const quota = claudeUsageQuotaRows(capture)
  if (quota.length > 0) {
    sections.push({
      title: 'Session and week limits',
      note: 'Percent of each limit Anthropic reported in the latest usage reading.',
      rows: quota.map(row => ({
        key: `quota:${row.bucket_key}`,
        label: formatLabel(row.bucket_key),
        detail: row.resets_at_local != null ? `resets ${row.resets_at_local}` : undefined,
        value: percentText(row.percent_used),
        share_percent: row.percent_used,
      })),
    })
  }

  if (windows.length > 0) {
    sections.push({
      title: 'Request windows',
      note: 'Requests and sessions Anthropic reported for each window.',
      rows: windows.map(row => ({
        key: `window:${row.window_key}`,
        label: row.window_label,
        detail: `${formatCount(row.requests)} requests · ${formatCount(row.sessions)} sessions`,
        value: row.requests_per_session != null ? `${row.requests_per_session} requests per session` : NOT_REPORTED,
      })),
    })
  }

  const items = claudeUsageItemRows(capture).filter(row => row.window_index === windowIndex)
  const dimensions = [
    { dimension: 'mcp_server', title: `MCP servers · ${windowLabel}` },
    { dimension: 'plugin', title: `Plugins · ${windowLabel}` },
    { dimension: 'skill', title: `Skills · ${windowLabel}` },
  ]
  for (const entry of dimensions) {
    const rows = items.filter(row => row.dimension === entry.dimension)
    if (rows.length === 0) continue
    sections.push({ title: entry.title, note: SHARE_NOTE, rows: rows.map(shareRow) })
  }

  const behaviors = claudeUsageBehaviorRows(capture).filter(row => row.window_index === windowIndex)
  if (behaviors.length > 0) {
    sections.push({
      title: `What is contributing · ${windowLabel}`,
      note: 'Anthropic writes these notes from the same reading. Shares are approximate and overlap.',
      rows: behaviors.map(row => ({
        key: `behavior:${row.window_index}:${row.behavior_index}`,
        label: row.description,
        detail: row.behavior_code,
        value: percentText(row.percent),
        share_percent: row.percent,
      })),
    })
  }

  return sections
}

export function claudeUsageTop(capture: ClaudeUsageLatestCapture | undefined): { value: string; note: string } {
  const active = activeWindow(capture)
  const windowIndex = active?.window_index ?? 0
  const top = claudeUsageItemRows(capture).find(row => row.window_index === windowIndex && row.dimension === 'mcp_server') ?? null
  return {
    value: top ? `${top.member_name} · ${percentText(top.percent)}` : NOT_REPORTED,
    note: top ? `top MCP server · ${active?.window_label ?? 'latest window'}` : 'Claude usage breakdown',
  }
}

export function claudeUsageNums(capture: ClaudeUsageLatestCapture | undefined): Array<{ label: string; value: string; color: string; stripe: string }> {
  const active = activeWindow(capture)
  const windowIndex = active?.window_index ?? 0
  return claudeUsageItemRows(capture)
    .filter(row => row.window_index === windowIndex && row.dimension === 'mcp_server')
    .slice(0, 3)
    .map((row, index) => ({
      label: row.member_name,
      value: percentText(row.percent),
      color: T.text,
      stripe: PAL[index % PAL.length],
    }))
}
