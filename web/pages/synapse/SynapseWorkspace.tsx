import { useCallback, useEffect, useMemo, useState } from 'react'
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
import visitorPages from '../../config/visitor-pages.json'
import { synapsePages } from './pages'
import { ThreadsPanel } from './threads/ThreadsPanel'
import { useThreadSelection } from './threads/useThreadSelection'
import { RespondDialog } from './threads/RespondDialog'
import { useRespondDialog } from './threads/useRespondDialog'
import { useMessages } from './data/messageViews'
import { SystemMessagesButton, type ThreadFilter } from './threads/ThreadControls'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { FleetBoard, type AgentRow } from './boards/FleetBoard'
import { useSynapseResponse } from './data/liveApi'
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
import type { TourCue } from './controls/tourTypes'
import { useTourAutoplay } from './controls/useTourAutoplay'
import { useReplayClock } from './controls/useReplayClock'
import { TOUR_STEP_COUNT, tourStepNumber } from './controls/tourOutline'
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

interface TourStop {
  key: string
  orientation: number | null
  profileReading: number
  tourIndex: number | null
  project: string | null
  overview: OverviewEntry[]
  arrival: boolean
  handoffId: number | null
  taskVerified: boolean
  analysisFinish: boolean
  storyStop: number | null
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
  const [playing, setPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [tourHistory, setTourHistory] = useState<{ stops: TourStop[]; index: number }>({ stops: [], index: -1 })
  const [tourSkipToken, setTourSkipToken] = useState(0)
  const [restoredOverview, setRestoredOverview] = useState(0)
  const [profileReading, setProfileReading] = useState(0)
  const [orientation, setOrientation] = useState<number | null>(null)
  const [analysisFinish, setAnalysisFinish] = useState(false)
  /** Which of the other stories the tour is showing after the threat investigation; null while it is not. */
  const [storyStop, setStoryStop] = useState<number | null>(null)
  const [taskVerified, setTaskVerified] = useState(false)
  const [tourIndex, setTourIndex] = useState<number | null>(null)
  const [arrival, setArrival] = useState(false)
  const [handoffId, setHandoffId] = useState<number | null>(null)
  const incidentTask = useSynapseResponse<{ task: TaskRow }>('tasks', 'detail', {
    task_id: walkthrough.task_review.id, project_path: walkthrough.project_path,
  }, handoffId !== null)
  const handoffCue = useMemo(() => handoffId === null ? null : {
    ...walkthrough.posted, selector: `[data-walkthrough-target="message-${handoffId}"]`,
  }, [handoffId])
  const tourStep = tourIndex === null ? null : walkthrough.steps[tourIndex]
  // The story replays on the page's clock until the guided tour takes over; the tour then needs every row, and the clock does not restart.
  const touring = orientation !== null || tourIndex !== null || storyStop !== null || handoffId !== null || analysisFinish
  const [clockStopped, setClockStopped] = useState(false)
  const [clockPaused, setClockPaused] = useState(false)
  useEffect(() => { if (touring) setClockStopped(true) }, [touring])
  useReplayClock(!clockStopped, clockPaused)

  function startTour(autoplay = false) {
    setPlaying(autoplay)
    setClockPaused(false)
    setTourIntroOpen(false)
    setTourHistory({ stops: [], index: -1 })
    setProfileReading(0)
    setOrientation(0)
    setTourIndex(null)
    setAnalysisFinish(false)
    setStoryStop(null)
    setTaskVerified(false)
    setArrival(false)
    setHandoffId(null)
    setScopePath(null)
    setView('stream')
    setThreadPage(1)
    setThreadFilter('all')
    setShowSystemMessages(true)
    setOverview([])
  }
  function exitTour() {
    setPlaying(false)
    setOrientation(null)
    setAnalysisFinish(false)
    setStoryStop(null)
    setTaskVerified(false)
    setTourIndex(null)
    setArrival(false)
    setHandoffId(null)
  }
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
  const replayUntil = (orientation !== null || tourStep) && handoffId === null ? (arrival ? walkthrough.arrival_id : walkthrough.before_id) : undefined
  const { data: shown, pending: threadsPending, error: threadsError } = useMessages(project_path, threadFilter, view === 'stream', threadPage, replayUntil)
  useEffect(() => {
    if (tourIndex !== 1 || project_path !== walkthrough.project_path || threadsPending ||
        !shown?.items.some(row => row.message_id === walkthrough.before_id)) return
    setTourIndex(2)
  }, [tourIndex, project_path, threadsPending, shown])
  useEffect(() => {
    if (tourIndex !== 2) return
    const timer = window.setTimeout(() => setArrival(true), walkthrough.arrival_delay_ms)
    return () => window.clearTimeout(timer)
  }, [tourIndex])
  const threads = useThreadSelection(shown?.copy_projection ?? null, threadFilter, nextFilter => {
    setThreadFilter(nextFilter)
    setThreadPage(1)
  })
  const dialog = useRespondDialog()
  const arrivalVisible = arrival && tourIndex === 2 && !threadsPending &&
    shown?.items.some(row => row.message_id === walkthrough.arrival_id)
  const profileReadings = orientation === 1 ? walkthrough.context_readings : orientation === 2 ? walkthrough.identity_readings : null
  const orientationCue = orientation === null ? null : profileReadings?.[profileReading] ?? walkthrough.orientation[orientation]
  const reviewingTask = modal === 'tasks' && handoffId !== null
  const taskCue = reviewingTask ? (taskVerified ? walkthrough.task_revised : walkthrough.task_review) : null
  const storyCue = storyStop === null ? null : walkthrough.stories[storyStop] as TourCue
  const lastStory = storyStop !== null && storyStop === walkthrough.stories.length - 1
  const activeCue = storyCue ?? taskCue ?? orientationCue ?? (analysisFinish ? walkthrough.analysis_finish : handoffCue ?? (arrivalVisible ? walkthrough.steps[3] : tourStep))
  const composingHandoff = tourIndex === 4 && dialog.request?.open && dialog.request.mode === 'new'
  const tourViewKey = storyStop !== null ? `plexus:story:${storyStop}`
    : reviewingTask ? 'tasks:3140'
    : composingHandoff ? 'dialog:compose'
    : orientation === 6 ? 'dialog:skill'
    : orientation === 8 ? 'dialog:whisper'
    : orientation === 1 || orientation === 2 || orientation === 3 ? 'fleet:detail'
    : modal === 'fleet' ? 'fleet:roster'
    : project_path === walkthrough.project_path ? 'plexus:threat-analysis'
    : 'plexus:all'
  const [tourCopyText, setTourCopyText] = useState<string | null>(null)
  const pausePlayback = useCallback(() => setPlaying(false), [])
  const pointerTarget = useTourAutoplay({
    enabled: Boolean(import.meta.env.VITE_SHOWCASE && activeCue), playing, speed: playbackSpeed, copy: tourCopyText,
    orientation, selector: activeCue?.selector, project: 'threat-analysis', onPause: pausePlayback,
  })
  // The skill and Whisper dialogs have their own close controls and recipient state.
  const insideFleetAction = orientation === 6 || orientation === 8
  const replayableStop = activeCue && (orientation === null || orientation < 5 || orientation >= 10)
  const stopKey = replayableStop ? JSON.stringify([orientation, profileReading, tourIndex, project_path, modal,
    activeCue.selector, handoffId, taskVerified, analysisFinish, storyStop]) : null
  useEffect(() => {
    if (!stopKey || dialog.request?.open) return
    const stop = { key: stopKey, orientation, profileReading, tourIndex, project: project_path, overview,
      arrival, handoffId, taskVerified, analysisFinish, storyStop }
    setTourHistory(previous => {
      if (previous.stops[previous.index]?.key === stopKey) return previous
      return { stops: [...previous.stops.slice(0, previous.index + 1), stop], index: previous.index + 1 }
    })
  }, [stopKey, dialog.request?.open, orientation, profileReading, tourIndex, project_path, overview, arrival, handoffId,
    taskVerified, analysisFinish, storyStop])

  function restoreStop(index: number) {
    const stop = tourHistory.stops[index]
    if (!stop) return
    setTourSkipToken(value => value + 1)
    setTourHistory(previous => ({ ...previous, index }))
    setOrientation(stop.orientation)
    setProfileReading(stop.profileReading)
    setTourIndex(stop.tourIndex)
    setScopePath(stop.project)
    setThreadPage(1)
    if (overview !== stop.overview || !stopKey) setRestoredOverview(value => value + 1)
    setOverview(stop.overview)
    setArrival(stop.arrival)
    setHandoffId(stop.handoffId)
    setTaskVerified(stop.taskVerified)
    setAnalysisFinish(stop.analysisFinish)
    setStoryStop(stop.storyStop)
  }

  /** The project a story beat reads its Threads from: its own, or the story project. */
  function storyProject(index: number): string {
    return (walkthrough.stories[index] as TourCue).project ?? walkthrough.stories_project_path
  }
  /** Leaves the threat investigation for the other stories, each shown in the Threads of the project it happened in. */
  function startStories() {
    setAnalysisFinish(false)
    setScopePath(storyProject(0))
    setThreadPage(1)
    setThreadFilter('all')
    setStoryStop(0)
  }
  function nextStory() {
    if (storyStop !== null && storyStop + 1 < walkthrough.stories.length) {
      setScopePath(storyProject(storyStop + 1))
      setThreadPage(1)
      setStoryStop(storyStop + 1)
    } else exitTour()
  }

  const previousStop = tourHistory.index - (stopKey ? 1 : 0)
  const nextStop = stopKey ? tourHistory.stops[tourHistory.index + 1] : undefined
  const orientationActions: Record<number, string> = { 3: 'roster', 4: 'select', 5: 'skill', 6: 'skill-close', 7: 'whisper', 8: 'whisper-close' }
  function advanceFleetOrientation(action: string) {
    setOrientation(step => {
      if (step === 6 && action === 'skill-cancel') return 5
      if (step === 8 && action === 'whisper-cancel') return 7
      return step !== null && orientationActions[step] === action ? step + 1 : step
    })
  }
  function nextOrientation() {
    if (profileReadings && profileReading + 1 < profileReadings.length) {
      setProfileReading(profileReading + 1)
      return
    }
    if (profileReadings) setProfileReading(0)
    if (orientation === 9) setOverview([])
    if (orientation === 14) {
      setOrientation(null)
      setTourIndex(1)
    } else if (orientation !== null) setOrientation(orientation + 1)
  }
  const canAdvanceOrientation = orientation !== null && ([1, 2].includes(orientation) || orientation >= 9)
  function setProjectPath(path: string | null) {
    if (handoffId !== null && path !== walkthrough.project_path) exitTour()
    else if (tourIndex !== null && path !== walkthrough.project_path) {
      setTourIndex(path ? 1 : 0)
      setArrival(false)
    }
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

  function closeOverview() {
    if (reviewingTask) setAnalysisFinish(true)
    else if (orientation === 9) setOrientation(10)
    else if (orientation !== null && orientation >= 1 && orientation < 9) {
      // Closing Fleet early must not silently skip the rest of the introduction.
      setPlaying(false)
      setProfileReading(0)
      setOrientation(0)
      setTourHistory({ stops: [], index: -1 })
    } else exitTour()
    setOverview(previous => previous.slice(0, -1))
  }
  function openTask(task: TaskRow) { exitTour(); setOverview(previous => [...previous, { page: 'tasks', task }]) }
  function openPage(id: string) {
    exitTour()
    if (id === 'watch') { setOverview([]); return }
    setOverview(previous => previous.at(-1)?.page === id ? previous : [...previous, { page: id }])
  }
  function openProjectFleet(scope: FleetScope, agent: AgentRow | null) {
    const guidedProfile = orientation === 0 && agent !== null
    if (guidedProfile) setOrientation(1)
    else exitTour()
    setOverview(previous => [...previous, { page: 'fleet', scope: guidedProfile ? null : scope, agent }])
  }
  const tray = <div className="cortex-tray">
    {health ? <RecessedWell tone={(health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</RecessedWell> : <RecessedWell>{healthRead.isPending ? 'loading' : 'health unavailable'}</RecessedWell>}
    <RadioGroup segmented label="Board view" options={[{ value: 'stream', label: 'One list' }, { value: 'lanes', label: 'By project' }]} value={view} onValueChange={next => setView(next === 'lanes' ? 'lanes' : 'stream')} />
    <Button variant="secondary" size="small" aria-label="Steer" onClick={event => dialog.steer(project_path, event.currentTarget)}>Steer</Button>
    {view === 'lanes' && <Button variant="primary" size="small" onClick={event => dialog.compose(project_path, event.currentTarget)}>New message</Button>}
    {view === 'lanes' && <SystemMessagesButton show={showSystemMessages} onToggle={toggleSystemMessages} />}
    {import.meta.env.VITE_SHOWCASE && tourIndex === null && orientation === null && storyStop === null && <Action onClick={() => setTourIntroOpen(true)}>Walkthrough</Action>}
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')} indicator>Advisor</Action>
    {import.meta.env.VITE_SHOWCASE
      ? <Action disabled={clockStopped} onClick={() => setClockPaused(paused => !paused)}>{clockPaused ? 'Resume' : 'Pause'}</Action>
      : <Action disabled>Pause</Action>}
    <OperatorSessionIndicator onOpen={() => openPage('settings')} />
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door} currentDoor="synapse" currentPage={modal ?? "watch"} tray={tray} workspaceScroll="panel" onPage={openPage}>
      <div className="cortex-plexus-layout">
        <PageHeader inline inset title={pages.find(page => page.id === 'watch')?.title ?? 'Plexus'} description="Synapse brings agent conversations and project activity together. Pick a project to filter Threads, then expand a message to read the update." />
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" data-tour-project-glow={orientation === 0 || undefined} aria-label="Project scope">
            <div className="cortex-watch-projects__bar">
              <Button variant="secondary" size="small" data-walkthrough-target="all-systems" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All Systems</Button>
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
        activeProject={projectRead.data?.active_project ?? null} onClose={dialog.close}
        handoff={tourIndex === 4 && handoffId === null && dialog.request.mode === 'new' ? walkthrough.handoff : undefined}
        onHandoffPosted={setHandoffId} />}
      {modal !== null && <OverviewModal<{ id: string }> open historyDepth={overview.length} view={modal === 'advisor' ? 'advisor' : undefined}
        historyView={{ key: overviewHistoryKey, value: overview.map(entry => entry.page) }}
        onClose={closeOverview}
        title={pages.find(page => page.id === modal)?.title ?? modal}
        subtitle={modal === 'advisor' ? <AdvisorSubtitle /> : modal === 'roadmap' ? <CardHelpButton entryKey="roadmap_overview" /> : modal === 'requests' ? <>Fleet-wide <CardHelpButton entryKey="requests_overview" /></> : modal === 'performance' ? <>{import.meta.env.VITE_SHOWCASE ? 'Demo agents · Most resolved tasks first' : 'Coding specialists · Fewest output tokens per resolved task first'} <CardHelpButton entryKey="perf_overview" /></> : modal === 'system' ? <>Health and services <CardHelpButton entryKey="system_overview" /></> : modal === 'fleet' ? <CardHelpButton entryKey="fleet_overview" /> : modal === 'settings' ? <CardHelpButton entryKey="settings_overview" /> : undefined}
        filters={modal === 'requests' ? <RequestsTabs tab={requestsTab} onTab={setRequestsTab} /> : undefined}
        footer={modal === 'requests' ? <PopoutFoot note={requestsFootNote(requestsTab)} /> : null}
        body={<>{import.meta.env.VITE_SHOWCASE && <p className="cortex-visitor-intro">{visitorPages.synapse[modal as keyof typeof visitorPages.synapse]}</p>}{overview.map(({ page, scope, agent, task }, index) => (
          <div key={`${index}:${page}:${restoredOverview}`} data-overview-pane hidden={index !== overview.length - 1}>
            <ErrorBoundary title="This view could not render">
              {page === 'tasks' && <TaskBoard initialTask={task ?? null} onExit={closeOverview}
                revisionDraft={reviewingTask ? walkthrough.task_review.addition : undefined}
                onRevisionSaved={reviewingTask ? () => setTaskVerified(true) : undefined} />}
              {page === 'fleet' && <FleetBoard projects={projectRead.data?.projects ?? NO_PROJECTS} scope={scope ?? null}
                initialAgent={agent} onClearScope={() => setOverview(entries => entries.map((entry, position) => position === index ? { ...entry, scope: null } : entry))}
                onOpenTask={openTask} onTourAction={orientation !== null ? advanceFleetOrientation : undefined} />}
              {page === 'performance' && <PerformanceBoard />}
              {page === 'system' && <SystemBoard />}
              {page === 'advisor' && <AdvisorView openFleet={() => openPage('fleet')} />}
              {page === 'roadmap' && <RoadmapView />}
              {page === 'requests' && <RequestsView tab={requestsTab} onOpenTask={openTask} />}
              {page === 'settings' && <SettingsBoard />}
            </ErrorBoundary>
          </div>
        ))}</>} />}
      {import.meta.env.VITE_SHOWCASE && <Dialog open={tourIntroOpen} onClose={() => setTourIntroOpen(false)}
        title={walkthrough.intro.title} description={walkthrough.intro.description} className="synapse-walkthrough-intro" focusPanel>
        <p>{walkthrough.intro.guidance}</p>
        <ul className="synapse-walkthrough-intro__topics" aria-label="What the tour covers">
          {walkthrough.intro.topics.map(topic => <li key={topic}>{topic}</li>)}
        </ul>
        <div className="synapse-walkthrough-intro__actions">
          <Button variant="primary" onClick={() => startTour(true)}>{walkthrough.intro.start_label}</Button>
          <Button variant="secondary" onClick={() => startTour()}>{walkthrough.intro.manual_label}</Button>
          <Button variant="quiet" onClick={() => setTourIntroOpen(false)}>{walkthrough.intro.exit_label}</Button>
        </div>
      </Dialog>}
      {activeCue && (modal === null || orientationCue || taskCue) && (!dialog.request?.open || composingHandoff) && <WalkthroughCallout cue={activeCue}
        viewKey={tourViewKey} skipToken={tourSkipToken}
        inDialog={modal !== null || Boolean(composingHandoff)}
        step={tourStepNumber({ orientation, profileReading, tourIndex, arrivalVisible: Boolean(arrivalVisible),
          handoffPosted: handoffId !== null, reviewingTask, taskVerified, analysisFinish, storyStop })} total={TOUR_STEP_COUNT}
        playing={playing} playbackSpeed={playbackSpeed} onPlayback={() => setPlaying(value => !value)}
        pointerTarget={pointerTarget} onCopy={setTourCopyText}
        onSpeedChange={setPlaybackSpeed}
        onBack={!insideFleetAction && previousStop >= 0 ? () => restoreStop(previousStop) : undefined}
        onForward={nextStop ? () => restoreStop(tourHistory.index + 1) : undefined}
        terminalExample={orientation === 1 ? walkthrough.terminal_example : undefined}
        onNext={storyCue ? nextStory : analysisFinish ? startStories : taskCue && taskVerified ? closeOverview : canAdvanceOrientation ? nextOrientation : arrivalVisible ? () => setTourIndex(4) :
          handoffCue && !analysisFinish && !modal && incidentTask.data ? () => {
            const task = incidentTask.data?.task
            if (task) setOverview([{ page: 'tasks', task }])
          } : undefined}
        nextLabel={storyCue ? (lastStory ? walkthrough.labels.finish : walkthrough.labels.next_story) :
          analysisFinish ? walkthrough.labels.more_stories : orientation === 9 ? walkthrough.labels.show_threads :
          arrivalVisible ? walkthrough.labels.forward_findings : taskCue ? walkthrough.labels.return_to_analysis :
          handoffCue ? walkthrough.labels.verify_task : undefined}
        requireExpanded={Boolean(arrivalVisible) || orientation === 14 || analysisFinish || Boolean(storyCue)}
        finished={lastStory} onExit={exitTour} />}
    </SiteShell>
  )
}
