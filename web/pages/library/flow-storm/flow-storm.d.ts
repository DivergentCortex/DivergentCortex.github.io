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
  /** Shows the config's overview with no step selected; false when it has none. */
  showOverview(): boolean
  /** Shows a domain's introduction with no step selected; false when the domain has none. */
  showDomain(id: string): boolean
  render(config: object): void
  destroy(): void
}

export type FlowStormShape = 'pill' | 'rect' | 'diamond' | 'store' | 'doc' | 'bar' | 'note'

export interface FlowStormNodeKind {
  shape: FlowStormShape
  /** The legend's name for the kind. */
  label: string
}

export interface FlowStormEdgeKind {
  label: string
  /** Drawn as a return path (rework, wait). */
  back?: boolean
  /** A side link that points at records rather than carrying the work (evidence, telemetry, reference). */
  soft?: boolean
}

export type FlowStormTone = 'threshold' | 'frost' | 'verdant' | 'sodium' | 'nebula' | 'ok' | 'warning' | 'critical' | 'steel'

export interface FlowStormReport {
  errors: string[]
  warnings: string[]
}

export interface FlowStormApi {
  /** The changelog entry that last changed the engine, as YYYY.MM.DD.NNN. */
  version: string
  /** Node kinds: start, end, step, gate, store, document, fork, join, note. */
  kinds: Record<string, FlowStormNodeKind>
  /** Connector kinds: flow, yes, no, parallel, rework, wait, evidence, telemetry, reference, handoff, delivery. */
  edgeKinds: Record<string, FlowStormEdgeKind>
  tones: FlowStormTone[]
  /** Checks a config without drawing it. A config with errors does not draw. */
  validate(config: unknown): FlowStormReport
  render(host: HTMLElement, config: object, options?: FlowStormOptions): FlowStormChart
  ready(): Promise<unknown>
  loadConfig(source: string | object): Promise<object>
  /** Turns a [data-flow-storm] element into a chart, or a tab list when it carries data-configs. Returns the host. */
  mount(host: HTMLElement, options?: FlowStormOptions): HTMLElement
  /** Mounts every [data-flow-storm] element on the page. */
  mountAll(options?: FlowStormOptions): void
  /** The panel's markdown subset as HTML; paths resolve against base. No HTML is taken from the text. */
  markdown(text: string | string[], base?: string): string
  /**
   * The whole config as semantic HTML with no scripts or inline styles: title and lead, overview,
   * each domain with its introduction, its groups and their steps in full, scenarios and legend.
   * Needs no DOM, so it runs in Node for a page's crawlable copy. A step is `id="<idPrefix>-<nodeId>"`,
   * and `[text](#node:id)` and `related` link to it.
   */
  reference(config: object, options?: FlowStormReferenceOptions): string
}

export interface FlowStormReferenceOptions {
  /** Level of the title heading; the sections below it start one deeper. Default 2. */
  headingLevel?: number
  /** URL that paths in the config resolve against. */
  base?: string
  /** Prefix for anchors: steps `<idPrefix>-<nodeId>`, domains `<idPrefix>-domain-<id>`, groups `<idPrefix>-group-<id>`. Default "fs". */
  idPrefix?: string
  /** false leaves out the title and lead, for a page that already shows them; the sections then start at headingLevel. */
  intro?: boolean
}

declare global {
  interface Window { FlowStorm?: FlowStormApi; ELK?: unknown }
}
