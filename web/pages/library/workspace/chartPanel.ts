/* Site-side additions to a drawn Flow Storm chart: the domain and product text beside the
   selected step, and parallel branches lit together during playback. They read the engine's
   drawn model, which the published types leave out, so the shapes used are declared here. */

type DrawnEdge = { kind?: string; el?: Element; labelEl?: Element; from: DrawnNode; to: DrawnNode }
type DrawnNode = {
  id: string
  kind: string
  el?: Element
  shape: string
  group?: { cfg?: { domain?: string } }
  outs: DrawnEdge[]
  ins: DrawnEdge[]
}
type Drawn = {
  svg: Element
  details: HTMLElement
  model: { edges: DrawnEdge[] }
}

type Detail = { meta?: string; body?: string | string[] }
export type PanelConfig = {
  overview?: Detail & { title?: string }
  domains?: Record<string, { label?: string; description?: string; detail?: Detail }>
}

const markdown = (text: string | string[]) => window.FlowStorm?.markdown(text) ?? ''

function section(parent: HTMLElement, title: string, open: boolean) {
  const box = document.createElement('details')
  box.className = 'fs-section cortex-library-panel'
  box.open = open
  const summary = document.createElement('summary')
  summary.className = 'fs-section-title'
  summary.textContent = title
  box.append(summary)
  parent.append(box)
  return box
}

function body(parent: HTMLElement, detail: Detail) {
  if (detail.meta) {
    const meta = document.createElement('div')
    meta.className = 'fs-details-meta'
    meta.textContent = detail.meta
    parent.append(meta)
  }
  if (detail.body) {
    const text = document.createElement('div')
    text.className = 'fs-details-body'
    text.innerHTML = markdown(detail.body)
    parent.append(text)
  }
}

/** Under the step's own details: what its domain is for, then the product overview, folded. */
export function appendContext(node: unknown, chart: unknown, config: PanelConfig, productName: string, referenceId: string) {
  const n = node as DrawnNode, d = (chart as Drawn).details
  if (!d) return
  const id = n.group?.cfg?.domain
  const domain = id ? config.domains?.[id] : undefined
  if (domain?.detail?.body) {
    const box = section(d, domain.label ?? id ?? 'Domain', true)
    body(box, domain.detail)
    const more = document.createElement('a')
    more.className = 'fs-link fs-link-out'
    more.href = `#ref-domain-${id}`
    more.textContent = `Read the full ${domain.label ?? id} reference`
    more.addEventListener('click', () => { const ref = document.getElementById(referenceId); if (ref instanceof HTMLDetailsElement) ref.open = true })
    box.append(more)
  }
  if (config.overview?.body) body(section(d, `About ${productName}`, false), { body: config.overview.body })
}

/* Side links that only point at records are not part of the work. */
const RECORDS = new Set(['evidence', 'telemetry', 'reference'])

/** During playback a step past a fork lights every branch of it, and a step past a join
    lights every branch into it, so work that runs at the same time is shown that way. */
export function markParallel(chart: unknown) {
  const c = chart as Drawn
  if (!c.svg?.classList.contains('is-playing')) return
  const lit = (e: DrawnEdge) => { e.el?.classList.add('is-traversed'); e.labelEl?.classList.add('is-traversed') }
  const work = (e: DrawnEdge) => !e.kind || !RECORDS.has(e.kind)
  for (const e of c.model.edges.filter(edge => edge.el?.classList.contains('is-traversed'))) {
    if (e.from.kind === 'fork') for (const branch of e.from.outs.filter(work)) { lit(branch); branch.to.el?.classList.add('is-visited') }
    if (e.to.kind === 'join') for (const branch of e.to.ins.filter(work)) { lit(branch); branch.from.el?.classList.add('is-visited') }
  }
  // A step on one branch of parallel work lights its sibling branches the same way, so both read as running at once.
  for (const e of c.model.edges.filter(edge => edge.el?.classList.contains('is-current'))) {
    if (e.from.kind !== 'fork') continue
    for (const branch of e.from.outs.filter(work)) { branch.el?.classList.add('is-current'); branch.to.el?.classList.add('is-current') }
  }
}

/** Drops the step note a scenario left in the panel, once that scenario is no longer running. */
export function clearStepNote(chart: unknown) {
  (chart as Drawn | undefined)?.details?.querySelectorAll('.fs-details-step').forEach(note => note.remove())
}
