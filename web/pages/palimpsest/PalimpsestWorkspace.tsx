import { useCallback, useEffect, useRef, useState } from 'react'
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
import { PipelineArea } from './boards/PipelineBoard'
import { QuotasArea } from './boards/QuotasBoard'
import { SystemArea } from './boards/SystemBoard'
import { UsageArea } from './boards/UsageBoard'
import { AREA_ROUTES, COMMON_REQUESTS, type AreaId } from './data/liveRequests'
import { useBoardSnapshots } from './data/useBoardSnapshots'
import { useOperations } from './data/useOperations'
import { useUsageRange } from './data/useUsageRange'
import { DetailModal } from './popouts/DetailModal'
import { SourceDialog } from './popouts/SourceDialog'
import { formatCount, formatLocalTimestamp, NOT_REPORTED } from './format/format'
import type { CaptureEnvelope, ChartOrModalSpec, HealthCapture, UsageDailyStateRow } from './data/types'

const LABELS: LabelMap = (strings as unknown as { labels?: LabelMap }).labels ?? {}
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

const VALID_AREAS: readonly AreaId[] = ['usage', 'quotas', 'archive', 'pipeline', 'system']
const doors = site.portal.doors

function readInitialArea(): AreaId {
  const param = new URLSearchParams(window.location.search).get('area')
  if (param && (VALID_AREAS as readonly string[]).includes(param)) {
    return param as AreaId
  }
  return 'usage'
}

