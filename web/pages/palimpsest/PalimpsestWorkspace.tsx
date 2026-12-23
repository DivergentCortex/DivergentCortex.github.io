import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { StatusStrip, WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import { SiteShell } from '@/core/layout/SiteShell'
import { displayLabel, type LabelMap } from '@/core/format/labels'
import helpConfig from './config/help.config.json'
import strings from './config/page-text.json'
import showcaseRange from './config/showcase-range.json'
import site from '../../config/site.json'
import visitorPages from '../../config/visitor-pages.json'
import { palimpsestPages } from './pages'
import { ArchiveArea } from './boards/ArchiveBoard'
import { ForensicsArea } from './boards/ForensicsBoard'
import { PipelineArea } from './boards/PipelineBoard'
import { QuotasArea } from './boards/QuotasBoard'
import { SystemArea } from './boards/SystemBoard'
import { UsageArea } from './boards/UsageBoard'
import { agentActivityRequest, AREA_ROUTES, COMMON_REQUESTS, type AreaId } from './data/liveRequests'
import { useBoardSnapshots } from './data/useBoardSnapshots'
import { useForensics } from './data/useForensics'
import { useOperations } from './data/useOperations'
import { appendUsageFilters, type UsageRange } from './data/usageRequests'
import { useUsageRange } from './data/useUsageRange'
import { DetailModal } from './popouts/DetailModal'
import { SourceDialog } from './popouts/SourceDialog'
import { formatCount, formatLocalTimestamp, NOT_REPORTED } from './format/format'
import type { CaptureEnvelope, ChartOrModalSpec, HealthCapture, UsageDailyStateRow, UsageLaneSeriesRow, UsageModelRow } from './data/types'

const LABELS: LabelMap = (strings as unknown as { labels?: LabelMap }).labels ?? {}
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

const VALID_AREAS: readonly AreaId[] = ['usage', 'quotas', 'forensics', 'archive', 'pipeline', 'system']
const doors = site.portal.doors

function readInitialArea(): AreaId {
  if (typeof window === 'undefined') return 'usage'
  const param = new URLSearchParams(window.location.search).get('area')
  if (param && (VALID_AREAS as readonly string[]).includes(param)) {
    return param as AreaId
  }
  return 'usage'
}

export function PalimpsestWorkspace() {
  const [area, setArea] = useState<AreaId>(readInitialArea)
  const [selectedLanes, setSelectedLanes] = useState<string[] | null>(null)
  const [selectedModels, setSelectedModels] = useState<string[] | null>(null)
  const [project, setProject] = useState<string>('all projects')
  const usageActive = area === 'usage'
  const operations = useOperations(AREA_ROUTES[area])
  const snapshots = useBoardSnapshots(area)
  const forensics = useForensics(area === 'forensics')
  const [from, setFrom] = useState(import.meta.env.VITE_SHOWCASE ? showcaseRange.from : '')
  const [to, setTo] = useState(import.meta.env.VITE_SHOWCASE ? showcaseRange.to : '')
  const [preset, setPreset] = useState('')
  const rangeInitialized = useRef(Boolean(import.meta.env.VITE_SHOWCASE))
  const effectiveProject = project === 'all projects' ? undefined : project
  const weeks = useLiveResponse<CaptureEnvelope<{ week_start_local_date: string; week_end_local_date: string; week_state: string }>>(
    COMMON_REQUESTS['cap-forensics-weekly'], 30000, usageActive || area === 'quotas',
  )
  const liveHealth = useLiveResponse<HealthCapture>(COMMON_REQUESTS['health'], 30000)
  const liveComponentHealth = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['component-health'], 30000, area === 'system')
  const liveDailyState = useLiveResponse<CaptureEnvelope<UsageDailyStateRow>>(COMMON_REQUESTS['usage-daily-state'], 30000)
  const liveClaudeAlerts = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['claude-alerts'], 30000)
  const liveTokenAlerts = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['claude-token-check-alerts'], 30000)
  const activityUrl = agentActivityRequest({
    project: effectiveProject,
    lanes: selectedLanes,
    models: selectedModels,
  })
  const liveActivity = useLiveResponse<CaptureEnvelope>(activityUrl, 30000, usageActive)
  const liveClaudeUsage = useLiveResponse<{ ok?: boolean }>(COMMON_REQUESTS['claude-usage-latest'], 30000, usageActive || area === 'quotas')
  const weeksReady = weeks.isSuccess && weeks.data?.ok !== false
  const currentWeek = weeksReady ? weeks.data?.rows?.find(row => row.week_state === 'current') : undefined
  const lastWeek = weeksReady ? weeks.data?.rows?.find(row => row.week_state === 'finished') : undefined
  const fourthWeek = weeksReady ? weeks.data?.rows?.[3] : undefined
  const weeksError = usageActive && (weeks.isError || weeks.data?.ok === false)
    ? weeks.error?.message || weeks.data?.error?.message || 'Usage weeks unavailable'
    : usageActive && weeksReady && (!currentWeek?.week_start_local_date || !currentWeek.week_end_local_date)
      ? 'Current usage week not reported'
      : ''
  useEffect(() => {
    if (weeksError) logError(new Error(weeksError), { source: 'Palimpsest usage weeks' })
  }, [weeksError])
  const presetsAvailable = {
    current: Boolean(currentWeek?.week_start_local_date && currentWeek.week_end_local_date),
    last: Boolean(lastWeek?.week_start_local_date && lastWeek.week_end_local_date),
    four: Boolean(fourthWeek?.week_start_local_date && currentWeek?.week_end_local_date),
  }
  const selectPreset = (choice: string) => {
    const start = choice === 'current' ? currentWeek : choice === 'last' ? lastWeek : choice === 'four' ? fourthWeek : undefined
    const end = choice === 'last' ? lastWeek : currentWeek
    if (!start?.week_start_local_date || !end?.week_end_local_date) return
    rangeInitialized.current = true
    setFrom(start.week_start_local_date)
    setTo(end.week_end_local_date)
    setPreset(choice)
  }
  useEffect(() => {
    if (!rangeInitialized.current && currentWeek?.week_start_local_date && currentWeek.week_end_local_date) {
      rangeInitialized.current = true
      setFrom(currentWeek.week_start_local_date)
      setTo(currentWeek.week_end_local_date)
      setPreset('current')
    }
  }, [currentWeek?.week_start_local_date, currentWeek?.week_end_local_date])
  const usageFilterRange = useMemo<UsageRange>(() => ({
    from,
    to,
    project: effectiveProject,
    lanes: selectedLanes,
    models: selectedModels,
  }), [from, to, effectiveProject, selectedLanes, selectedModels])
  const usageRange = useUsageRange(usageFilterRange, usageActive)
  const optionsEnabled = usageActive && Boolean(from && to)
  const projectOptionsQuery = new URLSearchParams({ view: 'projects', from, to })
  const liveProjectOptions = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/usage?${projectOptionsQuery}`, 30000, optionsEnabled)
  const laneOptionsQuery = new URLSearchParams({ view: 'daily-by-lane-series', from, to })
  const liveLaneOptions = useLiveResponse<CaptureEnvelope<UsageLaneSeriesRow>>(`/upstream/palimpsest/api/usage?${laneOptionsQuery}`, 30000, optionsEnabled)
  const modelOptionsQuery = new URLSearchParams({ view: 'models', from, to })
  const liveModelOptions = useLiveResponse<CaptureEnvelope<UsageModelRow>>(`/upstream/palimpsest/api/usage?${modelOptionsQuery}`, 30000, optionsEnabled)
  const blockQuery = new URLSearchParams({ view: 'block-composition', from, to })
  appendUsageFilters(blockQuery, usageFilterRange)
  const liveBlocks = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/forensics?${blockQuery}`, 30000, optionsEnabled)
  const liveErrors = [
    ['health', liveHealth],
    ...(area === 'system' ? [['component health', liveComponentHealth]] : []),
    ['daily state', liveDailyState],
    ['Claude alerts', liveClaudeAlerts],
    ['token-check alerts', liveTokenAlerts],
    ...(usageActive ? [
      ['activity', liveActivity],
      ['block composition', liveBlocks],
      ['project options', liveProjectOptions],
      ['lane options', liveLaneOptions],
      ['model options', liveModelOptions],
    ] : []),
    ...(usageActive || area === 'quotas' ? [['Claude usage', liveClaudeUsage]] : []),
  ].flatMap(([name, result]) => {
    if (typeof name !== 'string' || !result || typeof result !== 'object' || !('isError' in result) || !('data' in result)) return []
    const payload = result.data as { ok?: boolean } | undefined
    return result.isError || payload?.ok === false ? [`${name} unavailable`] : []
  }).join('; ')
  useEffect(() => {
    if (liveErrors) logError(new Error(liveErrors), { source: 'Palimpsest live responses' })
  }, [liveErrors])
  const apiData: Record<string, unknown> = {
    ...operations.data,
    ...snapshots.data,
    ...forensics.data,
    'cap-forensics-weekly': weeks.isError || weeks.data?.ok === false ? undefined : weeks.data,
    ...usageRange.data,
    'block-composition': liveBlocks.isError || liveBlocks.data?.ok === false ? undefined : liveBlocks.data,
    'project-options': liveProjectOptions.isError || liveProjectOptions.data?.ok === false ? undefined : liveProjectOptions.data,
    'lane-options': liveLaneOptions.isError || liveLaneOptions.data?.ok === false ? undefined : liveLaneOptions.data,
    'model-options': liveModelOptions.isError || liveModelOptions.data?.ok === false ? undefined : liveModelOptions.data,
    health: liveHealth.isError || liveHealth.data?.ok === false ? undefined : liveHealth.data,
    'component-health': liveComponentHealth.isError || liveComponentHealth.data?.ok === false ? undefined : liveComponentHealth.data,
    'usage-daily-state': liveDailyState.isError || liveDailyState.data?.ok === false ? undefined : liveDailyState.data,
    'claude-alerts': liveClaudeAlerts.isError || liveClaudeAlerts.data?.ok === false ? undefined : liveClaudeAlerts.data,
    'claude-token-check-alerts': liveTokenAlerts.isError || liveTokenAlerts.data?.ok === false ? undefined : liveTokenAlerts.data,
    'activity-by-agent': liveActivity.isError || liveActivity.data?.ok === false ? undefined : liveActivity.data,
    'claude-usage-latest': liveClaudeUsage.isError || liveClaudeUsage.data?.ok === false ? undefined : liveClaudeUsage.data,
  }
  // A range-bound card waits until the first range is chosen and every read it shows settles.
  // A date the reader clears afterward starts no read, so it is not a loading state.
  const awaitingRange = !rangeInitialized.current && !weeksError
  const readPending = (route: string) => awaitingRange || Boolean(usageRange.pending[route])
  const summaryPending = readPending('usage-summary')
  const trendPending = readPending('usage-daily-by-lane-series')
  const costPending = readPending('usage-cost-by-provider-series') || summaryPending
  const dailyPending = trendPending || readPending('usage-daily-by-lane')
  const modelsPending = readPending('usage-models') || summaryPending
  const flowPending = readPending('usage-flow') || readPending('usage-flow-nodes')
  const calendarPending = readPending('usage-calendar')
  const projectsPending = readPending('projects')
  const blocksPending = awaitingRange || (Boolean(from && to) && liveBlocks.isPending)
  const activityPending = liveActivity.isPending
  const claudeUsagePending = liveClaudeUsage.isPending
  const usagePending = useMemo(() => ({
    summary: summaryPending,
    trend: trendPending,
    daily: dailyPending,
    cost: costPending,
    models: modelsPending,
    flow: flowPending,
    calendar: calendarPending,
    blocks: blocksPending,
    activityWindows: activityPending,
    projects: projectsPending,
    claudeUsage: claudeUsagePending,
  }), [summaryPending, trendPending, dailyPending, costPending, modelsPending, flowPending, calendarPending, blocksPending, activityPending, projectsPending, claudeUsagePending])
  const [sourceModal, setSourceModal] = useState<{ id: string; match?: { field: string; value: string } | null } | null>(null)
  const [modalChain, setModalChain] = useState<ChartOrModalSpec[]>([])

  useEffect(() => {
    if (!import.meta.env.VITE_SHOWCASE) document.title = (strings as { page_title?: string }).page_title || 'Palimpsest'
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const next = readInitialArea()
      if (next === area) return
      setArea(next)
      setSourceModal(null)
      setModalChain([])
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [area])

  const selectArea = useCallback((nextArea: AreaId) => {
    setArea(nextArea)
    setModalChain([])
    const url = new URL(window.location.href)
    url.searchParams.set('area', nextArea)
    window.history.pushState(null, '', url)
  }, [])

  const openSource = useCallback((id: string, match?: { field: string; value: string }) => {
    setSourceModal({ id, match: match ?? null })
  }, [])

  const closeSource = useCallback(() => {
    setSourceModal(null)
  }, [])

  const openModal = useCallback((spec: ChartOrModalSpec) => {
    setModalChain([spec])
  }, [])

  const closeModal = useCallback(() => {
    setModalChain([])
  }, [])

  const backModal = useCallback(() => {
    setModalChain(prev => prev.slice(0, -1))
  }, [])

  const drillModal = useCallback((nextSpec: ChartOrModalSpec) => {
    setModalChain(prev => [...prev, nextSpec])
  }, [])

  const health = apiData.health as HealthCapture | undefined
  const dailyStateEnvelope = apiData['usage-daily-state'] as CaptureEnvelope<UsageDailyStateRow> | undefined
  const dailyState = dailyStateEnvelope?.rows?.[0] ?? null
  const tokenAlertEnvelope = apiData['claude-token-check-alerts'] as CaptureEnvelope<Record<string, unknown>> | undefined

  // A value whose read has not settled reads as loading, not as unreported.
  const unservedHealth = liveHealth.isPending ? 'loading' : NOT_REPORTED
  const headerEngine = health?.engine_state ? `engine ${health.engine_state}` : unservedHealth
  const headerLastIndexed = health?.last_tick_at ? `last tick ${formatLocalTimestamp(health.last_tick_at)}` : unservedHealth
  const headerGenerations = health?.open_generations != null ? `${formatCount(health.open_generations)} tracked files` : unservedHealth
  const headerRows = dailyState?.usage_rows != null ? `${formatCount(dailyState.usage_rows)} ${displayLabel(LABELS, 'usage_rows')}` : liveDailyState.isPending ? 'loading' : NOT_REPORTED
  const headerStatus = health?.degraded == null ? unservedHealth : health.degraded ? 'degraded' : 'live'
  const claudeAlertEnvelope = apiData['claude-alerts'] as CaptureEnvelope<Record<string, unknown>> | undefined
  // The same two served counts the System page lists, side by side; nothing is added up here.
  const openAlertsText = [
    claudeAlertEnvelope?.available != null ? `${formatCount(claudeAlertEnvelope.available)} claude` : `${liveClaudeAlerts.isPending ? 'loading' : NOT_REPORTED} claude`,
    tokenAlertEnvelope?.available != null ? `${formatCount(tokenAlertEnvelope.available)} token count` : `${liveTokenAlerts.isPending ? 'loading' : NOT_REPORTED} token count`,
  ].join(' · ')

  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={palimpsestPages}
      sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door}
      currentDoor="palimpsest" currentPage={area} onPage={id => selectArea(id as AreaId)}>
      <WorkspaceFrame>
        {weeksError && <RecessedWell tone="critical" role="alert">{weeksError}</RecessedWell>}
        {liveErrors && <RecessedWell tone="critical" role="alert">{liveErrors}</RecessedWell>}
        {usageRange.errorText && (
          <RecessedWell tone="critical" role="alert">
            {usageRange.errorText}
          </RecessedWell>
        )}
        {[operations.errorText, snapshots.errorText, forensics.errorText].filter(Boolean).map(error => (
          <RecessedWell key={error} tone="critical" role="alert">{error}</RecessedWell>
        ))}
        <StatusStrip actions={
          <Button variant="consequential" size="small" data-align="end" onClick={() => selectArea('system')}>
            ▲ open alerts {openAlertsText}
          </Button>
        }>
          <RecessedWell
            tone={health?.engine_state === 'running' ? 'ok' : 'quiet'}
            statusIcon={health?.engine_state === 'running' ? 'working' : 'idle'}
            tooltip={wellTips.header_engine}
            tipPos="below"
            ariaLabel={`${headerEngine}. ${wellTips.header_engine ?? ''}`}
          >
            <span>{headerEngine}</span>
          </RecessedWell>
          <RecessedWell
            tone="quiet"
            utilityIcon="session"
            tooltip={wellTips.header_tick}
            tipPos="below"
            ariaLabel={`${headerLastIndexed}. ${wellTips.header_tick ?? ''}`}
          >
            <span>{headerLastIndexed}</span>
          </RecessedWell>
          <RecessedWell
            tone="frost"
            utilityIcon="sync"
            tooltip={wellTips.header_generations}
            tipPos="below"
            ariaLabel={`${headerGenerations}. ${wellTips.header_generations ?? ''}`}
          >
            <span>{headerGenerations}</span>
          </RecessedWell>
          <RecessedWell
            tone="frost"
            utilityIcon="tokens"
            tooltip={wellTips.header_rows}
            tipPos="below"
            ariaLabel={`${headerRows}. ${wellTips.header_rows ?? ''}`}
          >
            <span>{headerRows}</span>
          </RecessedWell>
          <RecessedWell
            tone={health?.degraded == null ? 'quiet' : health.degraded ? 'warning' : 'ok'}
            statusIcon={health?.degraded == null ? 'idle' : health.degraded ? 'attention' : 'completed'}
            tooltip={wellTips.header_capture}
            tipPos="below"
            ariaLabel={`${headerStatus}. ${wellTips.header_capture ?? ''}`}
          >
            <span>{headerStatus}</span>
          </RecessedWell>
        </StatusStrip>
        {import.meta.env.VITE_SHOWCASE && <p className="cortex-visitor-intro">{visitorPages.palimpsest[area]}</p>}

        {area === 'usage' && (
          <UsageArea
            apiData={apiData}
            pending={usagePending}
            preset={preset}
            onPreset={selectPreset}
            presetsAvailable={presetsAvailable}
            from={from}
            to={to}
            onFromChange={value => { rangeInitialized.current = true; setPreset(''); setFrom(value) }}
            onToChange={value => { rangeInitialized.current = true; setPreset(''); setTo(value) }}
            selectedLanes={selectedLanes}
            onLanesChange={setSelectedLanes}
            selectedModels={selectedModels}
            onModelsChange={setSelectedModels}
            project={project}
            onProject={setProject}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'quotas' && (
          <QuotasArea
            apiData={apiData}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'forensics' && (
          <ForensicsArea
            apiData={apiData}
            pending={forensics.pending}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'archive' && (
          <ArchiveArea
            apiData={apiData}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'pipeline' && (
          <PipelineArea
            apiData={apiData}
            pending={{
              ...operations.pending,
              ...snapshots.pending,
              health: liveHealth.isPending,
              'usage-daily-state': liveDailyState.isPending,
            }}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'system' && (
          <SystemArea
            apiData={apiData}
            pending={{
              ...operations.pending,
              health: liveHealth.isPending,
              'component-health': liveComponentHealth.isPending,
              'claude-alerts': liveClaudeAlerts.isPending,
              'claude-token-check-alerts': liveTokenAlerts.isPending,
            }}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        <SourceDialog
          sourceId={sourceModal?.id ?? null}
          match={sourceModal?.match ?? null}
          project={project}
          range={usageFilterRange}
          apiData={apiData}
          pendingRoutes={{
            ...usageRange.pending,
            ...operations.pending,
            ...snapshots.pending,
            ...forensics.pending,
            'cap-forensics-weekly': weeks.isPending,
            'block-composition': Boolean(from && to) && liveBlocks.isPending,
            'activity-by-agent': liveActivity.isPending,
            'claude-usage-latest': liveClaudeUsage.isPending,
            'usage-daily-state': liveDailyState.isPending,
            'claude-alerts': liveClaudeAlerts.isPending,
            'claude-token-check-alerts': liveTokenAlerts.isPending,
            health: liveHealth.isPending,
            'component-health': liveComponentHealth.isPending,
          }}
          onClose={closeSource}
        />

        <DetailModal
          chain={modalChain}
          onClose={closeModal}
          onBack={backModal}
          onDrill={drillModal}
        />
      </WorkspaceFrame>
    </SiteShell>
  )
}
