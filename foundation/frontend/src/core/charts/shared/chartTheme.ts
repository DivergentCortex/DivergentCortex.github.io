import { color as echartsColor } from 'echarts/core'
import { providerColor } from '../../components/icons/VisageIcons'
import type { ValueState } from '../../components/StateValue'
import { chartLabel } from './chartLabels'

/** Reads Foundation tokens off an element, and turns a token or any CSS colour into the rgba a canvas draws. */
function tokenReader(element: HTMLElement) {
  const style = getComputedStyle(element)
  const token = (name: string) => style.getPropertyValue('--cortex-' + name).trim()
  // Canvas preserves modern color() serialization; read its sRGB pixel for ECharts' RGBA-only animator.
  const swatch = document.createElement('canvas')
  swatch.width = swatch.height = 1
  const pigment = swatch.getContext('2d', { willReadFrequently: true })!
  const paint = (value: string) => {
    pigment.clearRect(0, 0, 1, 1)
    pigment.fillStyle = value
    pigment.fillRect(0, 0, 1, 1)
    const [red, green, blue, alpha] = pigment.getImageData(0, 0, 1, 1).data
    return `rgba(${red},${green},${blue},${alpha / 255})`
  }
  return { style, token, paint, color: (name: string) => paint(token(name)) }
}

const faded = (value: string, alpha: number) => echartsColor.modifyAlpha(value, alpha) ?? value

/** A fill in its line's own colour that falls to clear at its foot. The theme's layer opacity thins the whole of it. */
export const wash = (color: string, top = 1) => ({ type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: faded(color, top) }, { offset: 1, color: faded(color, 0) }] })

/** A bar's fill: `start` solid where the bar begins, and fully solid at the end the reader measures. */
export const barLight = (color: string, start: number, upright: boolean) => ({ type: 'linear' as const,
  x: 0, y: upright ? 1 : 0, x2: upright ? 0 : 1, y2: 0,
  colorStops: [{ offset: 0, color: faded(color, start) }, { offset: 1, color }] })

const wantsContrast = () => matchMedia('(prefers-contrast: more)').matches || matchMedia('(forced-colors: active)').matches

/** How a bar is shaped and lit: its start at the layer opacity, or solid throughout where the reader asked for more contrast. */
export function chartDepth(element: HTMLElement) {
  const { token } = tokenReader(element)
  return { barStart: wantsContrast() ? 1 : Number.parseFloat(token('chart-layer-opacity')), round: Number.parseFloat(token('space-xs')) }
}
export type ChartDepth = ReturnType<typeof chartDepth>

/**
 * The colours a chart draws its data in, read from Foundation tokens when the canvas draws. A builder that
 * colours marks by identity or served state takes these; a page never passes one.
 */
export function chartInk(element: HTMLElement) {
  const { style, color, paint } = tokenReader(element)
  const series = [color('series-1'), color('series-2'), color('series-3'), color('series-4')]
  const [first, second, third, grey] = series
  /** The colour a `var(--token)` reference, or any other CSS colour, names. */
  const resolve = (value: string) => {
    const reference = /^var\((--[a-z0-9-]+)(?:,\s*(.+))?\)$/i.exec(value)
    return paint(reference ? style.getPropertyValue(reference[1]).trim() || reference[2] : value)
  }
  const states: Partial<Record<ValueState, string>> = {
    ready: color('status-ok'), good: color('status-ok'), warning: color('status-warning'),
    critical: color('status-critical-bright'),
  }
  return {
    series,
    /** A stack's colours from the bottom up. The grey comes last, for the Other row that closes a stack of six. */
    stack: [first, second, third, color('series-5'), color('series-6'), grey],
    reference: color('steel-bright'),
    text: color('text-primary'),
    neutral: color('steel'),
    /** A provider's identity colour, or undefined for a name that belongs to no provider. */
    provider: (name: string | null | undefined) => {
      const identity = providerColor(name)
      return identity ? resolve(identity) : undefined
    },
    /** The colour of a served state that has one; info and missing values keep their series colour. */
    state: (state: ValueState | undefined) => state && states[state],
    fade: (value: string, alpha: number) => echartsColor.modifyAlpha(value, alpha) ?? value,
  }
}
export type ChartInk = ReturnType<typeof chartInk>