export function PalimpsestWorkspace() {
  const [area, setArea] = useState<AreaId>(readInitialArea)
  const [srcOff, setSrcOff] = useState<Record<string, boolean>>({})
  const [project, setProject] = useState<string>('all projects')
  const usageActive = area === 'usage'
  const operations = useOperations(AREA_ROUTES[area])
  const snapshots = useBoardSnapshots(area)
  const [from, setFrom] = useState(import.meta.env.VITE_SHOWCASE ? showcaseRange.from : '')
  const [to, setTo] = useState(import.meta.env.VITE_SHOWCASE ? showcaseRange.to : '')
  const [preset, setPreset] = useState('')
  const rangeInitialized = useRef(Boolean(import.meta.env.VITE_SHOWCASE))
  const weeks = useLiveResponse<CaptureEnvelope<{ week_start_local_date: string; week_end_local_date: string; week_state: string }>>(
    COMMON_REQUESTS['cap-forensics-weekly'], 30000, usageActive || area === 'quotas',
  )
  const liveHealth = useLiveResponse<HealthCapture>(COMMON_REQUESTS['health'], 30000)
  const liveComponentHealth = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['component-health'], 30000, area === 'system')
  const liveDailyState = useLiveResponse<CaptureEnvelope<UsageDailyStateRow>>(COMMON_REQUESTS['usage-daily-state'], 30000)
  const liveClaudeAlerts = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['claude-alerts'], 30000)
  const liveTokenAlerts = useLiveResponse<CaptureEnvelope>(COMMON_REQUESTS['claude-token-check-alerts'], 30000)
  const activityQuery = new URLSearchParams()
  if (project !== 'all projects') activityQuery.set('project', project)
  const liveActivity = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/agent/activity-by-agent?${activityQuery}`, 30000, usageActive)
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
  const usageRange = useUsageRange({ from, to, project: project === 'all projects' ? undefined : project }, usageActive)
  const projectOptionsQuery = new URLSearchParams({ view: 'projects', from, to })
  const liveProjectOptions = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/usage?${projectOptionsQuery}`, 30000, usageActive && Boolean(from && to))
  const blockQuery = new URLSearchParams({ view: 'block-composition', from, to })
  const liveBlocks = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/forensics?${blockQuery}`, 30000, usageActive && Boolean(from && to))
  const liveErrors = [
    ['health', liveHealth],
    ...(area === 'system' ? [['component health', liveComponentHealth]] : []),
    ['daily state', liveDailyState],
    ['Claude alerts', liveClaudeAlerts],
    ['token-check alerts', liveTokenAlerts],
    ...(usageActive ? [['activity', liveActivity], ['block composition', liveBlocks], ['project options', liveProjectOptions]] : []),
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
    'cap-forensics-weekly': weeks.isError || weeks.data?.ok === false ? undefined : weeks.data,
    ...usageRange.data,
    'block-composition': liveBlocks.isError || liveBlocks.data?.ok === false ? undefined : liveBlocks.data,
    'project-options': liveProjectOptions.isError || liveProjectOptions.data?.ok === false ? undefined : liveProjectOptions.data,
    health: liveHealth.isError || liveHealth.data?.ok === false ? undefined : liveHealth.data,
    'component-health': liveComponentHealth.isError || liveComponentHealth.data?.ok === false ? undefined : liveComponentHealth.data,
    'usage-daily-state': liveDailyState.isError || liveDailyState.data?.ok === false ? undefined : liveDailyState.data,
    'claude-alerts': liveClaudeAlerts.isError || liveClaudeAlerts.data?.ok === false ? undefined : liveClaudeAlerts.data,
    'claude-token-check-alerts': liveTokenAlerts.isError || liveTokenAlerts.data?.ok === false ? undefined : liveTokenAlerts.data,
    'activity-by-agent': liveActivity.isError || liveActivity.data?.ok === false ? undefined : liveActivity.data,
    'claude-usage-latest': liveClaudeUsage.isError || liveClaudeUsage.data?.ok === false ? undefined : liveClaudeUsage.data,
  }
  const [sourceModal, setSourceModal] = useState<{ id: string; match?: { field: string; value: string } | null } | null>(null)
  const [modalChain, setModalChain] = useState<ChartOrModalSpec[]>([])
  const showHarness = true

  useEffect(() => {
    document.title = (strings as { page_title?: string }).page_title || 'Palimpsest'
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

  const toggleSource = useCallback((name: string) => {
    setSrcOff(prev => ({ ...prev, [name]: !prev[name] }))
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

  const headerEngine = health?.engine_state ? `engine ${health.engine_state}` : NOT_REPORTED
  const headerLastIndexed = health?.last_tick_at ? `last tick ${formatLocalTimestamp(health.last_tick_at)}` : NOT_REPORTED
  const headerGenerations = health?.open_generations != null ? `${formatCount(health.open_generations)} open generations` : NOT_REPORTED
  const headerRows = dailyState?.usage_rows != null ? `${formatCount(dailyState.usage_rows)} ${displayLabel(LABELS, 'usage_rows')}` : NOT_REPORTED
  const headerStatus = health?.degraded == null ? NOT_REPORTED : health.degraded ? 'degraded' : 'live'
  const claudeAlertEnvelope = apiData['claude-alerts'] as CaptureEnvelope<Record<string, unknown>> | undefined
  // The same two served counts the System page lists, side by side; nothing is added up here.
  const openAlertsText = [
    claudeAlertEnvelope?.available != null ? `${formatCount(claudeAlertEnvelope.available)} claude` : `${NOT_REPORTED} claude`,
    tokenAlertEnvelope?.available != null ? `${formatCount(tokenAlertEnvelope.available)} token-check` : `${NOT_REPORTED} token-check`,
  ].join(' · ')

  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={palimpsestPages}
      sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door}
      currentDoor="palimpsest" currentPage={area} onPage={id => selectArea(id as AreaId)}>
      <WorkspaceFrame>
        {import.meta.env.VITE_SHOWCASE && <p className="cortex-visitor-intro">{visitorPages.palimpsest[area]}</p>}
        {weeksError && <RecessedWell tone="critical" role="alert">{weeksError}</RecessedWell>}
        {liveErrors && <RecessedWell tone="critical" role="alert">{liveErrors}</RecessedWell>}
        {usageRange.errorText && (
          <RecessedWell tone="critical" role="alert">
            {usageRange.errorText}
          </RecessedWell>
        )}
        {[operations.errorText, snapshots.errorText].filter(Boolean).map(error => (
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

        {area === 'usage' && (
          <UsageArea
            apiData={apiData}
            preset={preset}
            onPreset={selectPreset}
            presetsAvailable={presetsAvailable}
            from={from}
            to={to}
            onFromChange={value => { rangeInitialized.current = true; setPreset(''); setFrom(value) }}
            onToChange={value => { rangeInitialized.current = true; setPreset(''); setTo(value) }}
            srcOff={srcOff}
            onToggleSource={toggleSource}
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
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        {area === 'system' && (
          <SystemArea
            apiData={apiData}
            onOpenSource={openSource}
            onOpenModal={openModal}
          />
        )}

        <SourceDialog
          sourceId={sourceModal?.id ?? null}
          match={sourceModal?.match ?? null}
          project={project}
          range={{ from, to }}
          apiData={apiData}
          pendingRoutes={{
            ...usageRange.pending,
            ...operations.pending,
            ...snapshots.pending,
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
          showHarness={showHarness}
          onClose={closeModal}
          onBack={backModal}
          onDrill={drillModal}
        />
      </WorkspaceFrame>
    </SiteShell>
  )
}
