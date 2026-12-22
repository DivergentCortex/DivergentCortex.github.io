import { readShowcaseResponse, writeShowcaseResponse } from './showcaseTransport'
import { useQuery, useQueryClient } from '@tanstack/react-query'

/** The list envelope the API serves. Key names are the SQL view column names (Rule 0). */
export interface ApiRowsResponse<Row> {
  rows: Row[]
  returned: number
  available: number
  complete: number
}

export class ApiResponseError extends Error {
  readonly code?: string

  constructor(message: string, code?: string) {
    super(message)
    this.name = 'ApiResponseError'
    this.code = code
  }
}

/** The API's error envelope as an error, or the status when the response carries none. */
async function responseError(path: string, response: Response): Promise<ApiResponseError> {
  const body: unknown = await response.json().catch(() => null)
  if (body && typeof body === 'object' && 'error' in body) {
    const error = body.error
    if (error && typeof error === 'object' && 'code' in error && 'message' in error &&
        typeof error.code === 'string' && typeof error.message === 'string') {
      return new ApiResponseError(error.message, error.code)
    }
  }
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = body.detail
    if (typeof detail === 'string' && detail) return new ApiResponseError(detail)
    if (detail && typeof detail === 'object') {
      if ('message' in detail && typeof detail.message === 'string') {
        return new ApiResponseError(detail.message, 'code' in detail && typeof detail.code === 'string' ? detail.code : undefined)
      }
      if ('status' in detail && typeof detail.status === 'string') {
        return new ApiResponseError(detail.status.replaceAll('_', ' '), detail.status)
      }
    }
  }
  return new ApiResponseError(`${path} responded ${response.status}`)
}

/** A read always reaches the server: a provider may mark a live answer cacheable for a day. */
export async function fetchResponse<Payload>(path: string, signal: AbortSignal): Promise<Payload> {
  if (import.meta.env.VITE_SHOWCASE) return await readShowcaseResponse(path) as Payload
  const response = await fetch(path, { signal, cache: 'no-store', headers: { Accept: 'application/json' } })
  if (!response.ok) throw await responseError(path, response)
  return (await response.json()) as Payload
}

export interface SendOptions {
  method?: 'POST' | 'PATCH'
  /** Extra request headers, such as a CSRF token. */
  headers?: Readonly<Record<string, string>>
}

/** Sends a JSON body to a write endpoint and returns its JSON answer. Rejects with the API's error when the write is refused. */
export async function sendJson<Payload>(path: string, body: object, options: SendOptions = {}): Promise<Payload> {
  if (import.meta.env.VITE_SHOWCASE) return await writeShowcaseResponse(path, body, options.method ?? 'POST') as Payload
  const response = await fetch(path, {
    method: options.method ?? 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...options.headers },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw await responseError(path, response)
  return (await response.json()) as Payload
}

/** Sends one file as the request body, under the file's own type, and returns the JSON answer. Rejects with the API's error when it is refused. */
export async function sendFile<Payload>(path: string, file: Blob, options: Pick<SendOptions, 'headers'> = {}): Promise<Payload> {
  if (import.meta.env.VITE_SHOWCASE) throw new ApiResponseError('This action is unavailable in the demo.')
  const response = await fetch(path, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': file.type, ...options.headers },
    body: file,
  })
  if (!response.ok) throw await responseError(path, response)
  return (await response.json()) as Payload
}

/** Sends a multipart form to a write endpoint and returns its JSON answer. The browser sets the form's content type and boundary. */
export async function sendForm<Payload>(path: string, form: FormData, options: Pick<SendOptions, 'headers'> = {}): Promise<Payload> {
  if (import.meta.env.VITE_SHOWCASE) throw new ApiResponseError('This action is unavailable in the demo.')
  const response = await fetch(path, {
    method: 'POST',
    headers: { Accept: 'application/json', ...options.headers },
    body: form,
  })
  if (!response.ok) throw await responseError(path, response)
  return (await response.json()) as Payload
}

/**
 * An object response refetched on an interval, for pages that follow a live source.
 * An interval of false reads once. While `enabled` is false nothing is fetched, for a read that needs a
 * session the page does not hold yet.
 */
export function useLiveResponse<Payload>(path: string, refetchIntervalMs: number | false, enabled = true) {
  return useQuery<Payload, Error>({
    queryKey: ['api-response', path],
    queryFn: ({ signal }) => fetchResponse<Payload>(path, signal),
    refetchInterval: refetchIntervalMs,
    retry: false,
    enabled,
  })
}

/** Refetches one path's object response now, for use after a write that changed it. */
export function useRefreshResponse(): (path: string) => Promise<void> {
  const client = useQueryClient()
  return (path) => client.invalidateQueries({ queryKey: ['api-response', path] })
}

/** Object responses keep their API shape, using the same abortable transport as lists. */
export function useApiResponse<Response>(path: string) {
  return useQuery<Response, Error>({
    queryKey: ['api-response', path],
    queryFn: ({ signal }) => fetchResponse<Response>(path, signal),
    retry: false,
  })
}

/** Fetches a list unchanged; existing consumers retain their cache key and retry policy. */
export function useApiRows<Row>(path: string) {
  return useQuery<ApiRowsResponse<Row>, Error>({
    queryKey: ['api-rows', path],
    queryFn: ({ signal }) => fetchResponse<ApiRowsResponse<Row>>(path, signal),
  })
}
