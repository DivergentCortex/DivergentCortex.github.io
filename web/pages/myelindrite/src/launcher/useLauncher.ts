import { useCallback, useEffect, useMemo, useState } from 'react'
import { launcher, launcherExample } from '../data/launcherData'
import type { AgentChoice, DialogStep, LaunchPlan, LaunchRun, ProviderRow, Selection } from '../data/types'

const STEP_ORDER = ['project', 'agent', 'provider'] as const
const REPLAY_MS = 560

const INITIAL: Selection = {
  launchMode: 'advisor', project: 'myelindrite', agent: launcher.fleet_advisor_key, provider: null, model: '', effort: 'medium',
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

export function useLauncher() {
  const [sel, setSel] = useState<Selection>(INITIAL)
  const [dlg, setDlg] = useState<DialogStep>(null)
  const [fromCard, setFromCard] = useState(false)
  const [running, setRunning] = useState(false)
  const [runOpen, setRunOpen] = useState(false)
  const [runKind, setRunKind] = useState<'advisor' | 'specialist'>('advisor')
  const [runStep, setRunStep] = useState(-1)

  const update = useCallback((patch: Partial<Selection>) => {
    setRunStep(-1)
    setSel(prev => {
      const next = { ...prev, ...patch }
      return { ...next, agent: resolveAgent(next) }
    })
  }, [])

  const provider = providerByName(sel.provider)
  const choices = useMemo(() => planFor(sel), [sel])
  const advisor = sel.launchMode === 'advisor'
  const choice: AgentChoice | null = !advisor && choices && sel.agent ? choices.agent_choices.find(c => c.agent_choice === sel.agent) ?? null : null
  const plan = advisor ? launcherExample.advisor_plan : choices
  const launchCount = advisor ? 1 : choice?.launch_agent_count ?? 0
  const refusal = sel.runtime && sel.provider !== 'claude' && sel.provider
    ? `-Runtime is valid only with -Provider 'claude'; refusing dispatch for '${sel.provider}'` : ''
  const ready = !!(sel.project && sel.agent && sel.provider)
  const runs = launcherExample.launch_runs[runKind]
  const run: LaunchRun | null = runStep >= 0 ? runs[runStep] ?? null : null

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setRunStep(step => {
        const next = step + 1
        if (next >= runs.length - 1) {
          window.clearInterval(timer)
          setRunning(false)
        }
        return Math.min(next, runs.length - 1)
      })
    }, REPLAY_MS)
    return () => window.clearInterval(timer)
  }, [running, runs])

  useEffect(() => {
    if (running || !run || run.launch_kind !== 'advisor' || run.launch_state !== 'complete') return
    setSel(prev => ({ ...prev, launchMode: 'direct', project: null, agent: null, resume: '',
      model: providerByName(prev.provider)?.agent_default_model ?? prev.model }))
  }, [running, run])

  const startLaunch = useCallback((forKind: 'advisor' | 'specialist') => {
    setRunKind(forKind)
    setRunStep(0)
    setRunning(true)
    setRunOpen(true)
  }, [])

  const launch = useCallback(() => {
    if (running || !ready || refusal) return
    startLaunch(advisor ? 'advisor' : 'specialist')
  }, [running, ready, refusal, advisor, startLaunch])

  function setMode(mode: 'advisor' | 'direct') {
    if (running) return
    if (mode === 'advisor') {
      update({ launchMode: 'advisor', project: 'myelindrite', agent: launcher.fleet_advisor_key })
      setDlg(null)
    } else {
      update({ launchMode: 'direct', project: null, agent: null })
      setDlg('project')
    }
  }

  function launchAdvisor() {
    if (running) return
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
      if (go) startLaunch('advisor')
      return
    }
    const after = { ...sel, [step]: value }
    update({ [step]: value })
    setDlg(STEP_ORDER.slice(STEP_ORDER.indexOf(step) + 1).find(key => !after[key]) ?? null)
  }

  function resumeSession(row: { project_slug: string; agent_key: string; provider_name: string; seat_id: string }) {
    if (running) return
    update({ launchMode: 'direct', project: row.project_slug, agent: row.agent_key, provider: row.provider_name, resume: row.seat_id, cont: false, runtime: false })
  }

  return {
    sel, update, dlg, setDlg, fromCard, setFromCard, running, runOpen, setRunOpen, run, provider, plan, choice, launchCount,
    advisor, ready, refusal, launch, setMode, launchAdvisor, pickProvider, pick, resumeSession,
  }
}

export type Launcher = ReturnType<typeof useLauncher>
