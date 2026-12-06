import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { fetchResponse, useLiveResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import { telemetryEnvelope, type NetdataResponse } from './netdata'
import { gpuDevices, NETDATA_INVENTORY, telemetryRoutes, type NetdataInventory } from './netdataInventory'
import type { TelemetryRoute } from './routes'
import type { Envelope } from './types'
import { useShowcaseTelemetryData } from './useShowcaseTelemetryData'

const LIVE_REFRESH_MS = 5000
const SHORT_HISTORY_SECONDS = 15 * 60
const SHORT_HISTORY_REFRESH_SECONDS = 5
const LONG_HISTORY_REFRESH_SECONDS = 30
const historyClock = () => Math.floor(Date.now() / 1000 / SHORT_HISTORY_REFRESH_SECONDS) * SHORT_HISTORY_REFRESH_SECONDS

function useLiveTelemetryData(routes: readonly TelemetryRoute[], range = 900, gpu = 'nvidia', allSensors = false, idleCpu?: string) {
  const inventory = useLiveResponse<NetdataInventory>(NETDATA_INVENTORY, 300000)
  const devices = useMemo(() => gpuDevices(inventory.data), [inventory.data])
  const selectedGpu = devices.find(device => device.id === gpu) ?? devices.at(0)
  const idleCpus = useMemo(() => Object.values(inventory.data?.charts ?? {}).filter(item => item.context === 'cpuidle.cpu_cstate_residency_time')
    .map(item => ({ id: item.id, label: item.id.replace(/^cpu\.|_cpuidle$/g, '') }))
    .sort((left, right) => left.label.localeCompare(right.label, undefined, { numeric: true })), [inventory.data])
  const selectedIdleCpu = idleCpus.find(item => item.id === idleCpu) ?? idleCpus.at(0)
  const definitions = useMemo(() => telemetryRoutes(inventory.data, selectedGpu?.id ?? gpu, allSensors, selectedIdleCpu?.id),
    [inventory.data, selectedGpu?.id, gpu, allSensors, selectedIdleCpu?.id])
  const shortHistory = range <= SHORT_HISTORY_SECONDS
  const historyRefreshSeconds = shortHistory ? SHORT_HISTORY_REFRESH_SECONDS : LONG_HISTORY_REFRESH_SECONDS
  const [now, setNow] = useState(historyClock)
  const anchor = Math.floor(now / historyRefreshSeconds) * historyRefreshSeconds
  const refreshedAnchor = useRef(anchor)
  const client = useQueryClient()
  useEffect(() => {
    const updateClock = () => {
      if (!document.hidden) setNow(historyClock())
    }
    const timer = window.setInterval(updateClock, 1000)
    document.addEventListener('visibilitychange', updateClock)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', updateClock)
    }
  }, [])
  const paths = [...new Set(routes.flatMap(route => definitions[route]?.paths ?? []))]
  function requestPath(path: string) {
    const index = path.indexOf('?')
    const query = new URLSearchParams(path.slice(index + 1))
    if (!query.has('points') || query.get('points') === '1') return path
    query.set('after', String(anchor - range))
    query.set('before', String(anchor))
    query.set('points', shortHistory ? '180' : '90')
    return `${path.slice(0, index)}?${query}`
  }
  const results = useQueries({ queries: paths.map(path => {
    const request = requestPath(path)
    return {
      queryKey: request === path ? ['api-response', path] : ['telemetry-history', path, range],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<NetdataResponse>(request, signal),
      refetchInterval: request === path ? LIVE_REFRESH_MS : false as const,
      retry: false,
    }
  }) })
  useEffect(() => {
    if (refreshedAnchor.current === anchor) return
    refreshedAnchor.current = anchor
    void client.invalidateQueries({ queryKey: ['telemetry-history'] })
  }, [anchor, client])
  const responses = new Map(paths.map((path, index) => [path, results[index].isError ? undefined : results[index].data]))
  const pendingPaths = new Set(paths.filter((_, index) => results[index].isPending))
  const failures = new Map(paths.flatMap((path, index) => results[index].error ? [[path, results[index].error!.message]] : []))
  const apiData: Record<string, Envelope> = {}
  for (const route of routes) {
    const definition = definitions[route]
    if (!definition) {
      apiData[route] = { error: { code: 'provider_unavailable', message: 'No live provider supplies this Telemetry view.' } }
      continue
    }
    if (definition.paths.some(path => pendingPaths.has(path))) continue
    const failed = definition.paths.find(path => failures.has(path))
    const data = telemetryEnvelope(definition, responses)
    apiData[route] = definition.paths.every(path => failures.has(path))
      ? { error: { code: 'netdata_unavailable', message: failures.get(failed!) ?? 'Netdata request failed.' } }
      : data
  }
  const errorText = [...new Set(failures.values())].join(' · ')
  useEffect(() => {
    if (errorText) logError(new Error(errorText), { source: 'Telemetry Netdata' })
  }, [errorText])
  return { apiData, errorText, devices, selectedGpu, idleCpus, selectedIdleCpu, definitions, requestPath }
}

export const useTelemetryData: typeof useLiveTelemetryData = import.meta.env.VITE_SHOWCASE
  ? useShowcaseTelemetryData : useLiveTelemetryData
