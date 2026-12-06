import { useCallback, useEffect, useState } from 'react'
import { logError } from '@modules/tslogger/browser'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { readModalView } from '@/core/runtime/modalHistory'
import '@/core/components/Lanes.css'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SiteShell } from '@/core/layout/SiteShell'
import { OverviewModal } from '@/core/components/OverviewModal'
import { Dialog } from '@/core/components/Dialog'
import { Button } from '@/core/components/Button'
import { ErrorBoundary } from '@/core/components/ErrorBoundary'
import { RadioGroup } from '@/core/components/FormControls'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import site from '../../config/site.json'
import { synapsePages } from './pages'
import { ThreadsPanel } from './threads/ThreadsPanel'
import { useThreadSelection } from './threads/useThreadSelection'
import { RespondDialog } from './threads/RespondDialog'
import { useRespondDialog } from './threads/useRespondDialog'
import { useSynapseResponse } from './data/liveApi'
import { useMessages } from './data/messageViews'
import { SystemMessagesButton, type ThreadFilter } from './threads/ThreadControls'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { FleetBoard, type AgentRow } from './boards/FleetBoard'
import { useActiveProjects, type ProjectRow } from './data/activeProjects'
import type { FleetScope } from './boards/fleetFilter'
import { PerformanceBoard } from './boards/PerformanceBoard'
import { SystemBoard } from './boards/SystemBoard'
import { ProjectLanes } from './boards/ProjectLanes'
import { PlexusProjectCard } from './boards/PlexusProjectCard'
import { AdvisorSubtitle, AdvisorView } from './popouts/AdvisorView'
import { RoadmapView } from './popouts/RoadmapView'
import { CardHelpButton } from './help/CardHelp'
import { SettingsBoard } from './boards/SettingsBoard'
import { OperatorSessionIndicator } from './boards/OperatorSession'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { Loader } from '@/core/loading/Loader'
import { RequestsTabs, RequestsView, requestsFootNote, type RequestsTab } from './popouts/RequestsView'
import { PopoutFoot } from './popouts/PopoutFoot'
import { PageHeader } from '@/core/components/PageHeader'
import { WalkthroughCallout } from './controls/WalkthroughCallout'
import { ShowcaseWalkthrough } from './controls/ShowcaseWalkthrough'
import walkthrough from './config/walkthrough.json'
import './controls/ShowcaseWalkthrough.css'

const NO_PROJECTS: readonly ProjectRow[] = []
const pages = synapsePages
const doors = site.portal.doors
const overviewHistoryKey = 'synapse.overview'

