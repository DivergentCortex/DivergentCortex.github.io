import { useEffect, useState, type ReactNode } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronRight, ChevronsLeft } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { MetricPill, TableFooter } from '@/core/components/DataSurfaces'
import { Select } from '@/core/components/FormControls'
import { RecessedWell, type ValueState } from '@/core/components/RecessedWell'
import { ControlRow, Workspace } from '@/core/layout/Workspace'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import { request, type Collection, type Envelope, type Health, type IndexRun } from './api'

export function LibraryWorkspace({ title, description, children, dashboard = false }: {
  title: string
  description?: string
  children: ReactNode
  dashboard?: boolean
}) {
  return <WorkspaceFrame inset viewportFit={dashboard}>
    <Workspace singleColumn density={dashboard ? 'dashboard' : undefined} title={title} description={description}>{children}</Workspace>
  </WorkspaceFrame>
}

const selectionKey = 'engram.collection'

export const LIBRARY_NAME = 'Engram shared library'

/** Only an explicit null permits an import to create the library. */
export async function findLibrary(signal: AbortSignal): Promise<Collection | null> {
  const page = await request<Envelope<Collection> & { shared_library: Collection | null }>(
    '/api/collections?limit=1', signal,
  )
  if (page.shared_library === undefined) {
    throw new Error('The running Engram service did not report the shared library.')
  }
  return page.shared_library
}

export function useCollections({ global = false, remember = true } = {}) {
  const key = global ? 'engram.search.scope' : selectionKey
  const [selected, setSelected] = useState(global ? 'all' : '')
  useEffect(() => {
    if (!remember || typeof sessionStorage === 'undefined') return
    const saved = sessionStorage.getItem(key)
    if (saved) setSelected(saved)
  }, [key, remember])
  const [offset, setOffset] = useState(0)
  const collections = useQuery({
    queryKey: ['engram', 'collections', offset],
    queryFn: ({ signal }) => request<Envelope<Collection>>('/api/collections?offset=' + offset, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
  function select(value: string) {
    if (remember) sessionStorage.setItem(key, value)
    setSelected(value)
  }
  return { collections, select, selected, offset, setOffset }
}

export function CollectionPicker({ state, all = false, disabled = false }: {
  state: ReturnType<typeof useCollections>; all?: boolean; disabled?: boolean
}) {
  const { collections, selected, select, offset, setOffset } = state
  const options = (collections.data?.rows ?? []).map(row => ({ value: String(row.collection_id), label: row.name }))
  if (all) options.unshift({ value: 'all', label: 'All sources' })
  return <>
    <Select label={all ? 'Search scope' : 'Source collection'} value={selected || (all ? 'all' : '')} options={options}
      placeholder="Choose a collection" onValueChange={select} pending={collections.isPending} disabled={disabled} fitTrigger />
    <PageButtons offset={offset} next={collections.data?.next_offset} onChange={setOffset} />
    {collections.isError && <ContentState status="error" detail={collections.error.message} onRetry={() => void collections.refetch()} />}
  </>
}

export function PageButtons({ offset, next, onChange }: {
  offset: number; next?: number | null; onChange: (offset: number) => void
}) {
  if (!offset && next == null) return null
  return <ControlRow>
    <Button compact variant="quiet" disabled={!offset} onClick={() => onChange(0)}>First page</Button>
    <Button compact variant="quiet" disabled={next == null} onClick={() => { if (next != null) onChange(next) }}>Next page</Button>
  </ControlRow>
}

/** The paging strip under a served table: the served range as an indicator on the left, First and Next page keys on the right. */
export function TablePager({ summary, offset, next, onChange }: {
  summary: string; offset: number; next?: number | null; onChange: (offset: number) => void
}) {
  return <TableFooter summary={<MetricPill tone="frost">{summary}</MetricPill>}>
    <Button compact variant="secondary" disabled={!offset} onClick={() => onChange(0)}><ChevronsLeft aria-hidden="true" /> First page</Button>
    <Button compact variant="secondary" disabled={next == null} onClick={() => { if (next != null) onChange(next) }}>Next page <ChevronRight aria-hidden="true" /></Button>
  </TableFooter>
}

/** A served status word or path as an indicator: the Foundation readout with its state glyph. */
export function Status({ children, tone = 'info' }: { children: string; tone?: ValueState }) {
  return <RecessedWell valueState={tone}>{children}</RecessedWell>
}

export function ServiceStatus() {
  const health = useHealth()
  if (health.isError) return <Status tone="critical">Service unavailable</Status>
  if (!health.data) return <Status>Checking service</Status>
  return <ControlRow>
    <Status tone={health.data.status === 'ok' ? 'ready' : 'warning'}>
      {health.data.status === 'ok' ? 'Service healthy' : 'Service degraded'}
    </Status>
    <RecessedWell valueState={health.data.service_version == null ? 'missing' : 'info'}>{health.data.service_version ?? null}</RecessedWell>
  </ControlRow>
}

export function useHealth() {
  return useQuery({ queryKey: ['engram', 'health'], queryFn: ({ signal }) => request<Health>('/api/health', signal), staleTime: 30_000, placeholderData: keepPreviousData })
}

/** The shared library and its latest index run, for pages that need the served reindex progress. */
export function useSharedLibraryIndexRun() {
  const library = useQuery({
    queryKey: ['engram', 'shared-library'],
    queryFn: ({ signal }) => findLibrary(signal),
    staleTime: 300_000,
    placeholderData: keepPreviousData,
  })
  const collectionId = library.data?.collection_id
  const runs = useQuery({
    queryKey: ['engram', 'index-run', collectionId],
    queryFn: ({ signal }) => {
      if (collectionId === undefined) throw new Error('The shared library is not reported by this service.')
      return request<Envelope<IndexRun>>(`/api/collections/${collectionId}/index-runs`, signal)
    },
    enabled: collectionId !== undefined,
    placeholderData: keepPreviousData,
    refetchInterval: 5000,
    retry: false,
  })
  return { library, runs, latestRun: runs.data?.rows[0] }
}

export function QueryState({ pending, error, empty, children, retry }: {
  pending: boolean; error: Error | null; empty?: string; children: ReactNode; retry?: () => void
}) {
  if (pending) return <ContentState status="loading" />
  if (error) return <ContentState status="error" detail={error.message} onRetry={retry} />
  return empty ? <ContentState status="empty" detail={empty} /> : children
}
