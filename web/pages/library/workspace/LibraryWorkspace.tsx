import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { Select } from '@/core/components/FormControls'
import { ControlRow } from '@/core/layout/Workspace'
import { FlowStormFigure, loadEngine } from '../FlowStormFigure'
import type { FlowStormChart } from '../flow-storm/flow-storm.js'
import { appendContext, clearStepNote, markParallel, type PanelConfig } from './chartPanel'
import { FlowReference } from './FlowReference'
import { referenceModel, type ReferenceModel } from './flowReference.js'
import { focusConfig } from './focusConfig'
import './LibraryWorkspace.css'

/** The technical references the showcase build reads from the configs (see vite.showcase.config.mts). */
declare const __LIBRARY_REFERENCE__: Record<string, ReferenceModel> | undefined
const builtReference = (file: string) => typeof __LIBRARY_REFERENCE__ === 'undefined' ? undefined : __LIBRARY_REFERENCE__[file]

/** The element id of a product's folded technical reference, for controls that open it. */
export const REFERENCE_ID = 'technical-reference'

/* The engine's own scenario strip and playback keys are replaced by the selector below. */
const ENGINE_CONTROLS = { scenarios: false, playback: false } as const

/* Scenario playback stays off the public page until every scenario has been watched end
   to end; ?scenarios shows it for that review. */
const SCENARIOS_READY = true
const showScenarios = () => SCENARIOS_READY || new URLSearchParams(window.location.search).has('scenarios')
/** `?scenario=N` opens on that scenario (counted from 1), so a link can point at one. */
const startScenario = (count: number) => {
  if (typeof window === 'undefined') return 0
  const n = Number(new URLSearchParams(window.location.search).get('scenario')) - 1
  return Number.isInteger(n) && n >= 0 && n < count ? n : 0
}

type Scenario = { label: string; description?: string; narrative?: string; steps: readonly unknown[] }
type Driven = FlowStormChart & {
  useScenario(index: number): void
  step(delta: number): void
  restart(): void
  playing?: boolean
  stepIndex?: number
}

export type Workflow = {
  id: string
  label: string
  /** Initial step for this workflow. */
  select?: string
  /** Domains of the product config this workflow shows; none means the whole map. */
  domains?: readonly string[]
  /** Other chart files whose links open this workflow instead. */
  replaces?: readonly string[]
}

export type WorkspaceSpec = {
  config: string
  workflows: readonly Workflow[]
}

/* Product configs load with their article, so the Library index stays light. */
const configs = import.meta.glob<{ default: object }>('../flow-storm/configs/*.json')

function useProductConfig(file: string) {
  const [config, setConfig] = useState<object>()
  const [error, setError] = useState<string>()
  useEffect(() => {
    const load = configs[`../flow-storm/configs/${file}`]
    if (!load) { setError(`No Flow Storm config named ${file}.`); return }
    let live = true
    load().then(module => { if (live) setConfig(module.default) }).catch((e: unknown) => setError(String(e)))
    return () => { live = false }
  }, [file])
  return { config, error }
}

function workflowFromUrl(workflows: readonly Workflow[]) {
  if (typeof window === 'undefined') return workflows[0].id
  const id = new URLSearchParams(window.location.search).get('workflow')
  return workflows.find(w => w.id === id)?.id ?? workflows[0].id
}

/** One Flow Storm workspace for a product: its workflows as tabs over the product's one config.
    A page that carries the technical reference turns the chart's own text outline off. */
