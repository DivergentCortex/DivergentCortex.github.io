/** Named HTTP requests resolved from the site's api.json catalog through virtual:cortex-api. */
import apiCatalog from 'virtual:cortex-api'

export type ApiLifecycle = 'canonical' | 'legacy' | 'site'
export type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export interface ApiRouteDefinition {
  kind: 'proxy' | 'site'
  prefix: string
  area?: string
  address?: string
  stripPrefix?: boolean
  methods?: readonly string[]
  allowPath?: string
  stripHeaders?: readonly string[]
  expireCookies?: readonly string[]
  lifecycle?: ApiLifecycle
}

export interface ApiRequestDefinition {
  method?: ApiMethod
  route: string
  path?: string
  query?: Readonly<Record<string, string | number | boolean | null>>
  lifecycle?: ApiLifecycle
}

export interface ApiRequestCatalog {
  routes: Readonly<Record<string, ApiRouteDefinition>>
  requests: Readonly<Record<string, ApiRequestDefinition>>
}

export type ApiRequestParam = string | number | boolean | readonly (string | number | boolean)[]
export type ApiRequestParams = Readonly<Record<string, ApiRequestParam | null | undefined>>

function catalog(): ApiRequestCatalog {
  return apiCatalog as ApiRequestCatalog
}

function requestDefinition(name: string): ApiRequestDefinition {
  const definition = catalog().requests[name]
  if (!definition) throw new Error(`Unknown API request: ${name}`)
  return definition
}

function routeDefinition(routeId: string): ApiRouteDefinition {
  const definition = catalog().routes[routeId]
  if (!definition) throw new Error(`Unknown API route: ${routeId}`)
  return definition
}

function joinPath(prefix: string, path: string): string {
  if (!path) return prefix
  const suffix = path.startsWith('/') ? path : `/${path}`
  return suffix === '/' ? prefix : `${prefix.replace(/\/+$/, '')}${suffix}`
}

function encodeQueryValue(value: string | number | boolean): string {
  return encodeURIComponent(String(value))
}

function addQueryValue(parts: string[], key: string, value: ApiRequestParam): void {
  const encodedKey = encodeURIComponent(key)
  if (Array.isArray(value)) {
    for (const item of value) parts.push(`${encodedKey}=${encodeQueryValue(item)}`)
    return
  }
  parts.push(`${encodedKey}=${encodeQueryValue(value as string | number | boolean)}`)
}

function expandPath(template: string, params: ApiRequestParams, consumed: Set<string>): string {
  return template.replace(/\{([A-Za-z0-9_]+)\}/g, (_match, key: string) => {
    const value = params[key]
    if (Array.isArray(value) || value === null || value === undefined) {
      throw new Error(`API request path parameter missing: ${key}`)
    }
    consumed.add(key)
    return encodeURIComponent(String(value))
  })
}

/** The resolved request path without its query string; path parameters are substituted. */
export function apiRequestBase(name: string, params: ApiRequestParams = {}): string {
  const definition = requestDefinition(name)
  const route = routeDefinition(definition.route)
  const consumed = new Set<string>()
  const path = definition.path ? expandPath(definition.path, params, consumed) : ''
  return joinPath(route.prefix, path)
}

/** The resolved request path and query string for a named request, with fixed selectors and caller parameters. */
export function apiRequest(name: string, params: ApiRequestParams = {}): string {
  const definition = requestDefinition(name)
  const path = apiRequestBase(name, params)
  const fixed = definition.query ?? {}
  const placeholders = new Set<string>()
  if (definition.path) expandPath(definition.path, params, placeholders)
  const parts: string[] = []
  for (const [key, fixedValue] of Object.entries(fixed)) {
    const override = params[key]
    if (override !== undefined && override !== null) {
      addQueryValue(parts, key, override)
    } else if (fixedValue === null) {
      parts.push(encodeURIComponent(key))
    } else {
      addQueryValue(parts, key, fixedValue)
    }
  }
  for (const [key, value] of Object.entries(params)) {
    if (placeholders.has(key) || Object.hasOwn(fixed, key) || value === null || value === undefined) continue
    addQueryValue(parts, key, value)
  }
  return parts.length ? `${path}?${parts.join('&')}` : path
}

/** The HTTP method the catalog defines for a named request; GET when omitted. */
export function apiRequestMethod(name: string): ApiMethod {
  return requestDefinition(name).method ?? 'GET'
}

/** Whether the named request exists in the site's api.json catalog. */
export function apiHasRequest(name: string): boolean {
  return Object.hasOwn(catalog().requests, name)
}

/** The catalog lifecycle marker for a request, falling back to its route's marker. */
export function apiRequestLifecycle(name: string): ApiLifecycle | undefined {
  const definition = requestDefinition(name)
  return definition.lifecycle ?? routeDefinition(definition.route).lifecycle
}

/** A route's browser-facing prefix, such as /upstream/linchmoot or /api/linchmoot. */
export function apiRoutePrefix(routeId: string): string {
  return routeDefinition(routeId).prefix
}

/** True when a cached request path belongs to one of the named routes. */
export function apiPathInRoute(path: string, ...routeIds: readonly string[]): boolean {
  return routeIds.some((routeId) => {
    const prefix = routeDefinition(routeId).prefix
    return path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`)
  })
}
