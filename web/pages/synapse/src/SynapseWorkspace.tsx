import { useState, type CSSProperties } from 'react'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import { OverviewModal } from '../../../../foundation/frontend/src/core/components/OverviewModal'
import { Button } from '../../../../foundation/frontend/src/core/components/Button'
import { ErrorBoundary } from '../../../../foundation/frontend/src/core/components/ErrorBoundary'
import { RadioGroup } from '../../../../foundation/frontend/src/core/components/FormControls'
import { StatusIcon } from '../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import site from '../../../config/site.json'
import { showcaseCaptures, showcasePageConfig } from './data/showcaseData'
import type { ThreadMessageResponse } from './threads/ThreadMessages'
import { ThreadsPanel } from './threads/ThreadsPanel'
import { useThreadSelection } from './threads/useThreadSelection'
import { readCopyProjection, readMessageViews } from './data/messageViews'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { FleetBoard } from './boards/FleetBoard'
import type { FleetScope } from './boards/fleetFilter'
import { readAgentDetails, onlineProjectPaths, onlineRosterViews, readOnlineRoster } from './data/rosterViews'
import { projectColor } from './threads/threadAppearance'
import { PerformanceBoard } from './boards/PerformanceBoard'
import { SystemBoard } from './boards/SystemBoard'
import { ProjectLanes } from './boards/ProjectLanes'
import { AdvisorView } from './popouts/AdvisorView'
import { readAdvisor, readAdvisorMeta } from './popouts/readers/advisorReader'
import { RoadmapFoot, RoadmapView } from './popouts/RoadmapView'
import { RequestsTabs, RequestsView, requestsFootNote, type RequestsTab } from './popouts/RequestsView'
import { PopoutFoot } from './popouts/PopoutFoot'
import './SynapseWorkspace.css'

interface ProjectRow { project_path: string; display_name: string | null; project_color?: string; active_agents: number | null; demo_status?: Partial<Record<'working' | 'stalled' | 'idle', number>> | null }
const NOT_REPORTED = String.fromCodePoint(0x2014)
const projectLabel = (project_path: string) => project_path.split('/').pop() ?? project_path
const watchBarLabels = showcasePageConfig.strings.fleet.watch_bar
const roster = readOnlineRoster(showcaseCaptures)
const projectRows = (showcaseCaptures.projects.list as { projects: ProjectRow[] }).projects
const projectNames = new Map(projectRows.map(project => [project.project_path, project.display_name] as const))
const rosterViews = onlineRosterViews(roster, projectNames)
const agentDetails = readAgentDetails(showcaseCaptures)
const projects: ProjectRow[] = onlineProjectPaths(roster).map(project_path => {
  const served = projectRows.find(project => project.project_path === project_path)
  return {
    project_path,
    display_name: served?.display_name ?? null,
    project_color: served?.project_color ?? projectColor(project_path.split('/').pop() ?? project_path),
    active_agents: served?.active_agents ?? null,
    demo_status: served?.demo_status ?? null,
  }
})
const messageResponse = showcaseCaptures.messages.messages as ThreadMessageResponse
const copyProjection = readCopyProjection(showcaseCaptures)
const threadViews = readMessageViews(showcaseCaptures)
const topics = (showcaseCaptures.messages.topics as { topics: { project_path: string; topic: string; last_used_at: string | null }[] }).topics
const pages = site.pages.filter(page => page.door === 'synapse')
const doors = site.portal.doors

function initialModal(): string | null {
  const params = new URLSearchParams(window.location.search)
  const target = params.get('open') ?? params.get('p')
  if (!target || target === 'watch') return null
  return pages.some(page => page.id === target) ? target : null
}

