import { useState } from 'react'
import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import type { AdvisorPlan, DialogStep, LaunchPlan, LaunchRun, ProviderRow, Selection } from '../data/types'

const INITIAL: Selection = {
  launchMode: 'direct', project: null, agent: null, provider: null, model: '', effort: '',
  mode: '', cont: false, runtime: false, monitor: false, kitty: false, collab: false, debug: false, resume: '',
}

/** Keep local controls usable while the provider-owned launch actions are unavailable. */
export function useLauncher() {
  const [sel, setSel] = useState<Selection>(INITIAL)
  const [dlg, setDlg] = useState<DialogStep>(null)
  const [fromCard, setFromCard] = useState(false)
  const [runOpen, setRunOpen] = useState(false)

  function update(patch: Partial<Selection>) {
    setSel(previous => ({ ...previous, ...patch }))
  }

  function setMode(launchMode: 'advisor' | 'direct') {
    setSel({ ...INITIAL, launchMode })
    setDlg(launchMode === 'direct' ? 'project' : null)
  }

  function launchAdvisor() {
    setMode('advisor')
    setDlg('provider')
    setFromCard(true)
  }

  return {
    sel, update, dlg, setDlg, fromCard, setFromCard, runOpen, setRunOpen, setMode, launchAdvisor,
    running: false,
    run: null as LaunchRun | null,
    provider: null as ProviderRow | null,
    plan: null as LaunchPlan | AdvisorPlan | null,
    launchCount: null as number | null,
    advisor: sel.launchMode === 'advisor',
    ready: false,
    refusal: LAUNCHER_UNAVAILABLE,
    launch: () => setRunOpen(true),
    pickProject: (project: string) => { update({ project, agent: null }); setDlg('agent') },
  }
}

export type Launcher = ReturnType<typeof useLauncher>
