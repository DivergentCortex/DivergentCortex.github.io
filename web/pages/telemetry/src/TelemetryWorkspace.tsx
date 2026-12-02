import { useCallback, useEffect, useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SiteShell } from '@/core/layout/SiteShell'
import { StatusStrip, WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import site from '@telemetry/site'
import strings from '@telemetry/strings'
import { GpuArea } from './areas/GpuArea'
import { LabArea } from './areas/LabArea'
import { OverviewArea } from './areas/OverviewArea'
import { ProcessesArea } from './areas/ProcessesArea'
import { ThermalsArea } from './areas/ThermalsArea'
import { AREA_ROUTES, illustrativeNote, loadRoute } from './data/load'
import { firstRow, rowsOf, stateOf, text } from './data/served'
import { HelpDialog } from './popouts/HelpDialog'
import { RowsDialog } from './popouts/RowsDialog'
import type { AreaId, Envelope, RowsSpec } from './data/types'

const VALID_AREAS: readonly AreaId[] = ['overview', 'gpu', 'thermals', 'processes', 'lab']
const telemetryPages = site.pages.filter(page => page.door === 'telemetry')

function readInitialArea(): AreaId {
  const param = new URLSearchParams(window.location.search).get('area')
  return param && (VALID_AREAS as readonly string[]).includes(param) ? param as AreaId : 'overview'
}

export function TelemetryWorkspace() {
  const [area, setArea] = useState<AreaId>(readInitialArea)
  const [apiData, setApiData] = useState<Record<string, Envelope>>({})
  const [loadError, setLoadError] = useState('')
  const [help, setHelp] = useState<{ id: string; route?: string } | null>(null)
  const openHelp = useCallback((id: string, route?: string) => setHelp({ id, route }), [])
  const [rowsSpec, setRowsSpec] = useState<RowsSpec | null>(null)

  useEffect(() => {
    document.title = strings.page_title
  }, [])

  useEffect(() => {
    const onPopState = () => {
      setArea(readInitialArea())
      setHelp(null)
      setRowsSpec(null)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const refreshArea = useCallback((activeArea: AreaId) => {
    let cancelled = false
    Promise.all(AREA_ROUTES[activeArea].map(routeId => loadRoute(routeId).then(
      body => [routeId, body] as const,
      error => [routeId, { error: { code: 'fetch_failed', message: error instanceof Error ? error.message : String(error) } }] as const,
    ))).then(entries => {
      if (cancelled) return
      setApiData(previous => ({ ...previous, ...Object.fromEntries(entries) }))
      const failed = entries.find(([, body]) => body.error)
      setLoadError(failed ? `${failed[0]}: ${failed[1].error?.message}` : '')
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => refreshArea(area), [area, refreshArea])

  // Charts are a read of the moment, not a drawing of one: a fresh pull every few seconds lets each
  // trend animate into its new values instead of sitting frozen - real movement wherever the route is
  // live (Netdata-backed), a steady heartbeat on the rest until more routes are wired live too.
  useEffect(() => {
    const timer = window.setInterval(() => refreshArea(area), 5000)
    return () => window.clearInterval(timer)
  }, [area, refreshArea])

  const selectArea = useCallback((next: AreaId) => {
    if (next === readInitialArea()) return

    setArea(next)
    setHelp(null)
    setRowsSpec(null)
    const url = new URL(window.location.href)
    url.searchParams.set('area', next)
    window.history.pushState(null, '', url)
  }, [])

  const summary = firstRow(apiData, 'summary')
  const runtimes = rowsOf(apiData, 'runtimes')
  const illustrative = Object.keys(apiData).map(illustrativeNote).find(note => note != null) ?? null
  const header = strings.header
  // Nothing is drawn ahead of its data, so no reading shows as missing while it loads and nothing is pushed down.
  const stripReady = apiData.summary !== undefined && apiData.runtimes !== undefined
  const areaReady = AREA_ROUTES[area].every(routeId => apiData[routeId] !== undefined)

  const isOverview = area === 'overview'
  const statusStrip = !isOverview && stripReady && (
    <StatusStrip>
      <RecessedWell tone="quiet" valueState={stateOf(summary, undefined, 'model_loaded')} tipPos="below"
        ariaLabel={`${header.model}: ${text(summary?.model_loaded ?? header.no_model)}`}>
        <span>{summary?.model_loaded ? text(summary.model_loaded) : header.no_model}</span>
      </RecessedWell>
      <RecessedWell tone="frost" utilityIcon="tokens" valueState={stateOf(summary, 'tokens_per_second_value_state', 'tokens_per_second')} tipPos="below">
        <span>{header.tokens_per_second} {text(summary?.tokens_per_second)}</span>
      </RecessedWell>
      <RecessedWell tone="frost" valueState={stateOf(summary, 'vram_value_state', 'vram_used_percent')} tipPos="below">
        <span>{header.vram} {text(summary?.vram_used_gb)} / {text(summary?.vram_total_gb, 'GB')} · {text(summary?.vram_used_percent, '%')}</span>
      </RecessedWell>
      <RecessedWell tone="frost" valueState={stateOf(summary, 'gpu_temp_value_state', 'gpu_temp_c')} tipPos="below">
        <span>{header.gpu_temp} {text(summary?.gpu_temp_c, '°C')}</span>
      </RecessedWell>
      {runtimes.map(row => (
        <RecessedWell key={String(row.runtime)} tone="quiet" valueState={stateOf(row, 'runtime_value_state', 'runtime_state')} tipPos="below"
          tooltip={text(row.detail)}>
          <span>{text(row.runtime)} {text(row.runtime_state)}</span>
        </RecessedWell>
      ))}
      <RecessedWell tone={illustrative ? 'warning' : 'ok'} statusIcon={illustrative ? 'attention' : 'completed'}
        valueState={stateOf(summary, 'sample_age_value_state', 'sample_age_seconds')} tooltip={illustrative ?? undefined} tipPos="below">
        <span>{header.sampled} {text(summary?.sample_age_seconds, 's')} ago{illustrative ? ' · illustrative data' : ''}</span>
      </RecessedWell>
    </StatusStrip>
  )

  return (
    <SiteShell siteName={site.site.name} doors={site.portal.doors} pages={telemetryPages} sitePages={site.pages}
      currentDoor="telemetry" currentPage={area} homeHref={site.home} homeDoor={site.home_door} onPage={id => selectArea(id as AreaId)}>
      <WorkspaceFrame>
        {loadError && <RecessedWell tone="critical" role="alert">{loadError}</RecessedWell>}
        {statusStrip}

        {!areaReady && <ContentState status="loading" />}
        {areaReady && area === 'overview' && <OverviewArea apiData={apiData} illustrative={Boolean(illustrative)} onHelp={openHelp} onRows={setRowsSpec} onSelectArea={selectArea} />}
        {areaReady && area === 'gpu' && <GpuArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'thermals' && <ThermalsArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'processes' && <ProcessesArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'lab' && <LabArea apiData={apiData} onHelp={openHelp} />}

        <HelpDialog helpId={help?.id ?? null} route={help?.route} apiData={apiData} onClose={() => setHelp(null)} />
        <RowsDialog spec={rowsSpec} apiData={apiData} onClose={() => setRowsSpec(null)} />
      </WorkspaceFrame>
    </SiteShell>
  )
}
