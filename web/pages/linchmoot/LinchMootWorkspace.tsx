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
import { linchmootPages } from './pages'
import { ThreadsPanel } from './threads/ThreadsPanel'
import { useThreadSelection } from './threads/useThreadSelection'
import { RespondDialog } from './threads/RespondDialog'
import { useRespondDialog } from './threads/useRespondDialog'
import { useMessages } from './data/messageViews'
import { SystemMessagesButton, type ThreadFilter } from './threads/ThreadControls'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { FleetBoard, type AgentRow } from './boards/FleetBoard'
import { useLinchMootResponse } from './data/liveApi'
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
import { stepKey } from './controls/tourTiming'
import { authoringRequested } from './controls/tourTimingStore'
import { useTimingRecorder } from './controls/useTimingRecorder'
import { TimingRecorderPanel } from './controls/TimingRecorderPanel'
import { useReplayClock } from './controls/useReplayClock'
import { useStoryReplay } from './controls/useStoryReplay'
import { TOUR_STEP_COUNT, tourStepNumber } from './controls/tourOutline'
import walkthrough from './config/walkthrough.json'
import './controls/ShowcaseWalkthrough.css'

const NO_PROJECTS: readonly ProjectRow[] = []
const pages = linchmootPages
const doors = site.portal.doors
const overviewHistoryKey = 'linchmoot.overview'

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
  project: string | null
  overview: OverviewEntry[]
  taskVerified: boolean
  storyStop: number | null
}

function initialModal(): string | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const target = params.get('open') ?? params.get('p')
  if (!target || target === 'watch') return null
  return pages.some(page => page.id === target) ? target : null
}

function Action({ children, onClick, disabled = false, indicator = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; indicator?: boolean }) {
  return <Button variant="secondary" size="small" onClick={onClick} disabled={disabled}>{indicator && <span className="cortex-tone--ok" aria-hidden="true">●</span>}{children}</Button>
}

/** The welcome is the first scene of autoplay, not a separate decision to enter the demo. */
function WelcomeScene({ playing, speed, onPlayback, onContinue, onExit }: {
  playing: boolean
  speed: number
  onPlayback: () => void
  onContinue: () => void
  onExit: () => void
}) {
  const [remaining, setRemaining] = useState(12000)
  useEffect(() => {
    if (!playing) return
    const interval = window.setInterval(() => setRemaining(value => Math.max(0, value - 100 * speed)), 100)
    return () => window.clearInterval(interval)
  }, [playing, speed])
  useEffect(() => {
    if (playing && remaining === 0) onContinue()
  }, [playing, remaining, onContinue])
  return <Dialog open onClose={onExit} dismissOnBackdrop={false} focusPanel portal={false}
    title="Welcome to the LinchMoot demo" className="linchmoot-walkthrough-intro"
    description="We will begin in Fleet Management, where you can see the agents working across our engineering projects. Then we will follow an overnight security investigation through Plexus, Tasks and Settings.">
    <p>{walkthrough.intro.guidance}</p>
    <ul className="linchmoot-walkthrough-intro__topics" aria-label="What the walkthrough covers">
      {walkthrough.intro.topics.map(topic => <li key={topic}>{topic}</li>)}
    </ul>
    <progress className="linchmoot-walkthrough-intro__progress" max={12000} value={12000 - remaining} aria-label="Welcome scene progress" />
    <div className="linchmoot-walkthrough-intro__actions">
      <Button variant="primary" onClick={onPlayback}>{playing ? 'Pause' : 'Resume'}</Button>
      <Button variant="secondary" onClick={onContinue}>Continue</Button>
      <Button variant="quiet" onClick={onExit}>Exit walkthrough</Button>
      <span role="status">{playing ? 'Walkthrough starts automatically' : 'Playback paused'}</span>
    </div>
  </Dialog>
}

