import { useEffect } from 'react'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'

type Params = Readonly<Record<string, string | number | boolean | null | undefined>>

export function linchmootRequest(route: string, view: string, params: Params = {}): string {
  const query = new URLSearchParams({ view })
  for (const [key, value] of Object.entries(params)) if (value != null) query.set(key, String(value))
  return `/upstream/linchmoot/api/linchmoot/${route}?${query}`
}

export function useLinchMootResponse<T>(route: string, view: string, params?: Params, enabled = true, interval = 15000) {
  const path = linchmootRequest(route, view, params)
  const result = useLiveResponse<T>(path, interval, enabled)
  const body = result.data as { ok?: boolean; error?: { message?: string } } | undefined
  const error = result.error?.message ?? (body?.ok === false ? body.error?.message ?? 'LinchMoot request failed' : null)
  useEffect(() => {
    if (enabled && error) logError(new Error(error), { source: path })
  }, [enabled, error, path])
  return { data: error || !enabled ? null : result.data ?? null, pending: enabled && result.isPending, error }
}

export interface ServedProject {
  project_path: string
  display_name: string | null
  active_agents?: number | null
}

export function useProjectRegistry() {
  return useLinchMootResponse<{ projects: readonly ServedProject[]; active_project: string | null }>('projects', 'list')
}
