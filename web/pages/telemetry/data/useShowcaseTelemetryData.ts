import { useQuery } from '@tanstack/react-query'
import paths from '../../../../config/paths.json'
import type { Envelope } from './types'
import type { TelemetryRoute } from './routes'

const capturePath = `/${paths.pages.telemetry.data.showcase}`

async function loadCapture({ signal }: { signal: AbortSignal }): Promise<Record<string, Envelope>> {
  const response = await fetch(capturePath, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Telemetry showcase capture unavailable.')
  return response.json() as Promise<Record<string, Envelope>>
}

export function useShowcaseTelemetryData(routes: readonly TelemetryRoute[]) {
  const capture = useQuery({ queryKey: ['showcase-telemetry'], queryFn: loadCapture, staleTime: Infinity })
  const apiData: Record<string, Envelope> = {}
  if (capture.isFetched) {
    for (const route of routes) {
      apiData[route] = capture.data?.[route] ?? { error: {
        code: 'not_captured', message: 'This reading is unavailable in the showcase capture.',
      } }
    }
  }
  return {
    apiData,
    errorText: capture.error?.message ?? '',
    devices: [],
    selectedGpu: undefined,
    idleCpus: [],
    selectedIdleCpu: undefined,
    definitions: {},
    requestPath: () => capturePath,
  }
}
