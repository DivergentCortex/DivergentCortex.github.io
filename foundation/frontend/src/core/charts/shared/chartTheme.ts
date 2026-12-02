import { color as echartsColor } from 'echarts/core'
import { chartLabel } from './chartLabels'

export function chartTheme(element: HTMLElement) {
  const style = getComputedStyle(element)
  const token = (name: string) => style.getPropertyValue('--cortex-' + name).trim()
  const number = (name: string) => Number.parseFloat(token(name))
  const highContrast = matchMedia('(prefers-contrast: more)').matches || matchMedia('(forced-colors: active)').matches
  // Canvas preserves modern color() serialization; read its sRGB pixel for ECharts' RGBA-only animator.
  const swatch = document.createElement('canvas')
  swatch.width = swatch.height = 1
  const pigment = swatch.getContext('2d', { willReadFrequently: true })!
  const color = (name: string) => {
    pigment.clearRect(0, 0, 1, 1)
    pigment.fillStyle = token(name)
    pigment.fillRect(0, 0, 1, 1)
    const [red, green, blue, alpha] = pigment.getImageData(0, 0, 1, 1).data
    return `rgba(${red},${green},${blue},${alpha / 255})`
  }
  const palette = [color('series-1'), color('series-2'), color('series-3'), color('series-4')]
  const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  const length = (name: string) => {
    const value = token(name)
    const parsed = Number.parseFloat(value)
    if (Number.isNaN(parsed)) return 0
    return value.trim().endsWith('rem') ? parsed * rootFontSize : parsed
  }
  const edge = { width: number('stripe'),
    shadowBlur: highContrast ? 0 : number('glow-size'), shadowColor: color('glow-rest') }
  const label = { color: color('steel-bright'), fontFamily: token('font-mono'),
    fontSize: length('text-label') || Number.parseFloat(style.fontSize) }
  const axis = { axisLine: { lineStyle: { color: color('cold-slate') } },
    axisTick: { show: false }, axisLabel: label, nameTextStyle: label,
    splitLine: { lineStyle: { color: color('cold-slate') } } }
  const emphasis = { itemStyle: { borderColor: color('threshold-bloom'), borderWidth: number('stripe') },
    lineStyle: edge, label: { color: color('text-primary') } }
  const blur = { itemStyle: { opacity: highContrast ? 1 : number('chart-receded-opacity'), shadowBlur: 0 },
    lineStyle: { opacity: highContrast ? 1 : number('chart-receded-opacity'), shadowBlur: 0 } }
  return {
    color: palette,
    // The inks a served warning or critical band takes on a chart, the same tokens a figure or table cell uses.
    stateColor: { warning: color('status-warning'), critical: color('status-critical-bright') } as Readonly<Record<string, string>>,
    backgroundColor: token('surface-atmospheric'),
    textStyle: label,
    categoryAxis: { ...axis, axisLabel: { ...label, formatter: (value: unknown) => chartLabel(value, 'category') } },
    valueAxis: { ...axis, splitNumber: 3, nameGap: number('space-sm'), axisLine: { show: false } },
    grid: { top: label.fontSize + number('space-md') },
    timeAxis: axis,
    legend: { textStyle: label, inactiveColor: color('mist'),
      formatter: (value: unknown) => chartLabel(value, 'series') },
    title: { textStyle: label },
    tooltip: { textStyle: { ...label, color: color('text-primary') },
      backgroundColor: color('surface-elevated'),
      borderColor: color('control-edge'), borderWidth: number('hairline'),
      extraCssText: 'border-radius:var(--cortex-radius-md);box-shadow:none' },
    bar: {
      barMaxWidth: number('space-md'),
      label: { ...label, textBorderWidth: 0 },
      itemStyle: { borderColor: color('threshold-luminous'), borderWidth: number('hairline'),
        shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-compact') },
      emphasis, select: emphasis, blur,
    },
    line: {
      lineStyle: edge,
      itemStyle: { borderColor: color('threshold-bloom'), borderWidth: number('hairline') },
      areaStyle: { opacity: highContrast ? 0 : number('chart-layer-opacity') },
      emphasis, select: emphasis, blur,
    },
    pie: {
      color: highContrast ? palette : palette.map(pigment => echartsColor.modifyAlpha(pigment, number('chart-layer-opacity'))),
      label,
      itemStyle: { opacity: 1,
        borderColor: color('threshold-bloom'), borderWidth: number('hairline'),
        shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-compact') },
      emphasis: { ...emphasis, itemStyle: { ...emphasis.itemStyle, opacity: 1 } },
      select: { ...emphasis, itemStyle: { ...emphasis.itemStyle, opacity: 1 } }, blur,
    },
    gauge: {
      colorBy: 'series',
      axisLine: { lineStyle: { color: [[1, color('cold-slate')]], width: number('space-sm') } },
      progress: { width: number('space-sm') },
      itemStyle: { opacity: 1,
        borderColor: color('threshold-bloom'), borderWidth: number('hairline'),
        shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-compact') },
      detail: { ...label, color: color('text-primary'), backgroundColor: token('surface-atmospheric'),
        borderWidth: 0, padding: 0, width: 'auto' },
      title: label,
      emphasis: { ...emphasis, itemStyle: { ...emphasis.itemStyle, opacity: 1 } },
      select: { ...emphasis, itemStyle: { ...emphasis.itemStyle, opacity: 1 } }, blur,
    },
    themeRiver: {
      label: { ...label, color: color('text-primary'), backgroundColor: color('void'),
        padding: number('hairline') },
      itemStyle: { opacity: highContrast ? 1 : number('chart-layer-opacity'),
        borderColor: color('threshold-bloom'), borderWidth: number('hairline'),
        shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-size') },
      emphasis: { ...emphasis, itemStyle: { opacity: 1, borderColor: color('threshold-bloom') } },
      select: emphasis, blur,
    },
    calendar: {
      cellSize: number('space-md'),
      itemStyle: { color: token('surface-atmospheric'), borderColor: color('cold-slate'),
        borderWidth: number('hairline') },
      splitLine: { lineStyle: { color: color('cold-slate') } },
      dayLabel: label, monthLabel: label,
    },
    visualMap: { inRange: { color: [color('threshold-deep'), color('threshold-shadow'),
      color('threshold-core'), color('threshold-intense'), color('threshold-luminous'), color('threshold-bloom')] },
      textStyle: label, borderColor: color('control-edge') },
    heatmap: {
      itemStyle: { borderColor: color('void'), borderWidth: number('hairline') },
      emphasis, select: emphasis, blur,
    },
    sankey: {
      label: { ...label, backgroundColor: color('void'), padding: number('hairline') }, itemStyle: { borderColor: color('threshold-bloom'), borderWidth: number('hairline'),
        shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-compact') },
      lineStyle: { color: 'source', opacity: highContrast ? 1 : number('chart-layer-opacity') },
      emphasis: { ...emphasis, lineStyle: { opacity: 1 } }, blur,
    },
  }
}
