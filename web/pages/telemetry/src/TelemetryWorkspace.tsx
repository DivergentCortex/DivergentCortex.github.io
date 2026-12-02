import { useCallback, useEffect, useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SiteShell } from '@/core/layout/SiteShell'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import site from '@telemetry/site'
import strings from '@telemetry/strings'
import { CpuArea } from './areas/CpuArea'
import { DiskArea } from './areas/DiskArea'
import { GpuArea } from './areas/GpuArea'
import { LabArea } from './areas/LabArea'
import { OverviewArea } from './areas/OverviewArea'
import { ProcessesArea } from './areas/ProcessesArea'
import { ThermalsArea } from './areas/ThermalsArea'
import { HeaderReadouts } from './controls/HeaderReadouts'
import { AREA_ROUTES, HEADER_ROUTES, illustrativeNote, loadRoute } from './data/load'
import { HelpDialog } from './popouts/HelpDialog'
import { RowsDialog } from './popouts/RowsDialog'
import type { AreaId, Envelope, RowsSpec } from './data/types'

const VALID_AREAS: readonly AreaId[] = ['overview', 'cpu', 'gpu', 'disk', 'thermals', 'processes', 'lab']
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

  const selectArea = useCallback((next: AreaId) => {
    if (next === readInitialArea()) return

    setArea(next)
    setHelp(null)
    setRowsSpec(null)
    const url = new URL(window.location.href)
    url.searchParams.set('area', next)
    window.history.pushState(null, '', url)
  }, [])

  const illustrative = Object.keys(apiData).map(illustrativeNote).find(note => note != null) ?? null
  // Nothing is drawn ahead of its data, so no reading shows as missing while it loads and nothing is pushed down.
  const headerReady = HEADER_ROUTES.every(routeId => apiData[routeId] !== undefined)
  const areaReady = AREA_ROUTES[area].every(routeId => apiData[routeId] !== undefined)

  return (
    <SiteShell siteName={site.site.name} doors={site.portal.doors} pages={telemetryPages} sitePages={site.pages}
      currentDoor="telemetry" currentPage={area} homeHref={site.home} homeDoor={site.home_door} onPage={id => selectArea(id as AreaId)}>
      <WorkspaceFrame>
        {loadError && <RecessedWell tone="critical" role="alert">{loadError}</RecessedWell>}
        {headerReady && <HeaderReadouts apiData={apiData} illustrative={illustrative} />}

        {!areaReady && <ContentState status="loading" />}
        {areaReady && area === 'overview' && <OverviewArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} onSelectArea={selectArea} />}
        {areaReady && area === 'cpu' && <CpuArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'disk' && <DiskArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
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
