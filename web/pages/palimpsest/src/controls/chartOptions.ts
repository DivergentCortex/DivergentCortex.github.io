import { formatTokens, MONO, NOT_REPORTED, PAL, T } from '../format/format'
import type { ChartOrModalSpec } from '../data/types'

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

export function buildChartOption(spec: ChartOrModalSpec, mini: boolean): Record<string, unknown> {
  const formatter = spec.fmt ?? formatTokens
  const legend = mini ? { show: false } : { type: 'scroll', bottom: 0, left: 0 }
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
        showSymbol: !mini && cats.length <= 31,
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
      grid,
      legend,
      tooltip: shadowTip,
      yAxis: { type: 'category', inverse: true, data: spec.cats ?? [], show: !mini, axisLine: { show: false } },
      xAxis: { type: 'value', show: !mini, axisLabel: { formatter } },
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
    return {
      grid: mini
        ? { left: 0, right: 4, top: 0, bottom: 0, containLabel: true }
        : { containLabel: true, left: '1%', right: '12%', top: 8, bottom: 8 },
      tooltip: shadowTip,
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
          label: { show: !mini, position: 'right', formatter: (p: { value: number | null }) => formatter(p.value) },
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

  if (spec.kind === 'river') {
    return {
      color: [...PAL, '#C4A8FF', '#3B8FA0'],
      legend,
      tooltip: { trigger: 'axis', confine: true, axisPointer: { type: 'line', lineStyle: { color: T.edge } } },
      singleAxis: {
        type: 'time',
        top: mini ? 2 : 16,
        bottom: mini ? 2 : 60,
        left: mini ? 0 : 30,
        right: mini ? 0 : 30,
        axisLabel: { ...label, show: !mini },
        axisLine: { show: !mini, lineStyle: { color: T.slate } },
        axisTick: { show: false },
        splitLine: { show: false },
      },
      series: [
        {
          type: 'themeRiver',
          data: spec.points ?? [],
          label: { show: false },
          itemStyle: { opacity: 0.55 },
          emphasis: { focus: 'self', itemStyle: { opacity: 1 } },
        },
      ],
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