export function chartTheme(element: HTMLElement) {
  const { style, token, color } = tokenReader(element)
  const number = (name: string) => Number.parseFloat(token(name))
  const highContrast = wantsContrast()
  const palette = [color('series-1'), color('series-2'), color('series-3'), color('series-4')]
  // The compact bloom keeps the light close to the line; spread over the full size it is too thin to see.
  const edge = { width: number('stripe'),
    shadowBlur: highContrast ? 0 : number('glow-compact'), shadowColor: color('glow-rest') }
  const label = { color: color('steel-bright'), fontFamily: token('font-mono'),
    fontSize: Number.parseFloat(style.fontSize) }
  const axis = { axisLine: { lineStyle: { color: color('cold-slate') } },
    axisTick: { show: false }, axisLabel: label, nameTextStyle: label,
    splitLine: { lineStyle: { color: color('cold-slate') } } }
  const emphasis = { itemStyle: { borderColor: color('threshold-bloom'), borderWidth: number('stripe') },
    lineStyle: edge, label: { color: color('text-primary') } }
  const blur = { itemStyle: { opacity: highContrast ? 1 : number('chart-receded-opacity'), shadowBlur: 0 },
    lineStyle: { opacity: highContrast ? 1 : number('chart-receded-opacity'), shadowBlur: 0 } }
  return {
    color: palette,
    backgroundColor: token('surface-atmospheric'),
    textStyle: label,
    categoryAxis: { ...axis, axisLabel: { ...label, formatter: (value: unknown) => chartLabel(value, 'category') } },
    valueAxis: { ...axis, splitNumber: 3, nameGap: number('space-sm'), axisLine: { show: false } },
    grid: { top: label.fontSize + number('space-md') },
    timeAxis: axis,
    legend: { textStyle: label, inactiveColor: color('steel'), itemWidth: number('space-md'), itemHeight: number('space-sm'),
      formatter: (value: unknown) => chartLabel(value, 'series') },
    title: { textStyle: label },
    tooltip: { textStyle: label, backgroundColor: color('surface-elevated'),
      borderColor: color('control-edge'), borderWidth: number('hairline'),
      axisPointer: { lineStyle: { color: color('steel'), width: number('hairline'), type: 'solid' as const },
        shadowStyle: { color: faded(color('cold-slate'), number('chart-layer-opacity')) } } },
    bar: {
      barMaxWidth: number('space-md'),
      label: { ...label, textBorderWidth: 0 },
      itemStyle: { shadowColor: color('glow-rest'), shadowBlur: highContrast ? 0 : number('glow-compact') },
      emphasis: { ...emphasis, itemStyle: { borderColor: color('text-primary'), borderWidth: number('hairline') } },
      select: emphasis, blur,
    },
    line: {
      lineStyle: edge,
      itemStyle: { borderColor: color('threshold-bloom'), borderWidth: number('hairline') },
      areaStyle: { opacity: highContrast ? 0 : number('chart-layer-opacity') },
      emphasis, select: emphasis,
      // A receding fill keeps its share of the layer opacity, so it dims as far as its line does.
      blur: { ...blur, areaStyle: { opacity: highContrast ? 0 : number('chart-layer-opacity') * number('chart-receded-opacity') } },
    },
    pie: {
      color: highContrast ? palette : palette.map(pigment => faded(pigment, number('chart-layer-opacity'))),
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
    dataZoom: { backgroundColor: color('void'), fillerColor: color('threshold-core'),
      borderColor: color('cold-slate'), moveHandleSize: 0, textStyle: label },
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
