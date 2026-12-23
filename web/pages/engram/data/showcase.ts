import paths from '../../../../config/paths.json' with { type: 'json' }

type Row = Record<string, unknown>

interface EngramFixture {
  service_version: string
  health: Row
  collections: Row[]
  documents: (Row & { passages?: Row[] })[]
  index_runs: Row[]
  index_run_documents: Row[]
  embedding_requests: Row[]
  entities: Row[]
  entity_profile_extras: Record<string, Row>
  knowledge_items: Row[]
  relationships: Row[]
  lifecycle: Row[]
  assertions: Row[]
  knowledge_audit: Row
  processing: Row & { retries: Row[]; failures: Row[]; rows: Row[] }
  retrieval_quality: Row
  retrieval_problems: Row[]
  settings: Row & { runtime: Row; semantic: Row; integration: { enabled: boolean; providers: Row[] }; prompts: Row; defaults: Row; runtime_bounds: Record<string, { minimum: number; maximum: number; min_items?: number; max_items?: number }> }
}

const fixturePath = `/${(paths.pages as Record<string, { fixture?: string }>).engram?.fixture ?? 'web/pages/engram/config/engram.json'}`
let cachedFixture: Promise<EngramFixture> | undefined
let demoState: EngramFixture | undefined

async function loadFixture(origin: string): Promise<EngramFixture> {
  if (demoState) return demoState
  if (!cachedFixture) {
    const url = new URL(fixturePath, origin).href
    cachedFixture = fetch(url).then(response => {
      if (!response.ok) throw new Error('The Engram showcase fixture is unavailable.')
      return response.json() as Promise<EngramFixture>
    }).catch(error => {
      cachedFixture = undefined
      throw error
    })
  }
  const source = await cachedFixture
  demoState ??= structuredClone(source)
  return demoState
}

const AUDIT_FINDING_MEMBERS: Record<string, readonly [string, string][]> = {
  identity: [
    ['Knowledge', 'Mentions'],
    ['Integrity', 'Unresolved mentions'],
    ['Knowledge', 'Linked objects'],
    ['Knowledge', 'Provisional local objects'],
    ['Knowledge', 'Objects shared across documents'],
    ['Integration', 'Conflicting mention proposals'],
    ['Integration', 'Pending proposal objects'],
    ['Integration', 'Confirmed proposal objects'],
    ['Integration', 'Conflicting pending objects'],
  ],
  attribution: [
    ['Knowledge', 'Assertions'],
    ['Integrity', 'Uncertain attribution'],
    ['Integrity', 'Passage-only attribution'],
  ],
  relationships: [
    ['Knowledge', 'Linked relationships'],
    ['Knowledge', 'Assertions'],
  ],
  integrity: [
    ['Knowledge', 'Assertions'],
    ['Integrity', 'Assertions without quotation'],
    ['Integrity', 'Invalid assertion offsets'],
  ],
}

const AUDIT_MEASURE_SECTIONS = new Set(['Coverage', 'Knowledge', 'Integrity'])

function buildKnowledgeAudit(audit: Row): Row {
  const rows = (audit.rows as Row[] | undefined) ?? []
  const sections: Record<string, Row[]> = {}
  const measures: Record<string, Row> = {}
  for (const row of rows) {
    const section = String(row.section ?? '')
    const label = String(row.label ?? '')
    ;(sections[section] ??= []).push(row)
    if (AUDIT_MEASURE_SECTIONS.has(section) && label) measures[label] = row
  }
  const findings: Record<string, Row[]> = {}
  for (const [key, members] of Object.entries(AUDIT_FINDING_MEMBERS)) {
    findings[key] = members.flatMap(([section, label]) => {
      const match = rows.find(row => row.section === section && row.label === label)
      return match ? [match] : []
    })
  }
  return {
    ...audit,
    returned: rows.length,
    available: rows.length,
    complete: true,
    next_offset: null,
    objects_available: (sections['Cross-document objects'] ?? []).length,
    relationships_available: (sections['Relationship examples'] ?? []).length,
    sections,
    measures,
    findings,
  }
}

function paginate<T>(items: readonly T[], url: URL, defaultLimit = 25, prefix = '') {
  const limitRaw = url.searchParams.get(`${prefix}limit`)
  const offsetRaw = url.searchParams.get(`${prefix}offset`)
  const limit = limitRaw ? Number(limitRaw) : defaultLimit
  const offset = offsetRaw ? Number(offsetRaw) : 0
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1) {
    throw new Error('Invalid demo page window.')
  }
  const rows = items.slice(offset, offset + limit)
  const complete = offset + rows.length >= items.length
  return {
    rows,
    returned: rows.length,
    available: items.length,
    complete,
    next_offset: complete ? null : offset + rows.length,
  }
}

