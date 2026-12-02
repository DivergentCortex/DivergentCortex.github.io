import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { StatusStrip, WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { ArchiveArea } from './boards/ArchiveBoard'
import { PipelineArea } from './boards/PipelineBoard'
import { QuotasArea } from './boards/QuotasBoard'
import { SystemArea } from './boards/SystemBoard'
import { UsageArea } from './boards/UsageBoard'
import { AREA_ROUTES, illustrativeNote, loadCaptureRoute } from './data/captureLoader'
import { DetailModal } from './popouts/DetailModal'
import { formatCount, formatLocalTimestamp, NOT_REPORTED } from './format/format'
import { SiteShell } from '@/core/layout/SiteShell'
import { displayLabel, type LabelMap } from '@/core/format/labels'
import site from '@palimpsest/site'
import { SourceDialog } from './popouts/SourceDialog'
import type { AreaId, CaptureEnvelope, ChartOrModalSpec, HealthCapture, UsageDailyStateRow } from './data/types'

const LABELS: LabelMap = (strings as unknown as { labels?: LabelMap }).labels ?? {}

const VALID_AREAS: readonly AreaId[] = ['usage', 'quotas', 'archive', 'pipeline', 'system']
const siteDoors = site.portal.doors
const palimpsestPages = site.pages.filter(page => page.door === 'palimpsest')
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

function readInitialArea(): AreaId {
  const param = new URLSearchParams(window.location.search).get('area')
  if (param && (VALID_AREAS as readonly string[]).includes(param)) {
    return param as AreaId
  }
  return 'usage'
}

export function PalimpsestWorkspace() {
  const [area, setArea] = useState<AreaId>(readInitialArea)
  const [range, setRange] = useState<number>(14)
  const [srcOff, setSrcOff] = useState<Record<string, boolean>>({})
  const [project, setProject] = useState<string>('all projects')
  const [apiData, setApiData] = useState<Record<string, unknown>>({})
  const [configError, setConfigError] = useState<string>('')
  const [sourceModal, setSourceModal] = useState<{ id: string; match?: { field: string; value: string } | null } | null>(null)
  const [modalChain, setModalChain] = useState<ChartOrModalSpec[]>([])
  const showHarness = true

  useEffect(() => {
    document.title = strings.page_title || 'Palimpsest'
  }, [])

  useEffect(() => {
    const onPopState = () => setArea(readInitialArea())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let cancelled = false
    const needed = AREA_ROUTES[area]
    Promise.all(
      needed.map(routeId =>
        loadCaptureRoute(routeId).then(
          body => [routeId, body] as const,
          error => [routeId, { error: { code: 'fetch_failed', message: error instanceof Error ? error.message : String(error) } }] as const,
        ),
      ),
    )
      .then(entries => {
        if (cancelled) return
        setApiData(prev => {
          const next = { ...prev }
          for (const [routeId, body] of entries) {
            next[routeId] = body
          }
          return next
        })
      })
      .catch(error => {
        if (cancelled) return
        setConfigError(error instanceof Error ? error.message : String(error))
      })
    return () => {
      cancelled = true
    }
  }, [area])

  const selectArea = useCallback((nextArea: AreaId) => {
    setArea(nextArea)
    setModalChain([])
    const url = new URL(window.location.href)
    url.searchParams.set('area', nextArea)
    window.history.replaceState(null, '', url.toString())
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
  const illustrative = Object.keys(apiData).map(illustrativeNote).find(note => note != null) ?? null
  const headerStatus = `${health ? (health.degraded ? 'degraded' : 'captured') : NOT_REPORTED}${illustrative ? ' · illustrative data' : ''}`
  const claudeAlertEnvelope = apiData['claude-alerts'] as CaptureEnvelope<Record<string, unknown>> | undefined
  // The same two served counts the System page lists, side by side; nothing is added up here.
  const openAlertsText = [
    claudeAlertEnvelope?.available != null ? `${formatCount(claudeAlertEnvelope.available)} claude` : `${NOT_REPORTED} claude`,
    tokenAlertEnvelope?.available != null ? `${formatCount(tokenAlertEnvelope.available)} token-check` : `${NOT_REPORTED} token-check`,
  ].join(' · ')

  return (
    <SiteShell siteName={site.site.name} doors={siteDoors} pages={palimpsestPages} sitePages={site.pages}
      currentDoor="palimpsest" currentPage={area} homeHref={site.home} homeDoor={site.home_door} onPage={id => selectArea(id as AreaId)}>
      <WorkspaceFrame>
          {configError && (
            <RecessedWell tone="critical" role="alert">
              {configError}
            </RecessedWell>
          )}
          <StatusStrip actions={
            <Button variant="consequential" size="small" data-align="end" onClick={() => selectArea('system')}>
              ▲ open alerts {openAlertsText}
            </Button>
          }>
            <RecessedWell
              tone="ok"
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
              tone={health?.degraded ? 'warning' : 'ok'}
              statusIcon={health?.degraded ? 'attention' : 'completed'}
              tooltip={illustrative ?? wellTips.header_capture}
              tipPos="below"
              ariaLabel={`${headerStatus}. ${wellTips.header_capture ?? ''}`}
            >
              <span>{headerStatus}</span>
            </RecessedWell>
          </StatusStrip>

          {area === 'usage' && (
            <UsageArea
              apiData={apiData}
              range={range}
              onRange={setRange}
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
            apiData={apiData}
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