export function LibraryWorkspace({ spec, label, outline }: { spec: WorkspaceSpec; label: string; outline?: false }) {
  const { config, error } = useProductConfig(spec.config)
  const [current, setCurrent] = useState(() => workflowFromUrl(spec.workflows))
  const [select, setSelect] = useState<string>()
  const workflow = spec.workflows.find(w => w.id === current) ?? spec.workflows[0]
  const focused = useMemo(() => config && focusConfig(config, workflow.domains, select ?? workflow.select), [config, workflow, select])
  const panel = config as PanelConfig | undefined
  const intro = workflow.domains?.length ? panel?.domains?.[workflow.domains[0]]?.detail?.body : undefined
  const scenarios = ((focused as { scenarios?: Scenario[] } | undefined)?.scenarios ?? [])
  const chart = useRef<Driven | undefined>(undefined)
  const [scenario, setScenario] = useState(() => startScenario(scenarios.length))
  const [play, setPlay] = useState({ step: -1, playing: false })
  const [scenariosShown] = useState(showScenarios)

  const sync = useCallback(() => {
    const c = chart.current
    if (c) setPlay({ step: c.stepIndex ?? -1, playing: !!c.playing })
  }, [])
  useEffect(() => {
    if (!play.playing) return
    const timer = window.setInterval(sync, 400)
    return () => window.clearInterval(timer)
  }, [play.playing, sync])
  useEffect(() => { setScenario(startScenario(scenarios.length)); setPlay({ step: -1, playing: false }) }, [focused, scenarios.length])

  function open(id: string, step?: string) {
    setSelect(step)
    setCurrent(id)
    const url = new URL(window.location.href)
    if (id === spec.workflows[0].id) url.searchParams.delete('workflow')
    else url.searchParams.set('workflow', id)
    window.history.replaceState(window.history.state, '', url)
  }

  function openWorkflow(src: string, link: { select?: string }) {
    const file = src.split(/[?#]/)[0].split('/').pop() ?? ''
    const target = spec.workflows.find(w => w.replaces?.includes(file))
    if (!target) return false
    open(target.id, link.select)
    return true
  }

  function choose(index: number) {
    setScenario(index)
    chart.current?.useScenario(index)
    clearStepNote(chart.current)
    sync()
  }
  function act(run: (c: Driven) => void) {
    const c = chart.current
    if (!c) return
    run(c)
    sync()
  }

  const active = scenarios[scenario]
  return <section className="cortex-library-workspace" aria-label={`${label} engineering workspace`}>
    <div className="fs-tabs" role="tablist" aria-label="Workflows">
      {spec.workflows.map(w => <button key={w.id} type="button" role="tab" className="fs-tab"
        id={`workflow-tab-${w.id}`} aria-selected={w.id === workflow.id} tabIndex={w.id === workflow.id ? 0 : -1}
        onClick={() => open(w.id)}
        onKeyDown={event => {
          const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
          if (!step) return
          event.preventDefault()
          const list = spec.workflows
          const next = list[(list.indexOf(w) + step + list.length) % list.length]
          open(next.id)
          document.getElementById(`workflow-tab-${next.id}`)?.focus()
        }}>{w.label}</button>)}
    </div>
    <div role="tabpanel" aria-labelledby={`workflow-tab-${workflow.id}`} className="cortex-library-workspace__panel">
      {intro && <p className="cortex-library-workspace__intro">{intro}</p>}
      {scenariosShown && active && <div className="cortex-library-scenario">
        <Select label="Scenario" compact value={String(scenario)} onValueChange={value => choose(Number(value))}
          options={scenarios.map((s, i) => ({ value: String(i), label: s.label }))} />
        {active.description && <p className="cortex-library-scenario__description">{active.description}</p>}
        <ControlRow>
          <Button size="small" onClick={() => act(c => c.playing ? c.pause() : c.play())}>
            {play.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{play.playing ? 'Pause' : play.step >= active.steps.length - 1 ? 'Play again' : play.step >= 0 ? 'Resume' : 'Play'}
          </Button>
          <Button size="small" variant="quiet" iconOnly aria-label="Previous step" onClick={() => act(c => c.step(-1))}><SkipBack aria-hidden="true" /></Button>
          <Button size="small" variant="quiet" iconOnly aria-label="Next step" onClick={() => act(c => c.step(1))}><SkipForward aria-hidden="true" /></Button>
          <Button size="small" variant="quiet" iconOnly aria-label="Start over" onClick={() => act(c => { c.restart(); clearStepNote(c) })}><RotateCcw aria-hidden="true" /></Button>
          <span className="cortex-library-scenario__count" aria-live="polite">{play.step >= 0 ? `Step ${play.step + 1} of ${active.steps.length}` : `${active.steps.length} steps`}</span>
        </ControlRow>
      </div>}
      {error ? <p role="alert">{error}</p> : focused && <FlowStormFigure config={focused} presentation="expanded" controls={ENGINE_CONTROLS} outline={outline}
        openWorkflow={openWorkflow}
        onRender={drawn => { chart.current = drawn as Driven; if (scenario) chart.current.useScenario(scenario) }}
        onSelect={(node, drawn) => {
          markParallel(drawn)
          if (panel) appendContext(node, drawn, panel, label, REFERENCE_ID)
          if (chart.current === drawn) sync()
        }} />}
    </div>
  </section>
}

/** The product config as a technical reference, folded under its summary until asked for.
    The showcase build supplies the model; elsewhere it is read once the engine is loaded. */
export function LibraryReference({ spec }: { spec: WorkspaceSpec }) {
  const built = builtReference(spec.config)
  const { config } = useProductConfig(spec.config)
  const [model, setModel] = useState(built)
  useEffect(() => {
    if (model || !config) return
    let live = true
    loadEngine().then(api => { if (live) setModel(referenceModel(config, { markdown: api.markdown })) })
    return () => { live = false }
  }, [config, model])
  useEffect(() => {
    if (!model) return
    function reveal() {
      if (!window.location.hash.startsWith('#ref-')) return
      const details = document.getElementById(REFERENCE_ID)
      if (details instanceof HTMLDetailsElement) details.open = true
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [model])
  return <details className="cortex-library-reference" id={REFERENCE_ID}>
    <summary>Technical reference</summary>
    {model ? <FlowReference model={model} lead="Complete engineering documentation, drawn from the same configuration as the workflows above." /> : <ContentState status="loading" />}
  </details>
}

/** Opens the folded technical reference and brings it into view. */
export function openReference() {
  const details = document.getElementById(REFERENCE_ID)
  if (!(details instanceof HTMLDetailsElement)) return
  details.open = true
  details.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}