function normalizeQuery(value: string | null): string {
  return value ? value.trim().toLowerCase() : ''
}

function matchesText(haystack: unknown, needle: string): boolean {
  if (!needle) return true
  if (haystack == null) return false
  return JSON.stringify(haystack).toLowerCase().includes(needle)
}

function buildEntityProfile(state: EngramFixture, objectId: number): Row {
  const entity = state.entities.find(candidate => candidate.object_id === objectId)
  if (!entity) throw new Error(`Demo entity ${objectId} was not found.`)
  const extra = state.entity_profile_extras[String(objectId)] ?? {}
  const items = state.knowledge_items.filter(item =>
    Array.isArray(item.entities) && item.entities.some((e: Row) => e.object_id === objectId),
  ).map(item => {
    const matched = (item.entities as Row[]).filter(e => e.object_id === objectId)
    return {
      item_id: item.item_id,
      parent_item_id: item.parent_item_id ?? null,
      part_ordinal: item.part_ordinal ?? null,
      slot: item.slot,
      statement: item.statement,
      epistemic_kind: item.epistemic_kind,
      effective_on: item.effective_on ?? null,
      learned_at: item.learned_at ?? null,
      standing: item.standing,
      standing_state: item.standing_state ?? null,
      replaced_by: item.replaced_by ?? null,
      contested_by: item.contested_by ?? null,
      support_count: item.support_count ?? 1,
      origin_count: item.origin_count ?? 1,
      roles: matched.map(e => String(e.role)),
      mention_names: matched.map(e => String(e.mention_name)),
      provenance: item.provenance ?? [],
    }
  })
  const links = state.relationships.filter(link =>
    (Array.isArray(link.from_entities) && link.from_entities.some((e: Row) => e.object_id === objectId))
    || (Array.isArray(link.to_entities) && link.to_entities.some((e: Row) => e.object_id === objectId)),
  ).map(link => ({
    link_id: link.link_id,
    from_item_id: link.from_item_id,
    from_statement: link.from_statement,
    to_item_id: link.to_item_id,
    to_statement: link.to_statement,
    relation: link.relation,
    basis: link.basis,
    basis_state: link.basis_state ?? null,
    from_standing_state: link.from_standing_state ?? null,
    to_standing_state: link.to_standing_state ?? null,
    recorded_at: link.recorded_at,
  }))
  const aliases = Array.isArray(entity.aliases)
    ? entity.aliases.map(name => ({ name, item_count: items.length || 1 }))
    : []
  return {
    object_id: entity.object_id,
    collection_id: entity.collection_id,
    collection_name: entity.collection_name,
    kind: entity.kind,
    identifier: entity.identifier,
    label: entity.label,
    aliases,
    merged_objects: extra.merged_objects ?? [],
    roles: entity.roles ?? [],
    current_item_count: entity.current_item_count,
    current_item_count_state: entity.current_item_count_state ?? 'good',
    contested_item_count: entity.contested_item_count,
    contested_item_count_state: entity.contested_item_count_state ?? 'good',
    contested_item_count_threshold: entity.contested_item_count_threshold ?? 1,
    superseded_item_count: extra.superseded_item_count ?? 0,
    superseded_item_count_state: extra.superseded_item_count_state ?? 'quiet',
    historical_item_count: extra.historical_item_count ?? 0,
    historical_item_count_state: extra.historical_item_count_state ?? 'quiet',
    items,
    links,
    origins: extra.origins ?? [
      {
        origin_kind: 'document',
        origin_source: entity.collection_name,
        discovery_count: items.length || 1,
        latest_observed_at: '2026-12-22T11:19:21-08:00',
      },
    ],
  }
}

