import { useState, type CSSProperties } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { flushSync } from 'react-dom'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import { OverviewModal } from '../../../../foundation/frontend/src/core/components/OverviewModal'
import { Button } from '../../../../foundation/frontend/src/core/components/Button'
import { ErrorBoundary } from '../../../../foundation/frontend/src/core/components/ErrorBoundary'
import { RadioGroup } from '../../../../foundation/frontend/src/core/components/FormControls'
import { StatusIcon } from '../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { BalancedCardGrid, BalancedCardGridItem } from '../../../../foundation/frontend/src/core/layout/BalancedCardGrid'
import { activityTone, statusIconKey } from './format/stateTone'
import site from '../../../config/site.json'
import { showcasePageConfig } from './data/showcaseData'
import { readPrimaryView, viewingLabel } from './data/postApi'
import type { ThreadMessage } from './threads/ThreadMessages'
import { ThreadsPanel } from './threads/ThreadsPanel'
import { useThreadSelection } from './threads/useThreadSelection'
import { RespondDialog } from './threads/RespondDialog'
import { useRespondDialog } from './threads/useRespondDialog'
import { messageViewKey, readCopyProjection, readMessageViews } from './data/messageViews'
import { readThreadTopics } from './data/threadTopics'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { FleetBoard, type AgentRow } from './boards/FleetBoard'
import { readActiveProjects, type ProjectRow } from './data/activeProjects'
import type { FleetScope } from './boards/fleetFilter'
import { readOnlineRoster, readRosterViews } from './data/rosterViews'
import { PerformanceBoard } from './boards/PerformanceBoard'
import { SystemBoard } from './boards/SystemBoard'
import { ProjectLanes } from './boards/ProjectLanes'
import { AdvisorSubtitle, AdvisorView } from './popouts/AdvisorView'
import { readAdvisorMeta } from './popouts/readers/advisorReader'
import { RoadmapView } from './popouts/RoadmapView'
import { CardHelpButton } from './help/CardHelp'
import { SettingsBoard } from './boards/SettingsBoard'
import { UnservedNotice } from '../../../../foundation/frontend/src/core/components/UnservedNotice'
import { RequestsTabs, RequestsView, requestsFootNote, type RequestsTab } from './popouts/RequestsView'
import { PopoutFoot } from './popouts/PopoutFoot'
import { ProviderName } from '../../../../foundation/frontend/src/core/components/ProviderName'
import { Pressable } from '../../../../foundation/frontend/src/core/components/Pressable'
import { PageHeader } from '../../../../foundation/frontend/src/core/components/PageHeader'

const roster = readOnlineRoster()
const rosterViews = readRosterViews()
/** The captured projects, in served list order; null when the capture does not carry the project list. The buttons, the lanes and the composer read it. */
const servedProjects = readActiveProjects()
/** The served fleet health of the capture's primary read. */
const health = readPrimaryView<{ health_status?: { overall?: string } }>('fleet', 'health')?.health_status?.overall
/** The served services of the capture's primary read; null when the capture holds none. */
const services = readPrimaryView<Parameters<typeof SystemBoard>[0]>('fleet', 'services')?.services ?? null
const NO_PROJECTS: readonly ProjectRow[] = []
const projects = servedProjects ?? NO_PROJECTS
const NO_MESSAGES: readonly ThreadMessage[] = []
const copyProjection = readCopyProjection()
const threadViews = readMessageViews()
const topics = readThreadTopics().topics?.topics ?? []
const pages = site.pages.filter(page => page.door === 'synapse')
const doors = site.portal.doors

function initialModal(): string | null {
  const params = new URLSearchParams(window.location.search)
  const target = params.get('open') ?? params.get('p')
  if (!target || target === 'watch') return null
  return pages.some(page => page.id === target) ? target : null
}

function Action({ children, onClick, disabled = false, indicator = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; indicator?: boolean }) {
  return <Button variant="secondary" size="small" onClick={onClick} disabled={disabled}>{indicator && <span className="cortex-tone--ok" aria-hidden="true">●</span>}{children}</Button>
}

