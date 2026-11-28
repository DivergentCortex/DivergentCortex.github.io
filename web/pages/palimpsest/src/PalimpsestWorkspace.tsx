import { useCallback, useEffect, useState } from 'react'
import { RecessedWell } from '../../../../foundation/frontend/src/core/components/RecessedWell'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { ArchiveArea } from './boards/ArchiveBoard'
import { PipelineArea } from './boards/PipelineBoard'
import { QuotasArea } from './boards/QuotasBoard'
import { SystemArea } from './boards/SystemBoard'
import { UsageArea } from './boards/UsageBoard'
import { AREA_ROUTES, loadCaptureRoute } from './data/captureLoader'
import { DetailModal } from './popouts/DetailModal'
import { formatCount, NOT_REPORTED } from './format/format'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import site from '@palimpsest/site'
import { SourceDialog } from './popouts/SourceDialog'
import type { AreaId, CaptureEnvelope, ChartOrModalSpec, HealthCapture, UsageDailyStateRow } from './data/types'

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
  const headerLastIndexed = health?.last_tick_at ? `last tick ${health.last_tick_at}` : NOT_REPORTED
  const headerGenerations = health?.open_generations != null ? `${formatCount(health.open_generations)} open generations` : NOT_REPORTED
  const headerRows = dailyState?.usage_rows != null ? `${formatCount(dailyState.usage_rows)} usage rows` : NOT_REPORTED
  const headerStatus = health ? (health.degraded ? 'degraded' : 'captured') : NOT_REPORTED
  const openAlertsText = tokenAlertEnvelope?.available != null ? String(tokenAlertEnvelope.available) : NOT_REPORTED

  return (
    <SiteShell siteName={site.site.name} doors={siteDoors} pages={palimpsestPages} sitePages={site.pages}
      currentDoor="palimpsest" currentPage={area} homeHref={site.home} onPage={id => selectArea(id as AreaId)}>
      <div
        style={{
          display: 'flex',
          minHeight: '100vh',
          backgroundColor: 'transparent',
          backgroundImage:
            'radial-gradient(ellipse at 82% 78%, rgba(155,107,255,0.13), transparent 52%), radial-gradient(ellipse at 22% 24%, rgba(155,107,255,0.10), transparent 46%)',
          color: '#D6D6E6',
          fontFamily: 'var(--cortex-font-sans)',
          fontSize: '0.9375rem',
          lineHeight: 1.6,
        }}
      >
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {configError && (
            <div className="cortex-tag" data-tone="critical" role="alert">
              {configError}
            </div>
          )}
          <div
            className="cortex-panel"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px 22px',
              flexWrap: 'wrap',
              padding: '10px 28px',
              boxShadow: '0 6px 16px rgba(6,6,12,0.4)',
              fontFamily: 'var(--cortex-font-mono)',
              fontSize: '0.75rem',
              color: '#8A8AA8',
            }}
          >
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
              tooltip={wellTips.header_capture}
              tipPos="below"
              ariaLabel={`${headerStatus}. ${wellTips.header_capture ?? ''}`}
            >
              <span>{headerStatus}</span>
            </RecessedWell>
            <span style={{ flex: 1 }} />
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="consequential"
              data-size="small"
              data-align="end"
              onClick={() => selectArea('system')}
            >
              <span className="cortex-button__face">▲ {openAlertsText} open alerts</span>
            </button>
          </div>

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
        </div>

        <DetailModal
          chain={modalChain}
          showHarness={showHarness}
          onClose={closeModal}
          onBack={backModal}
          onDrill={drillModal}
        />
      </div>
    </SiteShell>
  )
}
