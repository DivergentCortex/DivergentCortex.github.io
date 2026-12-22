import { useEffect, useState } from 'react'
import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import { isShowcaseLauncher, useLauncherInventory, type SessionRecord } from '../data/liveInventory'
import {
  launchOptions, finishPreviewStage, showcaseAgents, stageMilliseconds, previewLaunch,
  showcaseDefaultEffort, showcaseEfforts, showcaseInstructions, showcaseModes, showcaseProviders, showcaseStages,
} from '../data/showcaseLauncher'
import type { DialogStep, LaunchPlan, LaunchRun, Selection } from '../data/types'

interface PreviewSession extends SessionRecord {
  agent_id: string
  project_path: string
  selection: Selection
  name_agent: string
  resumed: boolean
}

const INITIAL: Selection = {
  launchMode: 'direct', project: null, agent: null, provider: null, model: '', effort: '',
  mode: '', wsl: false, cont: false, runtime: false, monitor: false, kitty: false, collab: false, debug: false, resume: '',
}

/** The showcase uses the LinchMoot roster and prepares a browser-local launch receipt. */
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
      if (next.launch_state !== 'complete' || !sel.agent || !sel.project) return
      const sessionId = sel.resume || crypto.randomUUID()
      const started = new Date().toLocaleString()
      const name_agent = sel.agent
      const project_path = sel.project
      const seatId = [sel.project.split('/').at(-1), name_agent, 'i1', sel.provider].join('-')
      setSessions(previous => [{
        provider_session_id: sessionId, agent_id: seatId, project_path,
        provider: sel.provider, started_at_local: started, ended_at_local: null,
        attribution_state: 'demo', selection: sel, name_agent, resumed: Boolean(sel.resume || sel.cont),
      }, ...previous.filter(item => item.provider_session_id !== sessionId)])
    }, stageMilliseconds)
    return () => window.clearTimeout(timer)
  }, [run, running, sel])

  const { agents, projects, nameProject } = useLauncherInventory()
  const advisor = sel.launchMode === 'advisor'
  const advisorSeat = agents.find(seat => seat.role === 'advisor')
  const provider = isShowcaseLauncher ? showcaseProviders.find(row => row.provider_name === sel.provider) ?? null : null
  const catalog = isShowcaseLauncher ? showcaseAgents : []
  const chosenAgent = catalog.find(agent => agent.name_agent === sel.agent)
  const launchCount = isShowcaseLauncher
    ? advisor ? (advisorSeat ? 0 : 1) : sel.project && chosenAgent ? 1 : null
    : null
  const projectName = advisor ? 'MyelinDrite' : nameProject(sel.project)
  const agentName = advisor ? 'Fleet advisor' : chosenAgent?.name_agent
  const ready = Boolean(isShowcaseLauncher && launchCount && provider?.models.includes(sel.model))
  const plan: LaunchPlan | null = isShowcaseLauncher && (advisor || sel.project) ? {
    ...showcaseInstructions(chosenAgent?.brief),
    launch_stages: showcaseStages,
    agent_choices: [],
    agent_choices_count: catalog.length,
    agent_choice_groups: [],
    project_roster_count: agents.filter(seat => seat.project_path === sel.project).length,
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
    update({ project, resume: '' })
    setDlg(!sel.agent ? 'agent' : !sel.provider ? 'provider' : null)
  }

  function pickAgent(agent: string) {
    update({ agent, resume: '' })
    setDlg(sel.project ? 'provider' : 'project')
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
      && catalog.some(item => item.name_agent === session.name_agent)
      && projects.some(project => project.project_path === session.project_path))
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
      ...INITIAL, project: session.project_path, agent: session.name_agent ?? null, provider: row.provider_name,
      model: catalog.find(agent => agent.name_agent === session.name_agent)?.role === 'advisor' ? row.advisor_default_model : row.agent_default_model, effort: row.effort_supported ? showcaseDefaultEffort : '',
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
    projectName, agentName, projects,
    catalog, sessions, running, run, provider, plan, launchCount, advisor, ready, refusal,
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
