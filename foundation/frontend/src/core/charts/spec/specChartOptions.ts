import { CHART_NOT_REPORTED as NOT_REPORTED, formatChartCount as formatTokens, MONO, PAL, T } from './specPalette'
import type { ChartSpec as ChartOrModalSpec } from './specTypes'

const label = { color: T.steelBright, fontFamily: MONO, fontSize: 12 }
const axis = {
  axisLine: { lineStyle: { color: T.slate } },
  axisTick: { show: false },
  axisLabel: label,
  nameTextStyle: label,
  splitLine: { lineStyle: { color: T.slate } },
}
const emphasis = {
  itemStyle: { borderColor: T.bloom, borderWidth: 2 },
  lineStyle: { width: 2, shadowBlur: 20, shadowColor: T.glowRest },
  label: { color: T.text },
}
const blur = {
  itemStyle: { opacity: 0.25, shadowBlur: 0 },
  lineStyle: { opacity: 0.25, shadowBlur: 0 },
}

export const CORTEX_CHART_THEME = {
  color: [...PAL],
  backgroundColor: 'transparent',
  textStyle: label,
  categoryAxis: axis,
  valueAxis: { ...axis, splitNumber: 3, nameGap: 8, axisLine: { show: false } },
  timeAxis: axis,
  legend: { textStyle: label, inactiveColor: '#5C5C78' },
  tooltip: {
    textStyle: { ...label, color: T.text },
    backgroundColor: T.elevated,
    borderColor: T.edge,
    borderWidth: 1,
    extraCssText: 'border-radius:3px;box-shadow:none;',
  },
  bar: {
    barMaxWidth: 16,
    label: { ...label, textBorderWidth: 0 },
    itemStyle: { borderWidth: 1, shadowColor: T.glowRest, shadowBlur: 10 },
    emphasis,
    select: emphasis,
    blur,
  },
  line: {
    lineStyle: { width: 2, shadowBlur: 20, shadowColor: T.glowRest },
    itemStyle: { borderColor: T.bloom, borderWidth: 1 },
    emphasis,
    select: emphasis,
    blur,
  },
}

export const CHART_KINDS = new Set([
  'area',
  'hstack',
  'hbars',
  'sankey',
  'calendar',
  'river',
  'rose',
  'gauges',
  'weeks',
  'dual',
])

