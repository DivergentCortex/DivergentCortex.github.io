import { useEffect, useState } from 'react'
import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import { isShowcaseLauncher, useLauncherInventory, type SessionRecord } from '../data/liveInventory'
import {
  launchOptions, finishPreviewStage, showcaseAgents, stageMilliseconds, previewLaunch,
  showcaseDefaultEffort, showcaseEfforts, showcaseInstructions, showcaseModes, showcaseProviders, showcaseStages,
} from '../data/showcaseLauncher'
import type { DialogStep, LaunchPlan, LaunchRun, Selection } from '../data/types'

interface PreviewSession extends SessionRecord {
  selection: Selection
  name: string
  resumed: boolean
}

const INITIAL: Selection = {
  launchMode: 'direct', project: null, agent: null, provider: null, model: '', effort: '',
  mode: '', wsl: false, cont: false, runtime: false, monitor: false, kitty: false, collab: false, debug: false, resume: '',
}

/** The showcase uses the Synapse roster and prepares a browser-local launch receipt. */
export function useLauncher() {
  const [sel, setSel] = useState<Selection>(INITIAL)
  const [dlg, setDlg] = useState<DialogStep>(null)
  const [fromCard, setFromCard] = useState(false)
  const [runOpen, setRunOpen] = useState(false)
  const [run, setRun] = useState<LaunchRun | null>(null)
  const [sessions, setSessions] = useState<PreviewSession[]>([])
  const running = run?.launch_state === 'running'
  useEffect(() => {
    if (!run || !running) return
    const timer = window.setTimeout(() => {
      const next = finishPreviewStage(run)
      setRun(next)
      if (next.launch_state !== 'complete' || !sel.agent) return
      const sessionId = sel.resume || crypto.randomUUID()
      const started = new Date().toLocaleString()
      const name = showcaseAgents.find(agent => agent.agent_id === sel.agent)?.name_agent ?? sel.agent
      setSessions(previous => [{
        provider_session_id: sessionId, agent_id: sel.agent, project_path: sel.project,
        provider: sel.provider, started_at_local: started, ended_at_local: null,
        attribution_state: 'demo', selection: sel, name, resumed: Boolean(sel.resume || sel.cont),
      }, ...previous.filter(item => item.provider_session_id !== sessionId)])
    }, stageMilliseconds)
    return () => window.clearTimeout(timer)
  }, [run, running, sel])

  const { agents, projects, nameProject } = useLauncherInventory()
  const advisor = sel.launchMode === 'advisor'
  const advisorSeat = agents.find(seat => seat.role === 'advisor')
  const provider = isShowcaseLauncher ? showcaseProviders.find(row => row.provider_name === sel.provider) ?? null : null
  const projectAgents = showcaseAgents.filter(seat => isShowcaseLauncher && seat.project_path === sel.project)
  const chosenAgent = projectAgents.find(seat => seat.agent_id === sel.agent)
  const launchCount = isShowcaseLauncher
    ? advisor ? (advisorSeat ? 0 : 1) : sel.agent === 'roster' ? projectAgents.length : chosenAgent ? 1 : null
    : null
  const projectName = advisor ? 'MyelinDrite' : nameProject(sel.project)
  const agentName = advisor ? 'Fleet advisor' : chosenAgent?.name_agent
  const ready = Boolean(isShowcaseLauncher && launchCount && provider?.models.includes(sel.model))
  const plan: LaunchPlan | null = isShowcaseLauncher && (advisor || sel.project) ? {
    ...showcaseInstructions(chosenAgent?.brief),
    launch_stages: showcaseStages,
    agent_choices: [],
    agent_choices_count: projectAgents.length,
    agent_choice_groups: [],
    project_roster_count: projectAgents.length,
  } : null
  const refusal = isShowcaseLauncher
    ? advisor && advisorSeat ? 'The demo fleet already has an advisor.' : ready ? '' : 'Choose the launch settings to preview the plan.'
    : LAUNCHER_UNAVAILABLE

  function update(patch: Partial<Selection>) {
    setSel(previous => ({ ...previous, ...patch }))
  }

  function setMode(launchMode: Selection['launchMode']) {
    setSel({ ...INITIAL, launchMode })
    setDlg(launchMode === 'direct' ? 'project' : null)
  }

  function launchAdvisor() {
    setMode('advisor')
    setDlg('provider')
    setFromCard(true)
  }

  function pickProject(project: string) {
    update({ project, agent: null, resume: '' })
    setDlg('agent')
  }

  function pickAgent(agent: string) {
    update({ agent, resume: '' })
    setDlg('provider')
  }

  function pickProvider(name: string) {
    const choice = showcaseProviders.find(row => row.provider_name === name)
    if (!choice) return
    update({
      provider: name, model: advisor || chosenAgent?.role === 'advisor' ? choice.advisor_default_model : choice.agent_default_model,
      effort: choice.effort_supported ? showcaseDefaultEffort : '', mode: showcaseModes[0],
      runtime: false, debug: false, resume: '',
    })
    setDlg(null)
  }

  function canResume(session: SessionRecord) {
    return Boolean(isShowcaseLauncher && showcaseProviders.some(row => row.provider_name === session.provider)
      && showcaseAgents.some(item => item.agent_id === session.agent_id && item.project_path === session.project_path))
  }

  function resumeSession(session: SessionRecord) {
    const row = showcaseProviders.find(choice => choice.provider_name === session.provider)
    if (!row || !canResume(session)) return
    const saved = sessions.find(item => item.provider_session_id === session.provider_session_id)
    if (saved) {
      setSel({ ...saved.selection, resume: session.provider_session_id })
      return
    }
    setSel({
      ...INITIAL, project: session.project_path, agent: session.agent_id, provider: row.provider_name,
      model: showcaseAgents.find(agent => agent.agent_id === session.agent_id)?.role === 'advisor' ? row.advisor_default_model : row.agent_default_model, effort: row.effort_supported ? showcaseDefaultEffort : '',
      mode: showcaseModes[0], resume: session.provider_session_id,
    })
  }

  function launch() {
    if (!ready || !provider || !projectName) {
      if (isShowcaseLauncher) setDlg(!sel.project ? 'project' : !sel.agent ? 'agent' : 'provider')
      return
    }
    const subject = sel.agent === 'roster' ? 'Project roster' : agentName
    const options = launchOptions.filter(option => option.key !== 'cont' && sel[option.key]).map(option => option.label)
    const session = sel.resume ? 'Resume session' : sel.cont ? 'Continue session' : 'New session'
    const detail = [subject, projectName, sel.model, sel.runtime ? '' : sel.effort, sel.mode, session, ...options]
      .filter(Boolean).join(' · ')
    setRun(previewLaunch({
      kind: advisor || chosenAgent?.role === 'advisor' ? 'advisor' : 'specialist',
      project: projectName,
      provider: provider.provider_name,
      detail, assignment: chosenAgent?.brief,
    }))
    setRunOpen(true)
  }

  return {
    sel, update, dlg, setDlg, fromCard, setFromCard, runOpen, setRunOpen, setMode, launchAdvisor,
    projectName, agentName, projectAgents, projects,
    catalog: showcaseAgents, sessions, running, run, provider, plan, launchCount, advisor, ready, refusal,
    showcase: isShowcaseLauncher,
    providers: isShowcaseLauncher ? showcaseProviders : [],
    efforts: isShowcaseLauncher ? showcaseEfforts : [],
    modes: isShowcaseLauncher ? showcaseModes : [],
    restorePreview(snapshot: { sel: Selection; dlg: DialogStep; run: LaunchRun | null; runOpen: boolean; sessions: PreviewSession[] }) {
      setSessions(snapshot.sessions)
      setSel(snapshot.sel)
      setDlg(snapshot.dlg)
      setRun(snapshot.run)
      setRunOpen(snapshot.runOpen)
    },
    canResume, launch, pickProject, pickAgent, pickProvider, resumeSession,
  }
}

export type Launcher = ReturnType<typeof useLauncher>