export function SynapseWorkspace() {
  const [modal, setModal] = useState<string | null>(initialModal)
  const [requestsTab, setRequestsTab] = useState<RequestsTab>('req')
  const [project_path, setProjectPath] = useState<string | null>(null)
  const [task, setTask] = useState<TaskRow | null>(null)
  const [view, setView] = useState<'stream' | 'lanes'>('stream')
  const [fleetScope, setFleetScope] = useState<FleetScope | null>(null)
  const [fleetAgent, setFleetAgent] = useState<AgentRow | null>(null)
  const threads = useThreadSelection(copyProjection)
  const dialog = useRespondDialog()
  const shown = threadViews[messageViewKey(threads.filter, threads.order, project_path, threads.topic)]
  function closeOverview() { setModal(null); setTask(null) }
  function openPage(id: string) {
    if (id === 'watch') { setModal(null); return }
    if (id === 'fleet') { setFleetScope(null); setFleetAgent(null) }
    setTask(null)
    setModal(id)
  }
  function openProjectFleet(scope: FleetScope, agent: AgentRow | null) {
    setFleetScope(scope)
    setFleetAgent(agent)
    setModal('fleet')
  }
  const tray = <div className="cortex-tray">
    {health && <RecessedWell tone={(health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</RecessedWell>}
    <RadioGroup segmented label="Board view" options={[{ value: 'stream', label: 'One list' }, { value: 'lanes', label: 'By project' }]} value={view} onValueChange={next => setView(next === 'lanes' ? 'lanes' : 'stream')} />
    <Button variant="secondary" size="small" aria-label="Steer" onClick={event => dialog.steer(project_path, event.currentTarget)}>Steer</Button>
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')} indicator>Advisor</Action>
    <Action disabled>Pause</Action>
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} sitePages={site.pages} currentDoor="synapse" currentPage={modal ?? "watch"} homeHref={site.home} homeDoor={site.home_door} tray={tray} onPage={openPage}>
      <div className="cortex-site-workspace">
        <PageHeader title={pages.find(page => page.id === 'watch')?.title ?? showcasePageConfig.popouts.meta.watch.title} description={showcasePageConfig.popouts.meta.watch.subtitle} />
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" aria-label="Project scope">
            <div className="cortex-watch-projects__bar">
              <Button variant="secondary" size="small" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All projects</Button>
              <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{viewingLabel(project_path)}</span>
            </div>
            <BalancedCardGrid>{projects.map(project => <BalancedCardGridItem key={project.project_path} size="compact"><div className="cortex-watch-project"
              data-selected={project_path === project.project_path}
              style={{ '--project-color': project.project_color } as CSSProperties}>
              <Pressable className="cortex-watch-project__select" aria-pressed={project_path === project.project_path} title={project.project_path}
                onClick={() => setProjectPath(project.project_path)}>
                <span className="cortex-watch-project__swatch" aria-hidden="true" />
                <span className="cortex-watch-project__name">{project.display_name}</span>
              </Pressable>
              <span className="cortex-watch-project__states">{project.group_counts.map(({ activity_group, count }) => <RecessedWell key={activity_group}
                className={count === 0 ? 'cortex-watch-project__state cortex-watch-project__state--none' : 'cortex-watch-project__state'}
                tone={count === 0 ? 'quiet' : activityTone(activity_group)} statusIcon={statusIconKey(activity_group)}
                ariaLabel={`${activity_group} agents in ${project.display_name}: ${count}`} title={`${activity_group} agents: ${count}`}
                onClick={() => openProjectFleet({ project_path: project.project_path, activity: 'all' }, null)}><span className="cortex-watch-stat__number">{count}</span><span className="cortex-watch-project__state-label">{activity_group}</span></RecessedWell>)}</span>
              {project.agents.length > 0 && <ul className="cortex-watch-project__agents" aria-label={`Agents in ${project.display_name}`}>{project.agents.map(agent => { const icon = statusIconKey(agent.activity_group); return <li key={agent.agent_id}><Pressable className="cortex-watch-project__agent" data-group={agent.activity_group ?? undefined} title={`${agent.agent_id}: ${agent.activity_group ?? 'not reported'}`} aria-label={`Open ${agent.agent_id} in Fleet`} onClick={() => openProjectFleet({ project_path: project.project_path, activity: 'all' }, agent)}>{icon && <StatusIcon status={icon} />}<ProviderName provider={agent.model_provider}>{agent.name_agent ?? agent.agent_id}</ProviderName></Pressable></li> })}</ul>}
            </div></BalancedCardGridItem>)}</BalancedCardGrid>
          </nav>
          {servedProjects === null && <p className="cortex-overview__empty" role="status">The project list is not supplied by this capture, so no project buttons can be shown.</p>}
          {servedProjects?.length === 0 && <p className="cortex-overview__empty" role="status">The capture holds no per-project read for a listed project.</p>}
        </header>
        {view === 'stream' ? <ThreadsPanel title="Threads" label="Threads" views={threadViews} selection={threads} project_path={project_path} handoffMessages={shown?.items ?? NO_MESSAGES}
          openFleet={() => openPage('fleet')} onRespond={dialog.respond} /> : <ProjectLanes projects={project_path === null ? projects : projects.filter(project => project.project_path === project_path)} rosterViews={rosterViews} messageViews={threadViews}
          onRespond={dialog.respond} onOpen={path => { setProjectPath(path); setView('stream') }} onOpenAgent={(path, agent) => openProjectFleet({ project_path: path, activity: 'all' }, agent)} />}
      </div>
      {dialog.request && <RespondDialog key={dialog.request.sequence} request={dialog.request} returnFocus={dialog.returnFocus} projects={servedProjects} onClose={dialog.close}
        canShowTopic={(path, topic) => threadViews[messageViewKey('all', threads.order, path, topic)] !== undefined}
        onShowTopic={(path, topic, draft) => {
          // The topic chip must exist before the dialog closes, because focus moves to it.
          flushSync(() => { setProjectPath(path); threads.setFilter('all'); threads.setTopic(topic); setView('stream') })
          dialog.leave(dialog.request?.source?.message_id ?? null, draft, document.querySelector<HTMLElement>('.cortex-threads__topic-chip'))
        }} />}
      {modal !== null && <OverviewModal<{ id: string }> open view={modal === 'advisor' ? 'advisor' : undefined}
        onClose={closeOverview}
        title={modal === 'advisor' ? readAdvisorMeta().title : pages.find(page => page.id === modal)?.title ?? modal}
        subtitle={modal === 'advisor' ? <AdvisorSubtitle /> : modal === 'roadmap' ? <CardHelpButton entryKey="roadmap_overview" /> : modal === 'requests' ? <>{showcasePageConfig.popouts.meta.requests.subtitle} <CardHelpButton entryKey="requests_overview" /></> : modal === 'performance' ? <>{showcasePageConfig.popouts.meta.performance.subtitle} <CardHelpButton entryKey="perf_overview" /></> : modal === 'system' ? <>{showcasePageConfig.popouts.meta.system.subtitle} <CardHelpButton entryKey="system_overview" /></> : modal === 'fleet' ? <CardHelpButton entryKey="fleet_overview" /> : modal === 'settings' ? <CardHelpButton entryKey="settings_overview" /> : undefined}
        filters={modal === 'requests' ? <RequestsTabs tab={requestsTab} onTab={setRequestsTab} /> : undefined}
        footer={modal === 'requests' ? <PopoutFoot note={requestsFootNote(requestsTab)} /> : null}
        body={<ErrorBoundary key={modal} title="This view could not render">
          <>
        {modal === 'tasks' && <TaskBoard initialTask={task} onClose={closeOverview} />}
        {modal === 'fleet' && <FleetBoard roster={roster} rosterViews={rosterViews} scope={fleetScope} initialAgent={fleetAgent} onClearScope={() => setFleetScope(null)} onOpenTask={item => { setTask(item); setModal('tasks') }} onClose={closeOverview} />}
        {modal === 'performance' && <PerformanceBoard />}
        {modal === 'system' && (services === null ? <UnservedNotice>UNSERVED: GET /api/synapse/fleet?view=services is not captured.</UnservedNotice> : <SystemBoard services={services} />)}
        {modal === 'advisor' && <AdvisorView projects={projects} topics={topics} openFleet={() => openPage('fleet')} />}
        {modal === 'roadmap' && <RoadmapView />}
        {modal === 'requests' && <RequestsView tab={requestsTab} />}
        {modal === 'settings' && <SettingsBoard />}
        {!['tasks', 'fleet', 'performance', 'system', 'advisor', 'roadmap', 'requests', 'settings'].includes(modal) && <UnservedNotice>UNSERVED: this page has no captured read in this showcase, so nothing is shown.</UnservedNotice>}
          </></ErrorBoundary>} />}
    </SiteShell>
  )
}