export async function readEngramShowcase(url: URL): Promise<unknown> {
  const prefix = '/api/engram'
  const route = url.pathname.slice(prefix.length)
  const state = await loadFixture(url.origin)
  const sv = state.service_version

  if (route === '/health') return state.health

  if (route === '/collections') {
    const shared = state.collections.find(c => c.name === 'Engram shared library') ?? null
    return { service_version: sv, shared_library: shared, ...paginate(state.collections, url, 25) }
  }

  let match = /^\/collections\/(\d+)\/documents$/.exec(route)
  if (match) {
    const cid = Number(match[1])
    const docs = state.documents.filter(d => d.collection_id === cid)
    return { service_version: sv, ...paginate(docs, url, 25) }
  }

  match = /^\/documents\/(\d+)$/.exec(route)
  if (match) {
    const did = Number(match[1])
    const doc = state.documents.find(d => d.document_id === did)
    const passages = doc?.passages ?? []
    return { service_version: sv, ...paginate(passages, url, 50) }
  }

  match = /^\/collections\/(\d+)\/index-runs$/.exec(route)
  if (match) {
    const cid = Number(match[1])
    const runs = state.index_runs.filter(r => r.collection_id === cid)
    return { service_version: sv, ...paginate(runs, url, 10) }
  }

  match = /^\/collections\/(\d+)\/index-runs\/(\d+)\/documents$/.exec(route)
  if (match) {
    const cid = Number(match[1])
    const runId = Number(match[2])
    const status = url.searchParams.get('status')
    const docs = state.index_run_documents.filter(d =>
      d.collection_id === cid && d.index_run_id === runId && (!status || d.status === status),
    )
    return { service_version: sv, ...paginate(docs, url, 25) }
  }

  match = /^\/collections\/(\d+)\/embedding-requests$/.exec(route)
  if (match) {
    const cid = Number(match[1])
    const runParam = url.searchParams.get('index_run_id')
    const runId = runParam ? Number(runParam) : null
    const reqs = state.embedding_requests.filter(r =>
      r.collection_id === cid && (runId === null || r.index_run_id === runId),
    )
    return { service_version: sv, ...paginate(reqs, url, 25) }
  }

  if (route === '/entities') {
    const cid = url.searchParams.get('collection_id')
    const kind = url.searchParams.get('kind')
    const q = normalizeQuery(url.searchParams.get('q') ?? url.searchParams.get('query'))
    const rows = state.entities.filter(entity =>
      (!cid || cid === 'all' || entity.collection_id === Number(cid))
      && (!kind || entity.kind === kind)
      && matchesText([entity.label, entity.identifier, entity.aliases, entity.roles], q),
    )
    return { service_version: sv, view_version: 'engram.v2', ...paginate(rows, url, 25) }
  }

  match = /^\/entities\/(\d+)$/.exec(route)
  if (match) {
    const objectId = Number(match[1])
    const entity = buildEntityProfile(state, objectId)
    return { service_version: sv, rows: [entity], returned: 1, available: 1, complete: true, next_offset: null, entity }
  }

  if (route === '/relationships') {
    const cid = url.searchParams.get('collection_id')
    const relation = normalizeQuery(url.searchParams.get('relation'))
    const basis = normalizeQuery(url.searchParams.get('basis'))
    const q = normalizeQuery(url.searchParams.get('q') ?? url.searchParams.get('query'))
    const rows = state.relationships.filter(row =>
      (!cid || cid === 'all' || row.collection_id === Number(cid))
      && (!relation || normalizeQuery(String(row.relation)).includes(relation))
      && (!basis || basis === 'all' || normalizeQuery(String(row.basis)) === basis)
      && matchesText([row.relation, row.from_statement, row.to_statement, row.from_entities, row.to_entities], q),
    )
    return { service_version: sv, view_version: 'engram.v2', ...paginate(rows, url, 25) }
  }

  match = /^\/collections\/(\d+)\/lifecycle$/.exec(route)
  if (match) {
    const cid = Number(match[1])
    const scope = normalizeQuery(url.searchParams.get('scope'))
    const rows = state.lifecycle.filter(row =>
      row.collection_id === cid && (!scope || normalizeQuery(String(row.scope)).includes(scope)),
    )
    return { service_version: sv, view_version: 'engram.v2', ...paginate(rows, url, 25) }
  }

  match = /^(?:\/collections\/(\d+))?\/knowledge$/.exec(route)
  if (match) {
    const cid = match[1] ? Number(match[1]) : null
    const q = normalizeQuery(url.searchParams.get('query') ?? url.searchParams.get('q'))
    const scope = normalizeQuery(url.searchParams.get('scope'))
    const view = url.searchParams.get('view') ?? 'relevant'
    const rows = state.assertions.filter(a =>
      (cid === null || a.collection_id === cid)
      && (!scope || normalizeQuery(String(a.lifecycle_scope)).includes(scope))
      && (view !== 'contested' || a.lifecycle_status === 'contested')
      && (view !== 'current' || a.lifecycle_status === 'current' || a.lifecycle_status === 'contested')
      && matchesText(a, q),
    )
    return { service_version: sv, retrieval_mode: 'hybrid', discovery_complete: true, ...paginate(rows, url, 25) }
  }

  match = /^(?:\/collections\/(\d+))?\/ask$/.exec(route)
  if (match) {
    const cid = match[1] ? Number(match[1]) : null
    const q = normalizeQuery(url.searchParams.get('query') ?? url.searchParams.get('q'))
    const mode = url.searchParams.get('mode') ?? 'current'
    const effectiveOn = url.searchParams.get('effective_on')
    const knownAt = url.searchParams.get('known_at')
    const rows = state.knowledge_items.filter(item =>
      (cid === null || item.collection_id === cid)
      && matchesText([item.statement, item.slot, item.entities, item.provenance], q),
    )
    const fallback = rows.length === 0
      ? state.documents.flatMap(d => d.passages ?? []).filter(p => matchesText([p.title, p.content, p.heading_path], q)).slice(0, 3)
      : []
    return {
      service_version: sv,
      view_version: 'engram.v2',
      mode,
      effective_on: effectiveOn,
      known_at: knownAt,
      fallback_passages: fallback,
      ...paginate(rows, url, 25),
    }
  }

  if (route === '/search') {
    const q = normalizeQuery(url.searchParams.get('query') ?? url.searchParams.get('q'))
    const cid = url.searchParams.get('collection_id')
    const passages = state.documents
      .filter(d => !cid || cid === 'all' || d.collection_id === Number(cid))
      .flatMap(d => d.passages ?? [])
      .filter(p => matchesText([p.title, p.heading_path, p.content, p.semantic_mentions], q))
      .map((p: Row): Row => ({
        ...p,
        snippet: String(p.content ?? '').slice(0, 140),
        provenance: [{ passage_id: p.passage_id, document_id: p.document_id, title: p.title, path: p.path, heading_path: p.heading_path, page: p.page }],
      }))
    return {
      service_version: sv,
      retrieval_mode: 'hybrid',
      embedding_error_code: null,
      selected_passage_id: passages[0]?.passage_id ?? null,
      ...paginate(passages, url, 25),
    }
  }

  if (route === '/knowledge-audit') return buildKnowledgeAudit(state.knowledge_audit)

  if (route === '/processing') {
    const retryPage = paginate(state.processing.retries, url, 50, 'retries_')
    const failurePage = paginate(state.processing.failures, url, 50, 'failures_')
    const workPage = paginate(state.processing.rows, url, 50)
    return {
      ...state.processing,
      retries: retryPage.rows,
      retries_returned: retryPage.returned,
      retries_available: retryPage.available,
      retries_complete: retryPage.complete,
      retries_next_offset: retryPage.next_offset,
      failures: failurePage.rows,
      failures_returned: failurePage.returned,
      failures_available: failurePage.available,
      failures_complete: failurePage.complete,
      failures_next_offset: failurePage.next_offset,
      rows: workPage.rows,
      returned: workPage.returned,
      available: workPage.available,
      complete: workPage.complete,
      next_offset: workPage.next_offset,
    }
  }

  if (route === '/retrieval/quality') return state.retrieval_quality

  if (route === '/retrieval/problems') {
    const status = url.searchParams.get('status') ?? 'open'
    const rows = state.retrieval_problems.filter(p => p.status === status)
    return { service_version: sv, ...paginate(rows, url, 25) }
  }

  if (route === '/settings') return state.settings

  throw new Error('This Engram request has no demo response.')
}

