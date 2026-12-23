/**
 * Resolved color tokens for the spec charts below, read from Visage's own `--cortex-*` design tokens
 * (core/theme/tokens.css) rather than a local hex palette. A canvas round-trip turns a token's CSS value
 * (hex, or a color-mix() expression under forced-colors) into concrete sRGB, the same technique
 * core/charts/shared/chartTheme.ts uses, since ECharts' animator only accepts RGBA.
 */
let swatch: HTMLCanvasElement | null = null

function resolve(name: string): string {
  const style = getComputedStyle(document.documentElement)
  const value = style.getPropertyValue('--cortex-' + name).trim()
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
  ok: string
  warning: string
  critical: string
}

/** Reads the handful of named tokens the spec chart option builders draw from. Cheap; call once per render. */
export function chartTokens(): ChartTokens {
  if (typeof document === 'undefined') {
    return {
      palette: ['', '', '', ''], sodium: '', luminous: '', bloom: '', text: '',
      steelBright: '', steel: '', slate: '', edge: '', elevated: '', ok: '', warning: '', critical: '',
    }
  }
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
    ok: resolve('status-ok'),
    warning: resolve('status-warning'),
    critical: resolve('status-critical-bright'),
  }
}

/** The four series colours in order, repeating for a list longer than four. */
export function paletteColor(tokens: ChartTokens, index: number): string {
  return tokens.palette[index % tokens.palette.length]
}

/** A bar's ink by its served value-state band, falling back to the rotating series palette when the row carries no band. */
export function stateColor(tokens: ChartTokens, state: string | undefined, index: number): string {
  if (state === 'warning') return tokens.warning
  if (state === 'critical') return tokens.critical
  if (state === 'ready' || state === 'good') return tokens.ok
  return paletteColor(tokens, index)
}