interface OverviewEntry {
  page: string
  scope?: FleetScope | null
  agent?: AgentRow | null
  task?: TaskRow
}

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
  const healthRead = useLiveResponse<{ ok: boolean; health_status?: { overall?: string | null } }>('/upstream/synapse/api/synapse/fleet?view=health', 5000)
  useEffect(() => {
    if (healthRead.error) logError(healthRead.error, { source: 'SynapseWorkspace health' })
    else if (healthRead.data?.ok === false) logError(new Error('Synapse health read failed'), { source: 'SynapseWorkspace health' })
  }, [healthRead.error, healthRead.data])
  const health = healthRead.isError || !healthRead.data?.ok ? null : healthRead.data.health_status?.overall ?? null
  const [tourRequested] = useState(() => Boolean(import.meta.env.VITE_SHOWCASE && new URLSearchParams(window.location.search).has('tour')))
  const [overview, setOverview] = useState<OverviewEntry[]>(() => {
    if (tourRequested) return []
    const saved = readModalView(overviewHistoryKey)
    if (Array.isArray(saved) && saved.length > 0 && saved.every(id => id !== 'watch' && pages.some(page => page.id === id))) {
      return saved.map(page => ({ page }))
    }
    const page = initialModal()
    return page ? [{ page }] : []
  })
  const modal = overview.at(-1)?.page ?? null
  const [tourIntroOpen, setTourIntroOpen] = useState(tourRequested)
  const [tourIndex, setTourIndex] = useState<number | null>(null)
  const [tourPlaying, setTourPlaying] = useState(false)
  const [showNextUpdate, setShowNextUpdate] = useState(false)
  const [showDemonstration, setShowDemonstration] = useState(false)
  const [cueComplete, setCueComplete] = useState(false)
  const [cueUnavailable, setCueUnavailable] = useState(false)
  const onCueDemonstrated = useCallback(() => setCueComplete(true), [])
  const tourStep = tourIndex === null ? null : walkthrough.steps[tourIndex]
  const lastTourStep = tourIndex === walkthrough.steps.length - 1
  const goToTourStep = useCallback((index: number) => {
    const step = walkthrough.steps[index]
    if (!step) return
    setTourIndex(index)
    setShowNextUpdate(false)
    setShowDemonstration(false)
    setCueComplete(false)
    setCueUnavailable(false)
    setScopePath(walkthrough.project_path)
    setView('stream')
    setThreadPage(1)
    setThreadFilter('all')
    setShowSystemMessages(true)
    setOverview(step.page === 'watch' ? [] : [{
      page: step.page, scope: step.page === 'fleet' ? { project_path: walkthrough.project_path, activity: 'all' } : null,
    }])
  }, [])
  function exitTour() {
    setTourPlaying(false)
    setTourIndex(null)
  }
  useEffect(() => {
    if (tourIndex === null || !tourPlaying || cueComplete) return
    const timeout = window.setTimeout(() => {
      setTourPlaying(false)
      setCueUnavailable(true)
    }, walkthrough.target_timeout_ms)
    return () => window.clearTimeout(timeout)
  }, [tourIndex, tourPlaying, cueComplete])
  useEffect(() => {
    if (tourIndex === null || !tourPlaying || !cueComplete) return
    const update = window.setTimeout(() => setShowNextUpdate(true), walkthrough.step_interval_ms / 2)
    const timeout = window.setTimeout(() => {
      if (lastTourStep) setTourPlaying(false)
      else goToTourStep(tourIndex + 1)
    }, walkthrough.step_interval_ms)
    return () => { window.clearTimeout(update); window.clearTimeout(timeout) }
  }, [tourIndex, tourPlaying, cueComplete, lastTourStep, goToTourStep])
  const tourTaskId = tourStep?.task_id
  const tourTask = useSynapseResponse<{ task: TaskRow }>('tasks', 'detail',
    { project_path: walkthrough.project_path, task_id: tourTaskId }, tourTaskId !== undefined)
  const { data: incidentThread } = useMessages(walkthrough.project_path, 'all', tourIndex !== null)
  const updateIds = tourStep?.activity_ids ?? []
  const updateId = showNextUpdate ? updateIds.at(-1) : updateIds[0]
  const update = incidentThread?.items.find(row => row.message_id === updateId)
  const tour = tourIndex !== null && tourStep && (
    <ShowcaseWalkthrough title={tourStep.title} hint={tourStep.hint} step={tourIndex + 1} total={walkthrough.steps.length}
      cueTitle={tourStep.cue.title} narration={cueComplete && tourStep.cue.after ? tourStep.cue.after : tourStep.cue.before}
      completed={cueComplete} unavailable={cueUnavailable}
      activity={update ? { sender: update.sender_display_name ?? update.sender_id ?? 'Synapse', title: update.topic ?? '' } : null} first={tourIndex === 0} last={lastTourStep}
      playing={tourPlaying} onToggle={() => { setCueUnavailable(false); setTourPlaying(value => !value) }}
      canDemonstrate={tourStep.cue.activate} onDemonstrate={() => { setCueUnavailable(false); setTourPlaying(false); setShowDemonstration(true) }}
      onPrevious={() => { setTourPlaying(false); goToTourStep(tourIndex - 1) }}
      onNext={() => { setTourPlaying(false); goToTourStep(tourIndex + 1) }} onExit={exitTour} />
  )
  const [requestsTab, setRequestsTab] = useState<RequestsTab>('req')
  const [project_path, setScopePath] = useState<string | null>(null)
  const [view, setView] = useState<'stream' | 'lanes'>('stream')
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>('all')
  const [threadPage, setThreadPage] = useState(1)
  const [showSystemMessages, setShowSystemMessages] = useState(false)
  const toggleSystemMessages = () => setShowSystemMessages(show => !show)
  const projectRead = useActiveProjects()
  const servedProjects = projectRead.rows
  const projects = servedProjects ?? NO_PROJECTS
  const projectLabel = projectRead.data?.projects.find(project => project.project_path === project_path)?.display_name ?? project_path
  const replayUntil = tourStep && project_path === walkthrough.project_path ? updateId : undefined
  const { data: shown, pending: threadsPending, error: threadsError } = useMessages(project_path, threadFilter, view === 'stream', threadPage, replayUntil)
  const threads = useThreadSelection(shown?.copy_projection ?? null, threadFilter, nextFilter => {
    setThreadFilter(nextFilter)
    setThreadPage(1)
  })
  const dialog = useRespondDialog()
  function setProjectPath(path: string | null) {
    setTourPlaying(false)
    setScopePath(path)
    setThreadPage(1)
  }
  useEffect(() => {
    if (modal !== null) return
    function clearClosedOverviewLink() {
      if (window.location.pathname !== '/synapse' || !initialModal()) return
      const url = new URL(window.location.href)
      url.searchParams.delete('open')
      url.searchParams.delete('p')
      window.history.replaceState(window.history.state, '', url)
    }
    clearClosedOverviewLink()
    const lifecycle = new AbortController()
    window.addEventListener('popstate', clearClosedOverviewLink, { signal: lifecycle.signal })
    return () => lifecycle.abort()
  }, [modal])

  function closeOverview() { exitTour(); setOverview(previous => previous.slice(0, -1)) }
  function openTask(task: TaskRow) { setTourPlaying(false); setOverview(previous => [...previous, { page: 'tasks', task }]) }
  function openPage(id: string) {
    exitTour()
    if (id === 'watch') { setOverview([]); return }
    setOverview(previous => previous.at(-1)?.page === id ? previous : [...previous, { page: id }])
  }
  function openProjectFleet(scope: FleetScope, agent: AgentRow | null) {
    setOverview(previous => [...previous, { page: 'fleet', scope, agent }])
  }
  const tray = <div className="cortex-tray">
    {health ? <RecessedWell tone={(health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</RecessedWell> : <RecessedWell>{healthRead.isPending ? 'loading' : 'health unavailable'}</RecessedWell>}
    <RadioGroup segmented label="Board view" options={[{ value: 'stream', label: 'One list' }, { value: 'lanes', label: 'By project' }]} value={view} onValueChange={next => setView(next === 'lanes' ? 'lanes' : 'stream')} />
    <Button variant="secondary" size="small" aria-label="Steer" onClick={event => dialog.steer(project_path, event.currentTarget)}>Steer</Button>
    {view === 'lanes' && <Button variant="primary" size="small" onClick={event => dialog.compose(project_path, event.currentTarget)}>New message</Button>}
    {view === 'lanes' && <SystemMessagesButton show={showSystemMessages} onToggle={toggleSystemMessages} />}
    {import.meta.env.VITE_SHOWCASE && tourIndex === null && <Action onClick={() => setTourIntroOpen(true)}>Walkthrough</Action>}
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')} indicator>Advisor</Action>
    <Action disabled>Pause</Action>
    <OperatorSessionIndicator onOpen={() => openPage('settings')} />
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door} currentDoor="synapse" currentPage={modal ?? "watch"} tray={tray} workspaceScroll="panel" onPage={openPage}>
      <div className="cortex-plexus-layout">
        <PageHeader inline inset title={pages.find(page => page.id === 'watch')?.title ?? 'Plexus'} description="Fleet operations · Active projects, agent status, and live threads." />
        {modal === null && tour}
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" aria-label="Project scope">
            <div className="cortex-watch-projects__bar">
              <Button variant="secondary" size="small" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All projects</Button>
              <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{projectLabel ? `Viewing ${projectLabel}` : 'Viewing all projects'}</span>
            </div>
            <BalancedCardGrid>{projects.map(project => (
              <BalancedCardGridItem key={project.project_path} size="dense">
                <PlexusProjectCard project={project} selected={project_path === project.project_path} onSelect={setProjectPath}
                  onOpenGroup={(path, activity) => openProjectFleet({ project_path: path, activity }, null)}
                  onOpenAgent={(path, agent) => openProjectFleet({ project_path: path, activity: 'all' }, agent)} />
              </BalancedCardGridItem>
            ))}</BalancedCardGrid>
          </nav>
          {projectRead.pending && <Loader />}
          {projectRead.error && <UnservedNotice>{projectRead.error}</UnservedNotice>}
          {servedProjects?.length === 0 && <p className="cortex-overview__empty" role="status">Synapse returned no projects with active agents.</p>}
        </header>
        {view === 'stream' ? <ThreadsPanel title="Threads" label="Threads" view={shown} pending={threadsPending} error={threadsError} selection={threads}
          page={threadPage} onPage={setThreadPage} showSystemMessages={showSystemMessages} onToggleSystemMessages={toggleSystemMessages}
          openFleet={() => openPage('fleet')} onCompose={opener => dialog.compose(project_path, opener)} onRespond={dialog.respond} /> : <ProjectLanes projects={project_path === null ? projects : projects.filter(project => project.project_path === project_path)} showSystemMessages={showSystemMessages}
          onRespond={dialog.respond} onOpen={path => { setProjectPath(path); setView('stream') }} onOpenAgent={(path, agent) => openProjectFleet({ project_path: path, activity: 'all' }, agent)} />}
      </div>
      {dialog.request && <RespondDialog key={dialog.request.sequence} request={dialog.request} returnFocus={dialog.returnFocus}
        projects={dialog.request.mode === 'new' ? servedProjects : projectRead.data?.projects ?? null}
        activeProject={projectRead.data?.active_project ?? null} onClose={dialog.close} />}
      {modal !== null && <OverviewModal<{ id: string }> open historyDepth={overview.length} view={modal === 'advisor' ? 'advisor' : undefined}
        historyView={{ key: overviewHistoryKey, value: overview.map(entry => entry.page) }}
        onClose={closeOverview}
        title={pages.find(page => page.id === modal)?.title ?? modal}
        subtitle={modal === 'advisor' ? <AdvisorSubtitle /> : modal === 'roadmap' ? <CardHelpButton entryKey="roadmap_overview" /> : modal === 'requests' ? <>Fleet-wide <CardHelpButton entryKey="requests_overview" /></> : modal === 'performance' ? <>{import.meta.env.VITE_SHOWCASE ? 'Demo agents · Most resolved tasks first' : 'Coding specialists · Fewest output tokens per resolved task first'} <CardHelpButton entryKey="perf_overview" /></> : modal === 'system' ? <>Health and services <CardHelpButton entryKey="system_overview" /></> : modal === 'fleet' ? <CardHelpButton entryKey="fleet_overview" /> : modal === 'settings' ? <CardHelpButton entryKey="settings_overview" /> : undefined}
        filters={modal === 'requests' ? <RequestsTabs tab={requestsTab} onTab={setRequestsTab} /> : undefined}
        footer={modal === 'requests' ? <PopoutFoot note={requestsFootNote(requestsTab)} /> : null}
        body={<>{tour}{overview.map(({ page, scope, agent, task }, index) => (
          <div key={`${index}:${page}`} data-overview-pane hidden={index !== overview.length - 1}
            onPointerDownCapture={() => { if (tourPlaying) setTourPlaying(false) }}
            onKeyDownCapture={() => { if (tourPlaying) setTourPlaying(false) }}>
            <ErrorBoundary title="This view could not render">
              {page === 'tasks' && (task || tourTaskId === undefined
                ? <TaskBoard initialTask={task ?? null} onExit={closeOverview} />
                : tourTask.data ? <TaskBoard key={tourTaskId} initialTask={tourTask.data.task} onExit={closeOverview} />
                : tourTask.error ? <UnservedNotice>{tourTask.error}</UnservedNotice> : <Loader />)}
              {page === 'fleet' && <FleetBoard projects={projectRead.data?.projects ?? NO_PROJECTS} scope={scope ?? null}
                initialAgent={agent} onClearScope={() => setOverview(entries => entries.map((entry, position) => position === index ? { ...entry, scope: null } : entry))}
                onOpenTask={openTask} />}
              {page === 'performance' && <PerformanceBoard />}
              {page === 'system' && <SystemBoard />}
              {page === 'advisor' && <AdvisorView openFleet={() => openPage('fleet')} />}
              {page === 'roadmap' && <RoadmapView initialProject={tourStep ? walkthrough.project_path : null} />}
              {page === 'requests' && <RequestsView tab={requestsTab} onOpenTask={openTask} />}
              {page === 'settings' && <SettingsBoard />}
            </ErrorBoundary>
          </div>
        ))}</>} />}
      {import.meta.env.VITE_SHOWCASE && <Dialog open={tourIntroOpen} onClose={() => setTourIntroOpen(false)}
        title={walkthrough.intro.title} description={walkthrough.intro.description} className="synapse-walkthrough-intro" focusPanel>
        <p>{walkthrough.intro.guidance}</p>
        <Button variant="primary" onClick={() => {
          setTourIntroOpen(false)
          goToTourStep(0)
          setTourPlaying(true)
        }}>{walkthrough.intro.start_label}</Button>
      </Dialog>}
      {tourStep && <WalkthroughCallout key={tourIndex} cue={tourStep.cue}
        demonstrate={showDemonstration || tourPlaying} delayMs={showDemonstration ? 0 : walkthrough.action_delay_ms} onDemonstrated={onCueDemonstrated} />}
    </SiteShell>
  )
}