let nextDemoRunId = 510

export async function sendEngramShowcase(path: string, method: string, body: unknown): Promise<unknown> {
  const origin = typeof window === 'undefined' ? 'http://127.0.0.1' : window.location.origin
  const url = new URL(path, origin)
  const route = url.pathname.slice('/api/engram'.length)
  const state = await loadFixture(url.origin)
  const payload = (body && typeof body === 'object' ? body : {}) as Row

  if (method === 'POST' && route === '/collections') {
    const name = typeof payload.name === 'string' ? payload.name.trim() : 'Engram shared library'
    const existing = state.collections.find(c => c.name === name)
    if (existing) return existing
    const nextId = Math.max(0, ...state.collections.map(c => Number(c.collection_id))) + 1
    const created: Row = {
      collection_id: nextId,
      name,
      can_manage: true,
      sources_count: 0,
      documents_count: 0,
      passages_count: 0,
      sources_count_state: 'good',
      documents_count_state: 'good',
      passages_count_state: 'good',
    }
    state.collections.push(created)
    return created
  }

  if (method === 'POST' && route === '/library/select') {
    return { path: payload.kind === 'file' ? '/corpus/platform/demo-import-note.md' : '/corpus/platform/notes/' }
  }

  let match = /^\/collections\/(\d+)\/sources$/.exec(route)
  if (method === 'POST' && match) {
    const cid = Number(match[1])
    const collection = state.collections.find(c => c.collection_id === cid)
    if (!collection) throw new Error('Demo collection not found.')
    collection.sources_count = Number(collection.sources_count ?? 0) + 1
    return { ok: true, collection_id: cid, path: payload.path ?? '/corpus/platform/' }
  }

  match = /^\/collections\/(\d+)\/index-runs$/.exec(route)
  if (method === 'POST' && match) {
    const cid = Number(match[1])
    const index_run_id = nextDemoRunId++
    const now = new Date().toISOString()
    const run: Row = {
      index_run_id,
      collection_id: cid,
      status: 'completed',
      status_state: 'good',
      cancel_requested: false,
      is_running: false,
      documents_seen: 6,
      documents_total: 6,
      documents_indexed: 6,
      documents_skipped: 0,
      documents_failed: 0,
      documents_failed_state: 'good',
      documents_failed_threshold: 1,
      documents_seen_state: 'good',
      documents_indexed_state: 'good',
      documents_skipped_state: 'good',
      passages_embedded_state: 'good',
      documents_removed: 0,
      passages_embedded: 28,
      embedding_tokens: 19420,
      started_at: now,
      completed_at: now,
      error_code: null,
      error_summary: null,
      current_extractor_version: 'engram.extract.v2',
      stored_extractor_version: 'engram.extract.v2',
      reindex_required: false,
    }
    state.index_runs.unshift(run)
    return { service_version: state.service_version, index_run_id, collection_id: cid, status: 'completed', status_state: 'good' }
  }

  match = /^\/collections\/(\d+)\/index-runs\/(\d+)\/cancel$/.exec(route)
  if (method === 'POST' && match) {
    const cid = Number(match[1])
    const runId = Number(match[2])
    return { service_version: state.service_version, index_run_id: runId, collection_id: cid, status: 'cancelled' }
  }

  if (method === 'POST' && route === '/retrieval/problems/review') {
    const problemKey = String(payload.problem_key ?? '')
    const decision = payload.decision === 'dismissed' ? 'dismissed' : 'approved'
    const problem = state.retrieval_problems.find(p => p.problem_key === problemKey)
    if (!problem) throw new Error('Demo retrieval problem not found.')
    problem.status = decision
    const openCount = state.retrieval_problems.filter(p => p.status === 'open').length
    state.retrieval_quality.open_problems = openCount
    state.retrieval_quality.open_problems_state = openCount > 0 ? 'warning' : 'good'
    return { problem_key: problemKey, decision }
  }

  if (method === 'PUT' && route === '/settings') {
    if (payload.runtime && typeof payload.runtime === 'object') {
      const runtimePatch = payload.runtime as Row
      for (const [key, value] of Object.entries(runtimePatch)) {
        const bound = state.settings.runtime_bounds[key]
        if (bound && typeof value === 'number' && (value < bound.minimum || value > bound.maximum)) {
          throw new Error(`${key} must be between ${bound.minimum} and ${bound.maximum}.`)
        }
        state.settings.runtime[key] = value
        const rtDefaults = (state.settings.defaults as Record<string, Row>).runtime
        if (rtDefaults) rtDefaults[key] = 'override'
      }
    }
    if (payload.semantic && typeof payload.semantic === 'object') {
      state.settings.semantic = { ...state.settings.semantic, ...(payload.semantic as Row) }
    }
    if (payload.integration && typeof payload.integration === 'object') {
      const integrationPatch = payload.integration as Row
      if (typeof integrationPatch.enabled === 'boolean') {
        state.settings.integration.enabled = integrationPatch.enabled
      }
      if (Array.isArray(integrationPatch.providers)) {
        const transports = (state.settings as Row & { available_transports?: Row[] }).available_transports
        state.settings.integration.providers = integrationPatch.providers.map((provider: Row) => {
          const catalog = transports?.find((t: Row) => t.transport === provider.transport)
            ?? { available: true, error_code: null, models: [] }
          return { ...provider, catalog }
        })
      }
    }
    if (payload.prompts && typeof payload.prompts === 'object') {
      const p = payload.prompts as Row
      state.settings.prompts = {
        ...state.settings.prompts,
        ...(p.extraction !== undefined ? { extraction: p.extraction ?? state.settings.prompts.extraction_default } : {}),
        ...(p.integration !== undefined ? { integration: p.integration ?? state.settings.prompts.integration_default } : {}),
      }
    }
    return structuredClone(state.settings)
  }

  throw new Error('This action is unavailable in the demo.')
}
