import { useEffect, useMemo, useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { FlowStormFigure, loadEngine } from '../FlowStormFigure'
import { referenceHtml } from './flowReference.js'
import { focusConfig } from './focusConfig'
import './LibraryWorkspace.css'

/* Scenario playback stays off the public page until every scenario follows real edges
   and has been watched end to end. */
const SCENARIOS_HIDDEN = { scenarios: false, playback: false } as const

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
  const id = new URLSearchParams(window.location.search).get('workflow')
  return workflows.find(w => w.id === id)?.id ?? workflows[0].id
}

/** One Flow Storm workspace for a product: its workflows as tabs over the product's one config. */
export function LibraryWorkspace({ spec, label }: { spec: WorkspaceSpec; label: string }) {
  const { config, error } = useProductConfig(spec.config)
  const [current, setCurrent] = useState(() => workflowFromUrl(spec.workflows))
  const [select, setSelect] = useState<string>()
  const workflow = spec.workflows.find(w => w.id === current) ?? spec.workflows[0]
  const focused = useMemo(() => config && focusConfig(config, workflow.domains, select ?? workflow.select), [config, workflow, select])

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
    <div role="tabpanel" aria-labelledby={`workflow-tab-${workflow.id}`}>
      {error ? <p role="alert">{error}</p> : focused && <FlowStormFigure config={focused} presentation="expanded" controls={SCENARIOS_HIDDEN} openWorkflow={openWorkflow} />}
    </div>
  </section>
}

/** The product config as a technical reference, folded under its summary until asked for. */
export function LibraryReference({ spec }: { spec: WorkspaceSpec }) {
  const { config } = useProductConfig(spec.config)
  const [html, setHtml] = useState<string>()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!config || !open || html) return
    let live = true
    loadEngine().then(api => { if (live) setHtml(referenceHtml(config, { markdown: api.markdown, headingLevel: 3 })) })
    return () => { live = false }
  }, [config, open, html])
  return <details className="cortex-library-reference" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Technical reference</summary>
    <p className="cortex-library-reference__lead">Complete engineering documentation, drawn from the same configuration as the workflows above.</p>
    {html ? <div className="cortex-library-reference__body" dangerouslySetInnerHTML={{ __html: html }} /> : open && <ContentState status="loading" />}
  </details>
}