function Action({ children, onClick, disabled = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <Button variant="secondary" size="small" onClick={onClick} disabled={disabled}>{children}</Button>
}

export function SynapseWorkspace() {
  const [modal, setModal] = useState<string | null>(initialModal)
  const [requestsTab, setRequestsTab] = useState<RequestsTab>('req')
  const [project_path, setProjectPath] = useState<string | null>(null)
  const [task, setTask] = useState<TaskRow | null>(null)
  const [view, setView] = useState<'stream' | 'lanes'>('stream')
  const [fleetScope, setFleetScope] = useState<FleetScope | null>(null)
  const threads = useThreadSelection(copyProjection)
  function openPage(id: string) {
    if (id === 'watch') { setModal(null); return }
    if (id === 'fleet') setFleetScope(null)
    setTask(null)
    setModal(id)
  }
  const health = (showcaseCaptures.fleet.health as { health_status?: { overall?: string } }).health_status?.overall
  const tray = <div className="synapse-tray">
    {health && <span className={'cortex-badge cortex-tone--' + (health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</span>}
    <RadioGroup segmented label="Board view" options={[{ value: 'stream', label: 'One list' }, { value: 'lanes', label: 'By project' }]} value={view} onValueChange={next => setView(next === 'lanes' ? 'lanes' : 'stream')} />
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')}>Advisor</Action>
    <Action disabled>Pause</Action>
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} sitePages={site.pages} currentDoor="synapse" currentPage={modal ?? "watch"} homeHref={site.home} tray={tray} onPage={openPage}>
      <div className="synapse-workspace">
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" aria-label="Project scope">
            <Button variant="secondary" size="small" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All projects</Button>
            {projects.map(project => <div key={project.project_path} className="cortex-watch-project"
              data-selected={project_path === project.project_path}
              style={{ '--project-color': project.project_color } as CSSProperties}>
              <button className="cortex-watch-project__select" type="button" aria-pressed={project_path === project.project_path} title={project.project_path}
                onClick={() => setProjectPath(project.project_path)}>
                <span className="cortex-watch-project__swatch" aria-hidden="true" />
                <span className="cortex-watch-project__name">{project.display_name ?? projectLabel(project.project_path)}</span>
              </button>
              <span className="cortex-watch-project__states">{(['working', 'stalled', 'idle'] as const).map(status => { const label = watchBarLabels[status]; return <button key={status} type="button" className="cortex-watch-project__state" data-tone={status === 'working' ? 'ok' : status === 'stalled' ? 'warning' : 'quiet'} aria-label={`${label} agents in ${project.display_name ?? projectLabel(project.project_path)}`} title={`${label} agents: ${project.demo_status?.[status] ?? 'not supplied'}`} onClick={() => { setFleetScope({ project_path: project.project_path, activity: status }); setModal('fleet') }}><StatusIcon status={status} /><span className="cortex-watch-stat__number">{project.demo_status?.[status] ?? NOT_REPORTED}</span><span className="cortex-watch-project__state-label">{label}</span></button> })}</span>
            </div>)}
          </nav>
          <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{project_path === null ? 'Viewing all threads' : project_path}</span>
        </header>
        {view === 'stream' ? <ThreadsPanel title="Threads" label="Threads" views={threadViews} selection={threads} project_path={project_path} handoffMessages={messageResponse.items}
          projects={projects} topics={topics} openFleet={() => openPage('fleet')} onShowProject={setProjectPath} /> : <ProjectLanes projects={project_path === null ? projects : projects.filter(project => project.project_path === project_path)} rosterViews={rosterViews} messageViews={threadViews} onOpen={path => { setProjectPath(path); setView('stream') }} />}
      </div>
      {modal !== null && <OverviewModal<{ id: string }> open view={modal === 'advisor' ? 'advisor' : undefined}
        onClose={() => { setModal(null); setTask(null) }}
        title={modal === 'advisor' ? readAdvisorMeta().title : pages.find(page => page.id === modal)?.title ?? modal}
        subtitle={modal === 'advisor' ? <><span className="cortex-badge cortex-tone--ok">● {readAdvisor().seat.status}</span> {readAdvisorMeta().subtitle}</> : modal === 'roadmap' ? NOT_REPORTED : modal === 'requests' ? showcasePageConfig.popouts.meta.requests.subtitle : modal === 'performance' ? showcasePageConfig.popouts.meta.performance.subtitle : modal === 'system' ? showcasePageConfig.popouts.meta.system.subtitle : undefined}
        filters={modal === 'requests' ? <RequestsTabs tab={requestsTab} onTab={setRequestsTab} /> : undefined}
        footer={modal === 'roadmap' ? <RoadmapFoot /> : modal === 'requests' ? <PopoutFoot note={requestsFootNote(requestsTab)} /> : null}
        body={<ErrorBoundary key={modal} title="This view could not render">
          <>
        {modal === 'tasks' && <TaskBoard initialTask={task} />}
        {modal === 'fleet' && <FleetBoard rosterViews={rosterViews} details={agentDetails} scope={fleetScope} onClearScope={() => setFleetScope(null)} onOpenTask={item => { setTask(item); setModal('tasks') }} />}
        {modal === 'performance' && <PerformanceBoard items={(showcaseCaptures.agents.scoreboard as Parameters<typeof PerformanceBoard>[0] extends { items: infer T } ? { items: T } : never).items} cards={showcasePageConfig.popouts.perf_cards} />}
        {modal === 'system' && <SystemBoard services={(showcaseCaptures.fleet.services as Parameters<typeof SystemBoard>[0]).services} />}
        {modal === 'advisor' && <AdvisorView projects={projects} topics={topics} openFleet={() => openPage('fleet')} />}
        {modal === 'roadmap' && <RoadmapView />}
        {modal === 'requests' && <RequestsView tab={requestsTab} />}
        {!['tasks', 'fleet', 'performance', 'system', 'advisor', 'roadmap', 'requests'].includes(modal) && <p className="cortex-overview__empty">This view is being connected.</p>}
          </></ErrorBoundary>} />}
    </SiteShell>
  )
}
