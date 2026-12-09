/* Types for flow-storm.js, which attaches FlowStorm to window when loaded.
   Load vendor/elk.bundled.js first for the layered layout; without it the
   engine falls back to its built-in layout. The details dock sits beside the
   drawing when the host is at least 960px wide and below it otherwise. */

export type FlowStormPresentation = 'standalone' | 'expanded' | 'compact'

export interface FlowStormControls {
  scenarios?: boolean
  playback?: boolean
  zoom?: boolean
  fit?: boolean
  fullscreen?: boolean
}

export interface FlowStormOptions {
  /** standalone (default) draws the config's own heading; expanded and compact leave it to the host. */
  presentation?: FlowStormPresentation
  /** false hides the toolbar; an object turns single controls off. */
  controls?: false | FlowStormControls
  header?: boolean
  headingLevel?: string
  legend?: boolean
  outline?: boolean
  /** false hides the map of the whole chart shown in screen view while zoomed in. */
  minimap?: boolean
  /** Address of the config file: pictures, links and other workflows in it resolve against it. */
  configUrl?: string
  /** Opens another workflow named in a step's details. Return false to let the chart load it in place. */
  openWorkflow?: (src: string, link: { label?: string; config?: string; select?: string; href?: string }) => boolean | void
  /** Adds a toolbar link to the chart's own page, for large diagrams. */
  expandHref?: string
  expandLabel?: string
  onRender?: (chart: FlowStormChart) => void
  onSelect?: (node: unknown, chart: FlowStormChart) => void
  onReport?: (report: { errors: string[]; warnings: string[] }) => void
}

export interface FlowStormChart {
  fit(): void
  play(): void
  pause(): void
  select(id: string): void
  render(config: object): void
  destroy(): void
}

export interface FlowStormApi {
  version: string
  render(host: HTMLElement, config: object, options?: FlowStormOptions): FlowStormChart
  ready(): Promise<unknown>
  loadConfig(source: string | object): Promise<object>
}

declare global {
  interface Window { FlowStorm?: FlowStormApi; ELK?: unknown }
}
