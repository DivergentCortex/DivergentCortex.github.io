import type { StreamPoint } from '@/core/charts/streamgraph/Streamgraph'
import type { CalendarPoint } from '@/core/charts/calendar-heatmap/CalendarHeatmap'
import type { FlowNode, FlowLink } from '@/core/charts/sankey/Sankey'

/** Authored display fixtures, not live metrics, derived totals or a fallback for a failed API. */
export const stream: StreamPoint[] = [
  ['2026-10-01', 20, 'Model A'], ['2026-10-02', 12, 'Model A'], ['2026-10-03', 80, 'Model A'],
  ['2026-10-04', 8, 'Model A'], ['2026-10-05', 45, 'Model A'], ['2026-10-06', 10, 'Model A'],
  ['2026-10-07', 32, 'Model A'], ['2026-10-08', 22, 'Model A'], ['2026-10-09', 8, 'Model A'],
  ['2026-10-10', 60, 'Model A'], ['2026-10-11', 24, 'Model A'], ['2026-10-12', 50, 'Model A'],
  ['2026-10-01', 12, 'Model B'], ['2026-10-02', 8, 'Model B'], ['2026-10-03', 35, 'Model B'],
  ['2026-10-04', 4, 'Model B'], ['2026-10-05', 22, 'Model B'], ['2026-10-06', 7, 'Model B'],
  ['2026-10-07', 18, 'Model B'], ['2026-10-08', 12, 'Model B'], ['2026-10-09', 4, 'Model B'],
  ['2026-10-10', 35, 'Model B'], ['2026-10-11', 12, 'Model B'], ['2026-10-12', 30, 'Model B'],
]
export const calendar: CalendarPoint[] = [
  ['2026-10-01', 32], ['2026-10-02', 20], ['2026-10-03', 115], ['2026-10-04', 12],
  ['2026-10-05', 67], ['2026-10-06', 17], ['2026-10-07', 50], ['2026-10-08', 34],
  ['2026-10-09', 12], ['2026-10-10', 95], ['2026-10-11', 36], ['2026-10-12', 80],
  ['2026-10-13', 0], ['2026-10-15', 24], ['2026-10-16', 48], ['2026-10-18', 12],
  ['2026-10-20', 100], ['2026-10-21', 30], ['2026-10-24', 75], ['2026-10-28', 40],
]
export const calendarRange: [string, string] = ['2026-09-01', '2026-11-30']
export const calendarMaximum = 120
export const cost = [
  { local_date: '2026-10-01', total_cost: 65 }, { local_date: '2026-10-02', total_cost: 30 },
  { local_date: '2026-10-03', total_cost: 580 }, { local_date: '2026-10-04', total_cost: 40 },
  { local_date: '2026-10-05', total_cost: 240 }, { local_date: '2026-10-06', total_cost: 48 },
  { local_date: '2026-10-07', total_cost: 180 }, { local_date: '2026-10-08', total_cost: 85 },
  { local_date: '2026-10-09', total_cost: 20 }, { local_date: '2026-10-10', total_cost: 130 },
  { local_date: '2026-10-11', total_cost: 28 }, { local_date: '2026-10-12', total_cost: 350 },
]
export const ranked = [
  { exact_model: 'Model A', total_tokens: 840, total_tokens_display: '840' },
  { exact_model: 'Model B', total_tokens: 280, total_tokens_display: '280' },
  { exact_model: 'Model C', total_tokens: 160, total_tokens_display: '160' },
  { exact_model: 'Model D', total_tokens: 90, total_tokens_display: '90' },
]
export const nodes: FlowNode[] = [
  { name: 'Provider A', value: 900 }, { name: 'Provider B', value: 470 },
  { name: 'Model A', value: 840 }, { name: 'Model B', value: 280 },
  { name: 'Model C', value: 160 }, { name: 'Model D', value: 90 },
]
export const links: FlowLink[] = [
  { source: 'Provider A', target: 'Model A', value: 700 },
  { source: 'Provider A', target: 'Model B', value: 200 },
  { source: 'Provider B', target: 'Model A', value: 140 },
  { source: 'Provider B', target: 'Model B', value: 80 },
  { source: 'Provider B', target: 'Model C', value: 160 },
  { source: 'Provider B', target: 'Model D', value: 90 },
]
export const costColumns = { category: 'local_date', value: 'total_cost' } as const
export const rankedColumns = { category: 'exact_model', value: 'total_tokens', valueText: 'total_tokens_display' } as const
