import { useEffect, useRef, useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import type { FlowStormApi, FlowStormChart, FlowStormControls, FlowStormOptions, FlowStormPresentation } from './flow-storm/flow-storm.js'
// The engine draws its controls with Foundation's button and segmented-control styles.
import '@/core/components/Button.css'
import '@/core/components/FormControls.css'
import './flow-storm/flow-storm.css'
// ELK ships as a prebuilt UMD bundle; it is served as is and loaded with a script tag.
import elkUrl from './flow-storm/vendor/elk.bundled.js?url'

/** A config object, or a loader so a large config is fetched only with its article. */
export type FlowStormSource = object | (() => Promise<{ default: object } | object>)

export type FlowStormFigureProps = {
  config: FlowStormSource
  /** expanded fills the available width; compact sits beside prose. */
  presentation?: Exclude<FlowStormPresentation, 'standalone'>
  controls?: false | FlowStormControls
  /** false leaves out the chart's "Read this flow as text" list. */
  outline?: false
  /** Link to the chart's own page for exploring a large diagram. */
  expandHref?: string
  expandLabel?: string
  /** Opens a workflow a step's details link to. Return false to let the chart load it in place. */
  openWorkflow?: FlowStormOptions['openWorkflow']
  /** Called once the chart is drawn, with the chart, so the page can drive it. */
  onRender?: (chart: FlowStormChart) => void
  /** Called after the chart selects a step and fills its details panel. */
  onSelect?: (node: unknown, chart: FlowStormChart) => void
}

let engine: Promise<FlowStormApi> | undefined

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('The chart layout engine did not load.'))
    document.head.append(script)
  })
}

/** One engine for every chart on the site, loaded on first use. ELK comes
 * first so the engine finds it and uses the layered layout. */
export function loadEngine(): Promise<FlowStormApi> {
  engine ??= (window.ELK ? Promise.resolve() : loadScript(elkUrl))
    .then(() => import('./flow-storm/flow-storm-icons.js'))
    .then(() => import('./flow-storm/flow-storm.js'))
    .then(() => {
      if (!window.FlowStorm) throw new Error('The Flow Storm engine did not load.')
      return window.FlowStorm
    })
  engine.catch(() => { engine = undefined })
  return engine
}

async function loadSource(source: FlowStormSource): Promise<object> {
  if (typeof source !== 'function') return source
  const loaded = await source()
  return 'default' in loaded ? loaded.default : loaded
}

/**
 * Mounts a Flow Storm chart in React. The chart sizes itself to this element,
 * keeps its details dock beside the drawing when there is room and under it
 * when there is not, and is destroyed on unmount.
 */
export function FlowStormFigure({ config, presentation = 'expanded', controls, outline, expandHref, expandLabel, openWorkflow, onRender, onSelect }: FlowStormFigureProps) {
  const workflowHandler = useRef(openWorkflow)
  workflowHandler.current = openWorkflow
  const renderHandler = useRef(onRender)
  renderHandler.current = onRender
  const selectHandler = useRef(onSelect)
  selectHandler.current = onSelect
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'error'; detail?: string }>({ status: 'loading' })
  const controlsKey = JSON.stringify(controls ?? null)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let chart: FlowStormChart | undefined
    let cancelled = false
    setState({ status: 'loading' })
    Promise.all([loadEngine(), loadSource(config)])
      .then(async ([api, chartConfig]) => {
        await api.ready()
        if (cancelled) return
        chart = api.render(element, chartConfig, {
          presentation,
          controls: JSON.parse(controlsKey) ?? undefined,
          ...(outline === false && { outline }),
          expandHref,
          expandLabel,
          openWorkflow: (src, link) => workflowHandler.current ? workflowHandler.current(src, link) : false,
          onRender: drawn => renderHandler.current?.(drawn),
          onSelect: (node, drawn) => selectHandler.current?.(node, drawn),
        })
        setState({ status: 'ready' })
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', detail: error instanceof Error ? error.message : String(error) })
      })
    return () => {
      cancelled = true
      chart?.destroy()
    }
  }, [config, presentation, controlsKey, outline, expandHref, expandLabel])

  return <div className="cortex-flow-storm">
    {state.status !== 'ready' && <ContentState status={state.status} detail={state.detail} />}
    <div ref={host} />
  </div>
}