function fade(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`
}

function areaFill(color: string) {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color },
      { offset: 1, color: 'transparent' },
    ],
  }
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** The hovered segment named above its day's served rows; the hovered row is marked, not only coloured. */
function hstackTooltip(point: unknown, spec: ChartOrModalSpec, formatValue: (v: number | null | undefined) => string): string {
  const mark = (point && typeof point === 'object' ? point : {}) as { dataIndex?: number; seriesName?: string }
  const rowIndex = typeof mark.dataIndex === 'number' ? mark.dataIndex : -1
  const day = rowIndex >= 0 ? ((spec.cats ?? [])[rowIndex] ?? NOT_REPORTED) : NOT_REPORTED
  const hovered = mark.seriesName ?? NOT_REPORTED
  const rows = (spec.series ?? []).map(entry => {
    const value = rowIndex >= 0 ? entry.data[rowIndex] : null
    const isHovered = entry.name === mark.seriesName
    const color = isHovered ? T.text : T.steel
    return `<div style="display:flex;align-items:baseline;gap:6px;color:${color}">` +
      `<span style="flex:0 0 auto;width:8px;height:8px;border-radius:1px;background:${entry.color}"></span>` +
      `<span style="flex:1 1 auto;min-width:0">${isHovered ? '▸ ' : ''}${escapeHtml(entry.name)}</span>` +
      `<span style="flex:0 0 auto;font-variant-numeric:tabular-nums">${formatValue(value)}</span>` +
      `</div>`
  }).join('')
  return `<div style="min-width:240px;font-family:${MONO};font-size:12px;line-height:1.5">` +
    `<div style="color:${T.text}">${escapeHtml(String(day))}</div>` +
    `<div style="color:${T.bloom};margin:1px 0 5px">segment · ${escapeHtml(hovered)}</div>` +
    rows +
    `</div>`
}

/** The spec from its served range start on: categories (dates) before rangeStart and their values are dropped. */
function fromServedStart(spec: ChartOrModalSpec): ChartOrModalSpec {
  const start = spec.rangeStart
  if (!start || !spec.cats) return spec
  const first = spec.cats.findIndex(cat => cat.slice(0, start.length) >= start)
  if (first <= 0) return first < 0 ? { ...spec, cats: [], values: [], series: spec.series?.map(s => ({ ...s, data: [] })) } : spec
  return {
    ...spec,
    cats: spec.cats.slice(first),
    values: spec.values?.slice(first),
    series: spec.series?.map(s => ({ ...s, data: s.data.slice(first) })),
  }
}

export function buildChartOption(served: ChartOrModalSpec, mini: boolean): Record<string, unknown> {
  const input = fromServedStart(served)
  const laneRows = input.usageLaneRows
  const spec: ChartOrModalSpec = laneRows ? {
    ...input,
    cats: laneRows[0]?.local_dates ?? [],
    series: laneRows.map((row, index) => ({
      name: row.usage_lane,
      color: PAL[index % PAL.length],
      data: row.tracked_tokens_series,
    })),
  } : input
  const selected: Record<string, boolean> = {}
  if (laneRows && input.hiddenUsageLanes) {
    for (const row of laneRows) selected[row.usage_lane] = !input.hiddenUsageLanes[row.usage_lane]
  }
  const formatter = spec.fmt ?? formatTokens
  const legend = mini ? { show: false } : { type: 'scroll', bottom: 0, left: 0, selected }
  const grid = mini
    ? { left: 0, right: 0, top: 4, bottom: 0 }
    : { containLabel: true, left: '1%', right: '3%', top: 34, bottom: 40 }
  const tip = { trigger: 'axis', triggerOn: 'mousemove', confine: true, valueFormatter: (v: number | null) => formatter(v) }
  const shadowTip = { ...tip, axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(155,107,255,0.08)' } } }

  if (spec.kind === 'area') {
    const cats = spec.cats ?? []
    return {
      grid,
      legend,
      tooltip: tip,
      xAxis: { type: 'category', boundaryGap: false, data: cats, show: !mini },
      yAxis: { type: 'value', show: !mini, name: spec.units, max: spec.max, axisLabel: { formatter } },
      series: (spec.series ?? []).map(s => ({
        type: 'line',
        name: s.name,
        stack: spec.stack ? 'a' : undefined,
        smooth: 0.35,
        smoothMonotone: 'x',
        showSymbol: !mini && cats.length <= 31,
        showAllSymbol: true,
        symbolSize: 5,
        triggerLineEvent: true,
        connectNulls: false,
        data: s.data,
        itemStyle: { color: s.color },
        lineStyle: { color: s.color, width: mini ? 1.5 : 2, type: s.dashed ? 'dashed' : 'solid' },
        areaStyle: s.noFill ? undefined : { color: areaFill(fade(s.color, spec.stack ? 0.32 : 0.16)) },
        emphasis: { focus: 'series' },
      })),
    }
  }

  if (spec.kind === 'hstack') {
    return {
      grid: mini ? { ...grid, containLabel: true } : { ...grid, right: 56 },
      legend,
      tooltip: {
        trigger: 'item',
        confine: true,
        formatter: (point: unknown) => hstackTooltip(point, spec, formatter),
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: spec.cats ?? [],
        show: true,
        axisLine: { show: false },
        axisTick: { show: !mini },
        axisLabel: mini ? { ...label, fontSize: 10, hideOverlap: true } : { ...label, interval: 0 },
      },
      xAxis: { type: 'value', show: !mini, axisLabel: { formatter, hideOverlap: true } },
      series: (spec.series ?? []).map(s => ({
        type: 'bar',
        name: s.name,
        stack: 'a',
        data: s.data,
        barMaxWidth: mini ? 10 : 18,
        itemStyle: { color: fade(s.color, 0.55), borderColor: s.color },
        emphasis: { focus: 'series' },
      })),
    }
  }

  if (spec.kind === 'hbars') {
    const cats = spec.cats ?? []
    const values = spec.values ?? []
    const limit = mini ? 4 : cats.length
    const color = spec.color ?? T.luminous
    const capped = cats.length > limit
    return {
      grid: mini
        ? { left: 0, right: 48, top: 0, bottom: capped ? 16 : 0, containLabel: true }
        : { containLabel: true, left: '1%', right: '12%', top: 8, bottom: 8 },
      // A mini chart draws only the first rows it is served; it says so with the served total, and the open view draws them all.
      title: capped ? { text: spec.available != null ? `top ${limit} of ${spec.available} · open for all` : `top ${limit} · open for all`, right: 0, bottom: 0, textStyle: { ...label, fontSize: 10, fontWeight: 'normal', color: T.steel } } : undefined,
      tooltip: { ...shadowTip, formatter: (points: Array<{ name: string; value: number | null }>) => points.map(p => `${escapeHtml(p.name)}: ${formatter(p.value)}`).join('<br/>') },
      xAxis: { type: 'value', show: false },
      yAxis: {
        type: 'category',
        inverse: true,
        data: cats.slice(0, limit),
        axisLine: { show: false },
        axisLabel: { ...label, fontSize: mini ? 11 : 12, width: mini ? 150 : 260, overflow: 'truncate' },
      },
      series: [
        {
          type: 'bar',
          data: values.slice(0, limit),
          barMaxWidth: mini ? 9 : 16,
          itemStyle: { color: fade(color, 0.4), borderColor: color },
          label: { show: true, position: 'right', fontSize: mini ? 11 : 12, color: T.text, formatter: (p: { value: number | null }) => formatter(p.value) },
          emphasis: { focus: 'series' },
        },
      ],
    }
  }

  if (spec.kind === 'sankey') {
    return {
      tooltip: { trigger: 'item', confine: true, valueFormatter: (v: number | null) => formatter(v) },
      series: [
        {
          type: 'sankey',
          data: spec.nodes ?? [],
          links: spec.links ?? [],
          left: mini ? 0 : '2%',
          right: mini ? 0 : '20%',
          top: mini ? 2 : '3%',
          bottom: mini ? 2 : '3%',
          nodeWidth: mini ? 5 : 12,
          nodeGap: mini ? 3 : 10,
          layoutIterations: 0,
          draggable: false,
          label: { show: !mini, ...label, color: T.text },
          lineStyle: { color: 'source', opacity: 0.3 },
          itemStyle: { borderColor: T.bloom, borderWidth: mini ? 0 : 1 },
          emphasis: { focus: 'adjacency' },
        },
      ],
    }
  }

  if (spec.kind === 'calendar') {
    return {
      tooltip: {
        trigger: 'item',
        confine: true,
        formatter: (p: { value: [string, number | null, number | null] }) =>
          p.value[0] + ' · ' + (p.value[2] == null ? NOT_REPORTED : formatTokens(p.value[2]) + ' tokens'),
      },
      visualMap: {
        show: !mini,
        dimension: 1,
        min: 0,
        max: spec.max ?? 4,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        calculable: false,
        text: ['more', 'fewer'],
        inRange: { color: ['#140A24', '#2A1650', '#4A2590', '#7B3FE0', '#9B6BFF', '#C4A8FF'] },
        textStyle: label,
      },
      calendar: {
        range: spec.calRange ?? [],
        top: mini ? 14 : 34,
        left: mini ? 2 : 44,
        right: mini ? 2 : 16,
        bottom: mini ? 0 : 54,
        cellSize: ['auto', 'auto'],
        yearLabel: { show: false },
        dayLabel: { ...label, fontSize: 10, show: !mini, firstDay: 0 },
        monthLabel: { ...label, fontSize: 10 },
        itemStyle: { color: '#0E0E16', borderColor: '#09090E', borderWidth: 2 },
        splitLine: { show: false },
      },
      series: [{ type: 'heatmap', coordinateSystem: 'calendar', data: spec.points ?? [] }],
    }
  }

  if (spec.kind === 'rose') {
    return {
      tooltip: { trigger: 'item', confine: true, valueFormatter: (v: number | null) => formatter(v) + ' ' + spec.units },
      legend: mini ? { show: false } : { type: 'scroll', orient: 'vertical', right: 0, top: 'middle' },
      series: [
        {
          type: 'pie',
          roseType: 'area',
          radius: mini ? ['10%', '96%'] : ['12%', '80%'],
          center: mini ? ['50%', '50%'] : ['40%', '52%'],
          label: { show: !mini, ...label, color: T.text },
          data: (spec.items ?? []).map((item, i) => ({
            ...item,
            itemStyle: {
              color: fade(PAL[i % PAL.length], i < 4 ? 0.5 : 0.22),
              borderColor: PAL[i % PAL.length],
              borderWidth: 1,
            },
          })),
        },
      ],
    }
  }

  return {}
}
