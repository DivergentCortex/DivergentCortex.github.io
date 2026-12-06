import { useState } from 'react'
import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import { isShowcaseLauncher, useLauncherInventory, type SessionRecord } from '../data/liveInventory'
import {
  previewLaunch, showcaseDefaultEffort, showcaseEfforts, showcaseInstructions, showcaseModes, showcaseProviders, showcaseStages,
} from '../data/showcaseLauncher'
import type { DialogStep, LaunchPlan, LaunchRun, Selection } from '../data/types'

const INITIAL: Selection = {
  launchMode: 'direct', project: null, agent: null, provider: null, model: '', effort: '',
  mode: '', cont: false, runtime: false, monitor: false, kitty: false, collab: false, debug: false, resume: '',
}

/** The showcase uses the Synapse roster and prepares a browser-local launch receipt. */
export function useLauncher() {
  const [sel, setSel] = useState<Selection>(INITIAL)
  const [dlg, setDlg] = useState<DialogStep>(null)
  const [fromCard, setFromCard] = useState(false)
  const [runOpen, setRunOpen] = useState(false)
  const [run, setRun] = useState<LaunchRun | null>(null)
  const { agents, projects, nameProject } = useLauncherInventory()
  const advisor = sel.launchMode === 'advisor'
  const advisorSeat = agents.find(seat => seat.role === 'advisor')
  const provider = isShowcaseLauncher ? showcaseProviders.find(row => row.provider_name === sel.provider) ?? null : null
  const projectAgents = agents.filter(seat => seat.project_path === sel.project && seat.role !== 'advisor')
  const chosenAgent = projectAgents.find(seat => seat.agent_id === sel.agent)
  const launchCount = isShowcaseLauncher
    ? advisor ? (advisorSeat ? 0 : 1) : sel.agent === 'roster' ? projectAgents.length : chosenAgent ? 1 : null
    : null
  const projectName = advisor ? 'MyelinDrite' : nameProject(sel.project)
  const agentName = advisor ? 'Fleet advisor' : chosenAgent?.name_agent ?? chosenAgent?.display_name ?? chosenAgent?.agent_id
  const ready = Boolean(isShowcaseLauncher && launchCount && provider?.models.includes(sel.model))
  const plan: LaunchPlan | null = isShowcaseLauncher && (advisor || sel.project) ? {
    ...showcaseInstructions,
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
      provider: name, model: advisor ? choice.advisor_default_model : choice.agent_default_model,
      effort: choice.effort_supported ? showcaseDefaultEffort : '', mode: showcaseModes[0],
      runtime: false, debug: false, resume: '',
    })
    setDlg(null)
  }

  function resumeSession(session: SessionRecord) {
    const row = showcaseProviders.find(choice => choice.provider_name === session.provider)
    if (!isShowcaseLauncher || !row || !session.project_path || !session.agent_id) return
    const seat = agents.find(item => item.agent_id === session.agent_id && item.project_path === session.project_path && item.role !== 'advisor')
    if (!seat) return
    setSel({
      ...INITIAL, project: session.project_path, agent: session.agent_id, provider: row.provider_name,
      model: row.agent_default_model, effort: row.effort_supported ? showcaseDefaultEffort : '',
      mode: showcaseModes[0], resume: session.provider_session_id,
    })
  }

  function launch() {
    if (!ready || !provider || !projectName) return
    const subject = sel.agent === 'roster' ? 'Project roster' : agentName
    const detail = [subject, projectName, sel.model, sel.effort, sel.mode, sel.resume ? 'Resume session' : 'New session']
      .filter(Boolean).join(' · ')
    setRun(previewLaunch({
      kind: advisor ? 'advisor' : 'specialist',
      project: projectName,
      provider: provider.provider_name,
      detail,
    }))
    setRunOpen(true)
  }

  return {
    sel, update, dlg, setDlg, fromCard, setFromCard, runOpen, setRunOpen, setMode, launchAdvisor,
    projectName, agentName, projectAgents, projects,
    running: false, run, provider, plan, launchCount, advisor, ready, refusal,
    showcase: isShowcaseLauncher,
    providers: isShowcaseLauncher ? showcaseProviders : [],
    efforts: isShowcaseLauncher ? showcaseEfforts : [],
    modes: isShowcaseLauncher ? showcaseModes : [],
    launch, pickProject, pickAgent, pickProvider, resumeSession,
  }
}

export type Launcher = ReturnType<typeof useLauncher>
