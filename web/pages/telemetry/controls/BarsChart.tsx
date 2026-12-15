import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '@/core/charts/shared/ChartCanvas'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { ContentState } from '@/core/components/ContentState'
import { servedValueState } from '@/core/components/StateValue'
import { chartTokens, stateColor } from '../charts/chartTokens'
import { NOT_REPORTED } from '../data/served'
import type { Envelope, Row } from '../data/types'

interface BarRow {
  category: string
  value: number | null
}

const columns = { category: 'category', value: 'value' } as const

/**
 * A slice's served rows as ranked bars: one mark and name per row, read on hover rather than
 * printed. Built on the static ChartCanvas primitive: Visage's RankedBarDrillChart now fetches
 * its own rows live and takes no static-data props, so this is a local rewrite, not a port.
 */
export function BarsChart({ title, units, envelope, category, value, state, upright = false, firstAtTop = false, max }: {
  title: string
  units: string
  envelope?: Envelope
  /** The served column naming each bar. */
  category: string
  /** The served column each bar draws. */
  value: string
  /** The served column holding each bar's value-state band; warning and critical bars take that band's ink. */
  state?: string
  upright?: boolean
  firstAtTop?: boolean
  max?: number
}) {
  const tokens = useMemo(() => chartTokens(), [])
  const rows = (envelope?.rows ?? []) as Row[]
  const bars = useMemo<BarRow[]>(() => rows.map(row => ({
    category: String(row[category] ?? NOT_REPORTED),
    value: typeof row[value] === 'number' ? row[value] as number : null,
  })), [rows, category, value])
  const option = useMemo<EChartsOption>(() => {
    const cats = bars.map(bar => bar.category)
    const colors = rows.map((row, i) => stateColor(tokens, state ? servedValueState(row[state] as string | undefined) : undefined, i))
    return {
      grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', ...(upright ? { left: '2%', right: '3%', top: 24, bottom: 4 } : { left: '1%', right: '4%', top: 4, bottom: 4 }) },
      tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
        extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
      xAxis: upright ? { type: 'category', data: cats } : { type: 'value', max, name: units },
      yAxis: upright ? { type: 'value', max, name: units } : { type: 'category', data: cats, inverse: firstAtTop },
      series: [{
        type: 'bar' as const,
        data: bars.map((bar, i) => ({ ...bar, itemStyle: { color: colors[i] } })),
      }],
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bars, rows, upright, firstAtTop, max, units, tokens, state])

  if (!envelope) return <ContentState status="loading" />
  if (envelope.error) return <ContentState status="unavailable" detail={envelope.error.message} />
  if (!bars.some(bar => bar.value !== null)) {
    return <ContentState status="empty" detail={`${title} has no live readings.`} />
  }

  return <ChartCanvas option={option} rows={bars} columns={columns} label={title} sizing="ranked" observationsInDrill holdTooltip />
}
