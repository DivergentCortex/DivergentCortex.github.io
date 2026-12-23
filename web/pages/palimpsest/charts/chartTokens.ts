/**
 * Resolved color tokens for the spec charts below, read from Visage's own `--cortex-*` design tokens
 * (core/theme/tokens.css) rather than a local hex palette. A canvas round-trip turns a token's CSS value
 * (hex, or a color-mix() expression under forced-colors) into concrete sRGB, the same technique
 * core/charts/shared/chartTheme.ts uses, since ECharts' animator only accepts RGBA.
 */
import { providerColor } from '@/core/components/ProviderName'

let swatch: HTMLCanvasElement | null = null

/* A build-time render has no document and draws no canvas, so its colors stay unresolved. */
function resolve(name: string): string {
  if (typeof document === 'undefined') return ''
  const style = getComputedStyle(document.documentElement)
  return paint(style.getPropertyValue('--cortex-' + name).trim())
}

function paint(value: string): string {
  if (!swatch) {
    swatch = document.createElement('canvas')
    swatch.width = swatch.height = 1
  }
  const pigment = swatch.getContext('2d', { willReadFrequently: true })
  if (!pigment) return value
  pigment.clearRect(0, 0, 1, 1)
  pigment.fillStyle = value
  pigment.fillRect(0, 0, 1, 1)
  const [red, green, blue, alpha] = pigment.getImageData(0, 0, 1, 1).data
  return `rgba(${red},${green},${blue},${alpha / 255})`
}

/** An already-resolved rgba() string at a different alpha, for a filled area or a faded bar fill. */
export function fade(rgba: string, alpha: number): string {
  const parts = /rgba?\(([^)]+)\)/.exec(rgba)?.[1].split(',').map(part => part.trim())
  if (!parts || parts.length < 3) return rgba
  return `rgba(${parts[0]},${parts[1]},${parts[2]},${alpha})`
}

export interface ChartTokens {
  palette: readonly string[]
  sodium: string
  luminous: string
  bloom: string
  text: string
  steelBright: string
  steel: string
  slate: string
  edge: string
  elevated: string
}

/** Reads the handful of named tokens the spec chart option builders draw from. Cheap; call once per render. */
export function chartTokens(): ChartTokens {
  const palette = [resolve('series-1'), resolve('series-2'), resolve('series-3'), resolve('series-4')]
  return {
    palette,
    sodium: resolve('far-sodium'),
    luminous: resolve('threshold-luminous'),
    bloom: resolve('threshold-bloom'),
    text: resolve('text-primary'),
    steelBright: resolve('steel-bright'),
    steel: resolve('steel'),
    slate: resolve('cold-slate'),
    edge: resolve('control-edge'),
    elevated: resolve('surface-elevated'),
  }
}

/** A provider's identity colour as rgba for the canvas; a name that belongs to no provider takes the series rotation. */
export function laneColor(tokens: ChartTokens, name: string, index: number): string {
  const identity = providerColor(name)
  return identity ? paintColor(identity) : paletteColor(tokens, index)
}

/** A CSS colour, `var()` token references included, as the rgba a canvas can draw. */
export function paintColor(value: string): string {
  if (typeof document === 'undefined') return value
  const token = /^var\((--[a-z0-9-]+)(?:,\s*(.+))?\)$/i.exec(value)
  return paint(token ? getComputedStyle(document.documentElement).getPropertyValue(token[1]).trim() || token[2] : value)
}

/** The series-1..4 and far-sodium rotation the demo's PAL cycled through, for an item list longer than 4. */
export function paletteColor(tokens: ChartTokens, index: number): string {
  const rotation = [...tokens.palette, tokens.sodium]
  return rotation[index % rotation.length]
}