export function LinchMootWorkspace() {
  const healthRead = useLiveResponse<{ ok: boolean; health_status?: { overall?: string | null } }>('/upstream/linchmoot/api/linchmoot/fleet?view=health', 5000)
  useEffect(() => {
    if (healthRead.error) logError(healthRead.error, { source: 'LinchMootWorkspace health' })
    else if (healthRead.data?.ok === false) logError(new Error('LinchMoot health read failed'), { source: 'LinchMootWorkspace health' })
  }, [healthRead.error, healthRead.data])
  const health = healthRead.isError || !healthRead.data?.ok ? null : healthRead.data.health_status?.overall ?? null
  // The launcher hands visitors directly to Fleet.
  const fleetEntry = Boolean(import.meta.env.VITE_SHOWCASE) && initialModal() === 'fleet'
    && (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('from') === 'myelindrite')
  const tourRequested = Boolean(import.meta.env.VITE_SHOWCASE) && !fleetEntry
  const [overview, setOverview] = useState<OverviewEntry[]>(() => {
    if (fleetEntry) return [{ page: 'fleet' }]
    if (tourRequested) return []
    const saved = readModalView(overviewHistoryKey)
    if (Array.isArray(saved) && saved.length > 0 && saved.every(id => id !== 'watch' && pages.some(page => page.id === id))) {
      return saved.map(page => ({ page }))
    }
    const page = initialModal()
    return page ? [{ page }] : []
  })
  const modal = overview.at(-1)?.page ?? null
  const [welcomeOpen, setWelcomeOpen] = useState(tourRequested)
  const [playing, setPlaying] = useState(tourRequested)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [tourHistory, setTourHistory] = useState<{ stops: TourStop[]; index: number }>({ stops: [], index: -1 })
  const [tourSkipToken, setTourSkipToken] = useState(0)
  const [restoredOverview, setRestoredOverview] = useState(0)
  // A preview, and an author's return to a step, replay from the opening state: Threads and the open view
  // remount, which closes the messages and dialogs left open.
  const [openingRun, setOpeningRun] = useState(0)
  const [profileReading, setProfileReading] = useState(0)
  /** The step of the Fleet segment the tour is in; null while a story beat is showing. */
  const [orientation, setOrientation] = useState<number | null>(null)
  /** The story beat the tour is showing; during the Fleet segment, the beat that segment follows. */
  const [storyStop, setStoryStop] = useState<number | null>(null)
  const [taskVerified, setTaskVerified] = useState(false)
  const storyBeat = storyStop === null ? null : walkthrough.stories[storyStop] as TourCue
  const beatTask = useLinchMootResponse<{ task: TaskRow }>('tasks', 'detail', {
    task_id: storyBeat?.task?.id ?? 0, project_path: storyBeat?.task?.project ?? '',
  }, orientation === null && storyBeat?.task !== undefined)
  // The story replays on the page's clock until the guided tour takes over; the clock does not restart.
  const touring = orientation !== null || storyStop !== null
  const [clockStopped, setClockStopped] = useState(tourRequested)
  const [clockPaused, setClockPaused] = useState(false)
  useEffect(() => { if (touring) setClockStopped(true) }, [touring])
  useReplayClock(!clockStopped, clockPaused)

  function startTour(autoplay = false) {
    setWelcomeOpen(false)
    setPlaying(autoplay)
    setClockPaused(false)
    setOpeningRun(run => run + 1)
    setTourHistory({ stops: [], index: -1 })
    setProfileReading(0)
    setOrientation(null)
    setStoryStop(0)
    setTaskVerified(false)
    setScopePath(storyProject(0))
    setView('stream')
    setThreadPage(1)
    setThreadFilter('all')
    setShowSystemMessages(true)
    setOverview([])
    recorder.newRun()
  }
  function restartTour() {
    exitTour()
    setOverview([])
    setScopePath(null)
    setPlaying(true)
    setWelcomeOpen(true)
  }
  function exitTour() {
    // The recorder's panel leaves with the tour, so its session ends here.
    recorder.finish()
    setWelcomeOpen(false)
    setPlaying(false)
    setOrientation(null)
    setStoryStop(null)
    setTaskVerified(false)
  }
  const [requestsTab, setRequestsTab] = useState<RequestsTab>('req')
  const [project_path, setScopePath] = useState<string | null>(null)
  const [view, setView] = useState<'stream' | 'lanes'>('stream')
  const [threadFilter, setThreadFilter] = useState<ThreadFilter>('all')
  const [threadPage, setThreadPage] = useState(1)
  const [showSystemMessages, setShowSystemMessages] = useState(tourRequested)
  const toggleSystemMessages = () => setShowSystemMessages(show => !show)
  const projectRead = useActiveProjects()
  const servedProjects = projectRead.rows
  const projects = servedProjects ?? NO_PROJECTS
  const projectLabel = projectRead.data?.projects.find(project => project.project_path === project_path)?.display_name ?? project_path
  const { data: shown, pending: threadsPending, error: threadsError } = useMessages(project_path, threadFilter, view === 'stream', threadPage)
  const threads = useThreadSelection(shown?.copy_projection ?? null, threadFilter, nextFilter => {
    setThreadFilter(nextFilter)
    setThreadPage(1)
  })
  const dialog = useRespondDialog()
  const profileReadings = orientation === 1 ? walkthrough.context_readings : orientation === 2 ? walkthrough.identity_readings : null
  const orientationCue = orientation === null ? null : profileReadings?.[profileReading] ?? walkthrough.orientation[orientation]
  const storyCue = orientation === null ? storyBeat : null
  const revising = modal === 'tasks' && storyCue?.revise !== undefined
  const lastStory = storyStop !== null && storyStop === walkthrough.stories.length - 1
  const savedCue: TourCue | null = storyCue?.revise && taskVerified ? { ...storyCue.revise.saved, clock: storyCue.clock, rows: storyCue.rows } : null
  const scenarioCue: TourCue | null = orientationCue ?? savedCue ?? storyCue
  const destination = orientation === null && storyBeat ? storyBeat.page ?? 'watch' : null
  const currentView = modal ?? 'watch'
  const changingView = destination !== null && destination !== currentView
  const navigationTarget = changingView
    ? modal !== null ? '.cortex-overview__close' : '#site-nav [data-page-id="' + destination + '"]'
    : null
  const navigationCue: TourCue | null = useMemo(() => navigationTarget ? {
    selector: navigationTarget,
    navigation: true,
    title: 'Navigate to ' + (pages.find(page => page.id === destination)?.title ?? destination),
    before: modal !== null
      ? 'Close the current view to return to Plexus and its navigation.'
      : 'Select ' + (pages.find(page => page.id === destination)?.title ?? destination) + ' in the left navigation.',
    manual: modal !== null ? 'Close the current view to continue.' : 'Select the highlighted navigation item to continue.',
  } : null, [navigationTarget, destination, modal])
  const activeCue = navigationCue ?? scenarioCue
  const previousStory = storyStop !== null && storyStop > 0 ? walkthrough.stories[storyStop - 1] as TourCue : null
  const firstInView = orientation === null && storyStop !== null && (storyStop === 0 || (previousStory?.page ?? 'watch') !== currentView)
  const introduction = !navigationCue && firstInView
    ? currentView === 'watch'
      ? 'This is Plexus, the shared conversation and project activity workspace. The project cards show who is working, and Threads records their conversations and decisions.'
      : 'This is ' + (pages.find(page => page.id === currentView)?.title ?? currentView) + '. ' + (visitorPages.linchmoot[currentView as keyof typeof visitorPages.linchmoot] ?? '')
    : undefined
  useStoryReplay(scenarioCue?.clock, touring)
  const tourViewKey = navigationCue ? `navigation:${currentView}:${destination}` : storyCue?.page ? `${storyCue.page}:story:${storyStop}`
    : storyCue ? `plexus:story:${storyStop}`
    : orientation === 6 ? 'dialog:skill'
    : orientation === 8 ? 'dialog:whisper'
    : orientation === 1 || orientation === 2 || orientation === 3 ? 'fleet:detail'
    : modal === 'fleet' ? 'fleet:roster'
    : project_path === walkthrough.project_path ? 'plexus:threat-analysis'
    : 'plexus:all'
  const [tourCopyText, setTourCopyText] = useState<string | null>(null)
  const pausePlayback = useCallback(() => setPlaying(false), [])
  const activeStep = activeCue ? stepKey(activeCue.selector, activeCue.title) : undefined
  const pointerTarget = useTourAutoplay({
    enabled: Boolean(import.meta.env.VITE_SHOWCASE && activeCue), playing, speed: playbackSpeed, copy: tourCopyText,
    orientation, selector: activeCue?.selector, step: activeStep, run: openingRun,
    project: 'threat-analysis', revising, navigation: Boolean(navigationCue), onPause: pausePlayback,
  })
  const [authoring] = useState(() => Boolean(import.meta.env.VITE_SHOWCASE) && authoringRequested())
  // The skill and Whisper dialogs have their own close controls and recipient state.
  const insideFleetAction = orientation === 6 || orientation === 8
  const replayableStop = !navigationCue && activeCue && (orientation === null || orientation < 5)
  const stopKey = replayableStop ? JSON.stringify([orientation, profileReading, project_path, modal,
    activeCue.selector, taskVerified, storyStop]) : null
  const recorder = useTimingRecorder({ step: activeStep, copy: tourCopyText, stop: stopKey ? tourHistory.index : undefined })
  useEffect(() => {
    if (!stopKey || dialog.request?.open) return
    const stop = { key: stopKey, orientation, profileReading, project: project_path, overview, taskVerified, storyStop }
    setTourHistory(previous => {
      if (previous.stops[previous.index]?.key === stopKey) return previous
      return { stops: [...previous.stops.slice(0, previous.index + 1), stop], index: previous.index + 1 }
    })
  }, [stopKey, dialog.request?.open, orientation, profileReading, project_path, overview, taskVerified, storyStop])

  function restoreStop(index: number) {
    const stop = tourHistory.stops[index]
    if (!stop) return
    setTourSkipToken(value => value + 1)
    setTourHistory(previous => ({ ...previous, index }))
    setOrientation(stop.orientation)
    setProfileReading(stop.profileReading)
    setScopePath(stop.project)
    setThreadPage(1)
    if (overview !== stop.overview || !stopKey) setRestoredOverview(value => value + 1)
    setOverview(stop.overview)
    setTaskVerified(stop.taskVerified)
    setStoryStop(stop.storyStop)
  }
  /** Back, Forward and the recorder's list. For an author the step opens as it first did and its take starts over. */
  function returnToStop(index: number) {
    restoreStop(index)
    if (!authoring) return
    setOpeningRun(run => run + 1)
    recorder.retake()
  }

  /** The project a story beat reads its Threads from: its own, or the story project. */
  function storyProject(index: number): string {
    return (walkthrough.stories[index] as TourCue).project ?? walkthrough.stories_project_path
  }
  /** Moves to the beat after the one showing, each read in the Threads of the project it happened in. */
  function advanceStory() {
    if (storyStop === null || storyStop + 1 >= walkthrough.stories.length) {
      exitTour()
      return
    }
    setScopePath(storyProject(storyStop + 1))
    setThreadPage(1)
    setTaskVerified(false)
    setStoryStop(storyStop + 1)
  }
  /** The Fleet segment runs inside the beat that follows `fleet_segment_after`; every other beat moves straight on. */
  function nextStory() {
    if (storyStop !== walkthrough.fleet_segment_after) {
      advanceStory()
      return
    }
    setScopePath(walkthrough.project_path)
    setThreadPage(1)
    setProfileReading(0)
    setOrientation(0)
  }
  function finishFleetSegment() {
    setOverview([])
    setProfileReading(0)
    setOrientation(null)
    advanceStory()
  }

  // Back returns to the last state of the step before, not to an earlier state of the step on screen.
  const earlierStops = tourHistory.stops.slice(0, tourHistory.index + (stopKey ? 0 : 1))
  const previousStop = earlierStops
    .map(stop => stop.storyStop !== storyStop || stop.orientation !== orientation || stop.profileReading !== profileReading)
    .lastIndexOf(true)
  // An author records a step from its first state, so Back goes to that one.
  let backStop = previousStop
  while (authoring && backStop > 0 && (['storyStop', 'orientation', 'profileReading', 'taskVerified'] as const)
    .every(field => tourHistory.stops[backStop - 1][field] === tourHistory.stops[backStop][field])) backStop -= 1
  const nextStop = stopKey ? tourHistory.stops[tourHistory.index + 1] : undefined
  const orientationActions: Record<number, string> = { 3: 'roster', 4: 'select', 5: 'skill', 6: 'skill-close', 7: 'whisper', 8: 'whisper-close' }
  function advanceFleetOrientation(action: string) {
    if (orientation === 8 && action === 'whisper-close') {
      finishFleetSegment()
      return
    }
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
    if (orientation !== null) setOrientation(orientation + 1)
  }
  const canAdvanceOrientation = orientation !== null && [1, 2].includes(orientation)
  function setProjectPath(path: string | null) {
    setScopePath(path)
    setThreadPage(1)
  }
  useEffect(() => {
    if (modal !== null) return
    function clearClosedOverviewLink() {
      if (window.location.pathname.replace(/\/$/, '') !== '/linchmoot' || !initialModal()) return
      const url = new URL(window.location.href)
      if (url.searchParams.get('from') === 'myelindrite') url.searchParams.delete('from')
      url.searchParams.delete('open')
      url.searchParams.delete('p')
      window.history.replaceState(window.history.state, '', url)
    }
    clearClosedOverviewLink()
    const lifecycle = new AbortController()
    window.addEventListener('popstate', clearClosedOverviewLink, { signal: lifecycle.signal })
    return () => lifecycle.abort()
  }, [modal])

  // A beat that works in a LinchMoot view opens it; a beat that reads Threads shows the Plexus again.
  useEffect(() => {
    if (orientation !== null || storyBeat === null || changingView) return
    const { page } = storyBeat
    if (!page) return
    const task = page === 'tasks' ? beatTask.data?.task : undefined
    if (page === 'tasks' && !task) return
    setOverview(previous => previous.length === 1 && previous[0].page === page && previous[0].task?.task_id === task?.task_id
      ? previous : [{ page, task }])
  }, [orientation, storyBeat, beatTask.data, changingView])

  function closeOverview() {
    if (changingView && touring) { setOverview([]); return }
    if (orientation !== null && orientation >= 1 && orientation < 9) {
      // Closing Fleet early must not silently skip the rest of the segment.
      setPlaying(false)
      setProfileReading(0)
      setOrientation(0)
    } else exitTour()
    setOverview(previous => previous.slice(0, -1))
  }
  function openTask(task: TaskRow) { exitTour(); setOverview(previous => [...previous, { page: 'tasks', task }]) }
  function openPage(id: string) {
    if (changingView && touring && id === destination) {
      setOverview(id === 'watch' ? [] : [{ page: id }]); return
    }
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
    {import.meta.env.VITE_SHOWCASE && <Button size="small" variant="primary" accent="frost" aria-label="Guided tour"
      pulse={!welcomeOpen && !touring && !modal} onClick={restartTour}>
      <span aria-hidden="true">▶</span> Guided tour
    </Button>}
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')} indicator>Advisor</Action>
    {import.meta.env.VITE_SHOWCASE
      ? <Action disabled={clockStopped} onClick={() => setClockPaused(paused => !paused)}>{clockPaused ? 'Resume' : 'Pause'}</Action>
      : <Action disabled>Pause</Action>}
    <OperatorSessionIndicator onOpen={() => openPage('settings')} />
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door} currentDoor="linchmoot" currentPage={modal ?? "watch"} tray={tray} workspaceScroll="panel" onPage={openPage}>
      <div className="cortex-plexus-layout">
        <PageHeader inline inset title={pages.find(page => page.id === 'watch')?.title ?? 'Plexus'} description="LinchMoot brings agent conversations and project activity together. Pick a project to filter Threads, then expand a message to read the update." />
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" data-tour-project-glow={orientation === 0 || undefined} aria-label="Project scope">
            <div className="cortex-watch-projects__bar">
              <Button variant="secondary" size="small" data-walkthrough-target="all-systems" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All Systems</Button>
              <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{projectLabel ? `Viewing ${projectLabel}` : 'Viewing all projects'}</span>
            </div>
            <BalancedCardGrid flow="column">{projects.map(project => (
              <BalancedCardGridItem key={project.project_path} size="dense">
                <PlexusProjectCard project={project} selected={project_path === project.project_path} onSelect={setProjectPath}
                  onOpenGroup={(path, activity) => openProjectFleet({ project_path: path, activity }, null)}
                  onOpenAgent={(path, agent) => openProjectFleet({ project_path: path, activity: 'all' }, agent)} />
              </BalancedCardGridItem>
            ))}</BalancedCardGrid>
          </nav>
          {projectRead.pending && <Loader />}
          {projectRead.error && <UnservedNotice>{projectRead.error}</UnservedNotice>}
          {servedProjects?.length === 0 && <p className="cortex-overview__empty" role="status">LinchMoot returned no projects with active agents.</p>}
        </header>
        {view === 'stream' ? <ThreadsPanel key={openingRun} title="Threads" label="Threads" view={shown} pending={threadsPending} error={threadsError} selection={threads}
          page={threadPage} onPage={setThreadPage} showSystemMessages={showSystemMessages} onToggleSystemMessages={toggleSystemMessages}
          openFleet={() => openPage('fleet')} onCompose={opener => dialog.compose(project_path, opener)} onRespond={dialog.respond} /> : <ProjectLanes projects={project_path === null ? projects : projects.filter(project => project.project_path === project_path)} showSystemMessages={showSystemMessages}
          onRespond={dialog.respond} onOpen={path => { setProjectPath(path); setView('stream') }} onOpenAgent={(path, agent) => openProjectFleet({ project_path: path, activity: 'all' }, agent)} />}
      </div>
      {dialog.request && <RespondDialog key={dialog.request.sequence} request={dialog.request} returnFocus={dialog.returnFocus}
        projects={dialog.request.mode === 'new' ? servedProjects : projectRead.data?.projects ?? null}
        activeProject={projectRead.data?.active_project ?? null} onClose={dialog.close} onSent={dialog.markSent} />}
      {modal !== null && <OverviewModal<{ id: string }> open historyDepth={overview.length} view={modal === 'advisor' ? 'advisor' : undefined}
        historyView={{ key: overviewHistoryKey, value: overview.map(entry => entry.page) }}
        onClose={closeOverview}
        title={pages.find(page => page.id === modal)?.title ?? modal}
        subtitle={modal === 'advisor' ? <AdvisorSubtitle /> : modal === 'roadmap' ? <CardHelpButton entryKey="roadmap_overview" /> : modal === 'requests' ? <>Fleet-wide <CardHelpButton entryKey="requests_overview" /></> : modal === 'performance' ? <>{import.meta.env.VITE_SHOWCASE ? 'Demo agents · Most resolved tasks first' : 'Coding specialists · Fewest output tokens per resolved task first'} <CardHelpButton entryKey="perf_overview" /></> : modal === 'system' ? <>Health and services <CardHelpButton entryKey="system_overview" /></> : modal === 'fleet' ? <CardHelpButton entryKey="fleet_overview" /> : modal === 'settings' ? <CardHelpButton entryKey="settings_overview" /> : undefined}
        filters={modal === 'requests' ? <RequestsTabs tab={requestsTab} onTab={setRequestsTab} /> : undefined}
        footer={modal === 'requests' ? <PopoutFoot note={requestsFootNote(requestsTab)} /> : null}
        body={<>{import.meta.env.VITE_SHOWCASE && <p className="cortex-visitor-intro">{visitorPages.linchmoot[modal as keyof typeof visitorPages.linchmoot]}</p>}{overview.map(({ page, scope, agent, task }, index) => (
          <div key={`${index}:${page}:${restoredOverview}:${openingRun}`} data-overview-pane hidden={index !== overview.length - 1}>
            <ErrorBoundary title="This view could not render">
              {page === 'tasks' && <TaskBoard initialTask={task ?? null} onExit={closeOverview}
                revisionDraft={revising ? storyCue?.revise?.draft : undefined}
                onRevisionSaved={revising ? () => setTaskVerified(true) : undefined} />}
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
      {welcomeOpen && <WelcomeScene playing={playing} speed={playbackSpeed}
        onPlayback={() => setPlaying(value => !value)}
        onContinue={() => startTour(playing)} onExit={exitTour} />}
      {activeCue && !dialog.request?.open && <WalkthroughCallout cue={activeCue}
        viewKey={tourViewKey} skipToken={tourSkipToken} pageIntroduction={introduction}
        inDialog={modal !== null}
        step={tourStepNumber({ orientation, profileReading, storyStop })} total={TOUR_STEP_COUNT}
        playing={playing} playbackSpeed={playbackSpeed} onPlayback={() => setPlaying(value => !value)}
        pointerTarget={pointerTarget} onCopy={setTourCopyText}
        onSpeedChange={setPlaybackSpeed}
        onBack={!insideFleetAction && previousStop >= 0 ? () => returnToStop(backStop) : undefined}
        onForward={nextStop ? () => returnToStop(tourHistory.index + 1) : undefined}
        terminalExample={orientation === 1 ? walkthrough.terminal_example : undefined}
        onNext={navigationCue ? undefined : revising ? (taskVerified ? advanceStory : undefined) : storyCue ? nextStory : canAdvanceOrientation ? nextOrientation : undefined}
        nextLabel={storyCue ? (lastStory ? walkthrough.labels.finish : walkthrough.labels.next_story) : undefined}
        requireExpanded={!navigationCue && Boolean(storyCue) && (!storyCue?.page || storyCue.act === true)}
        finished={lastStory} onExit={exitTour}
        recorder={authoring && <TimingRecorderPanel recorder={recorder} title={activeCue.title}
          step={tourStepNumber({ orientation, profileReading, storyStop })} total={TOUR_STEP_COUNT}
          onChoose={returnToStop} onPreview={() => startTour(true)} />} />}
    </SiteShell>
  )
}
