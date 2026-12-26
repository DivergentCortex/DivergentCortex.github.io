import { useCallback, useEffect, useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { SiteShell } from '@/core/layout/SiteShell'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import site from '../../config/site.json'
import visitorPages from '../../config/visitor-pages.json'
import strings from './config/page-text.json'
import { telemetryPages } from './pages'
import { CpuArea } from './areas/CpuArea'
import { GpuArea } from './areas/GpuArea'
import { LabArea } from './areas/LabArea'
import { NetworkArea } from './areas/NetworkArea'
import { OverviewArea } from './areas/OverviewArea'
import { ProcessesArea } from './areas/ProcessesArea'
import { ThermalsArea } from './areas/ThermalsArea'
import { HeaderReadouts } from './controls/HeaderReadouts'
import { AREA_ROUTES, HEADER_ROUTES } from './data/routes'
import { useTelemetryData } from './data/useTelemetryData'
import { HelpDialog } from './popouts/HelpDialog'
import { RowsDialog } from './popouts/RowsDialog'
import type { AreaId, RowsSpec } from './data/types'

const VALID_AREAS: readonly AreaId[] = ['overview', 'cpu', 'gpu', 'thermals', 'network', 'processes', 'lab']
const doors = site.portal.doors
const timeRanges = [
  { id: '900', label: '15 min' }, { id: '3600', label: '1 hour' },
  { id: '21600', label: '6 hours' }, { id: '86400', label: '24 hours' },
] as const

function readInitialArea(): AreaId {
  if (typeof window === 'undefined') return 'overview'
  const param = new URLSearchParams(window.location.search).get('area')
  return param && (VALID_AREAS as readonly string[]).includes(param) ? param as AreaId : 'overview'
}

export function TelemetryWorkspace() {
  const [area, setArea] = useState<AreaId>(readInitialArea)
  const [range, setRange] = useState('900')
  const [gpu, setGpu] = useState('nvidia')
  const [idleCpu, setIdleCpu] = useState<string>()
  const { apiData, errorText, devices, selectedGpu, idleCpus, selectedIdleCpu, definitions, requestPath } = useTelemetryData(
    AREA_ROUTES[area], Number(range), area === 'gpu' ? gpu : 'nvidia', area === 'thermals', idleCpu,
  )
  const [help, setHelp] = useState<{ id: string; route?: string } | null>(null)
  const openHelp = useCallback((id: string, route?: string) => setHelp({ id, route }), [])
  const [rowsSpec, setRowsSpec] = useState<RowsSpec | null>(null)

  useEffect(() => {
    if (!import.meta.env.VITE_SHOWCASE) document.title = (strings as { page_title?: string }).page_title || 'Telemetry'
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const next = readInitialArea()
      if (next === area) return
      setArea(next)
      setHelp(null)
      setRowsSpec(null)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [area])

  const selectArea = useCallback((next: AreaId) => {
    if (next === readInitialArea()) return

    setArea(next)
    setHelp(null)
    setRowsSpec(null)
    const url = new URL(window.location.href)
    url.searchParams.set('area', next)
    window.history.pushState(null, '', url)
  }, [])

  const headerReady = HEADER_ROUTES.every(routeId => apiData[routeId] !== undefined)
  // The idle-state history follows the processor picker, so its own card waits and the area stays drawn.
  const areaReady = AREA_ROUTES[area].every(routeId => routeId === 'history_cpu_idle' || apiData[routeId] !== undefined)

  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={telemetryPages}
      sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door}
      currentDoor="telemetry" currentPage={area} onPage={id => selectArea(id as AreaId)}
      tray={<div className="cortex-tray">
        {area === 'gpu' && selectedGpu && devices.length > 1 && <SegmentedButtons label="GPU device"
          options={devices} value={selectedGpu.id} onChange={next => { setGpu(next); setHelp(null); setRowsSpec(null) }} />}
        {area !== 'processes' && (import.meta.env.VITE_SHOWCASE
          ? <RecessedWell tone="quiet">Captured telemetry</RecessedWell>
          : <SegmentedButtons label="Telemetry history range" options={timeRanges} value={range} onChange={setRange} />)}
      </div>}>
      <WorkspaceFrame shellFill>
        {import.meta.env.VITE_SHOWCASE && <p className="cortex-visitor-intro">{visitorPages.telemetry[area]}</p>}
        {errorText && <RecessedWell tone="warning" role="status">{import.meta.env.VITE_SHOWCASE ? 'Telemetry snapshot unavailable.' : 'Some Netdata readings are unavailable.'} <span title={errorText}>See the affected readings for details.</span></RecessedWell>}
        {area !== 'network' && headerReady && <HeaderReadouts apiData={apiData} />}

        {!areaReady && <ContentState status="loading" />}
        {areaReady && area === 'overview' && <OverviewArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} onSelectArea={selectArea} />}
        {areaReady && area === 'cpu' && <CpuArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec}
          idleCpus={idleCpus} idleCpu={selectedIdleCpu?.id} onIdleCpu={setIdleCpu} />}
        {areaReady && area === 'gpu' && <GpuArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} amd={selectedGpu?.amd ?? false} />}
        {areaReady && area === 'thermals' && <ThermalsArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'network' && <NetworkArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} rangeSeconds={Number(range)} />}
        {areaReady && area === 'processes' && <ProcessesArea apiData={apiData} onHelp={openHelp} onRows={setRowsSpec} />}
        {areaReady && area === 'lab' && <LabArea apiData={apiData} onHelp={openHelp} />}

        <HelpDialog helpId={help?.id ?? null} route={help?.route} apiData={apiData}
          definitions={definitions} requestPath={requestPath} onClose={() => setHelp(null)} />
        <RowsDialog spec={help ? null : rowsSpec} apiData={apiData} onHelp={openHelp} onClose={() => setRowsSpec(null)} />
      </WorkspaceFrame>
    </SiteShell>
  )
}
