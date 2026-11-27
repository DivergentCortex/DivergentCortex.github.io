import { useCallback, useMemo, useState } from 'react'
import { launcher, launcherExample } from '../data/launcherData'
import type { AgentChoice, DialogStep, LaunchPlan, LaunchRun, ProviderRow, Selection } from '../data/types'

const STEP_ORDER = ['project', 'agent', 'provider'] as const

/** With the fleet advisor online the launch section opens on a specialist; without one it opens on the advisor. */
const INITIAL: Selection = {
  launchMode: launcher.fleet_advisor ? 'direct' : 'advisor', project: launcher.fleet_advisor ? null : 'myelindrite',
  agent: launcher.fleet_advisor ? null : launcher.fleet_advisor_key, provider: null, model: '', effort: 'medium',
  mode: 'default', cont: false, runtime: false, monitor: false, kitty: false, collab: false, debug: false, resume: '',
}

function planFor(sel: Selection): LaunchPlan | null {
  return sel.project ? launcherExample.plans[sel.project] ?? null : null
}

/** An agent the project does not offer falls back to its roster, or to nothing. */
function resolveAgent(sel: Selection): string | null {
  if (sel.launchMode === 'advisor') return launcher.fleet_advisor_key
  const plan = planFor(sel)
  if (!sel.agent || !plan) return sel.agent
  if (plan.agent_choices.some(choice => choice.agent_choice === sel.agent)) return sel.agent
  return plan.project_roster_count ? 'roster' : null
}

export function providerByName(name: string | null): ProviderRow | null {
  return launcher.providers.find(p => p.provider_name === name) ?? null
}

/** A model that does not belong to the chosen provider falls back to that provider's default model. */
function resolveModel(sel: Selection): string {
  const p = providerByName(sel.provider)
  if (!p) return ''
  if (sel.model && p.models.includes(sel.model)) return sel.model
  return sel.launchMode === 'advisor' ? p.advisor_default_model : p.agent_default_model
}

/** The launch run the endpoint serves. The showcase has no launch endpoint, so there is never a run to follow; the panels read this one value. */
function servedRun(): LaunchRun | null {
  return null
}

export function useLauncher() {
  const [sel, setSel] = useState<Selection>(INITIAL)
  const [dlg, setDlg] = useState<DialogStep>(null)
  const [fromCard, setFromCard] = useState(false)
  const [runOpen, setRunOpen] = useState(false)

  const update = useCallback((patch: Partial<Selection>) => {
    setSel(prev => {
      const next = { ...prev, ...patch }
      return { ...next, agent: resolveAgent(next), model: resolveModel(next) }
    })
  }, [])

  const provider = providerByName(sel.provider)
  const choices = useMemo(() => planFor(sel), [sel])
  const advisor = sel.launchMode === 'advisor'
  const choice: AgentChoice | null = !advisor && choices && sel.agent ? choices.agent_choices.find(c => c.agent_choice === sel.agent) ?? null : null
  const plan = advisor ? launcherExample.advisor_plan : choices
  const launchCount: number | null = advisor ? 1 : (choice?.launch_agent_count ?? null)
  const refusal = sel.runtime && sel.provider !== 'claude' && sel.provider
    ? `-Runtime is valid only with -Provider 'claude'; refusing dispatch for '${sel.provider}'` : ''
  const ready = !!(sel.project && sel.agent && sel.provider)
  const run = servedRun()
  const running = false

  const startLaunch = useCallback(() => setRunOpen(true), [])

  const launch = useCallback(() => {
    if (!ready || refusal) return
    startLaunch()
  }, [ready, refusal, startLaunch])

  function setMode(mode: 'advisor' | 'direct') {
    if (mode === 'advisor') {
      update({ launchMode: 'advisor', project: 'myelindrite', agent: launcher.fleet_advisor_key })
      setDlg(null)
    } else {
      update({ launchMode: 'direct', project: null, agent: null })
      setDlg('project')
    }
  }

  function launchAdvisor() {
    setMode('advisor')
    setDlg('provider')
    setFromCard(true)
  }

  function pickProvider(name: string, extra: Partial<Selection> = {}) {
    const p = providerByName(name)
    update({ provider: name, model: p ? (advisor ? p.advisor_default_model : p.agent_default_model) : '', effort: 'medium',
      runtime: name === 'claude' ? sel.runtime : false, ...extra })
  }

  function pick(step: Exclude<DialogStep, null>, value: string) {
    if (step === 'provider') {
      pickProvider(value)
      setDlg(fromCard ? 'model' : null)
      return
    }
    if (step === 'model') {
      const go = fromCard
      update({ model: value })
      setDlg(null)
      setFromCard(false)
      if (go) startLaunch()
      return
    }
    const after = { ...sel, [step]: value }
    update({ [step]: value })
    setDlg(STEP_ORDER.slice(STEP_ORDER.indexOf(step) + 1).find(key => !after[key]) ?? null)
  }

  function resumeSession(row: { project_slug: string; agent_key: string; provider_name: string; seat_id: string }) {
    const p = providerByName(row.provider_name)
    update({ launchMode: 'direct', project: row.project_slug, agent: row.agent_key, provider: row.provider_name,
      model: p ? p.agent_default_model : '', effort: 'medium', resume: row.seat_id, cont: false, runtime: false })
  }

  return {
    sel, update, dlg, setDlg, fromCard, setFromCard, running, runOpen, setRunOpen, run, provider, plan, choice, launchCount,
    advisor, ready, refusal, launch, setMode, launchAdvisor, pickProvider, pick, resumeSession,
  }
}

export type Launcher = ReturnType<typeof useLauncher>
