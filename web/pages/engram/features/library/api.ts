import { log } from '@modules/tslogger/browser'
import { apiRequest, apiRequestMethod, type ApiRequestParams } from '@/core/runtime/apiRequests'
import { readShowcaseResponse, writeShowcaseResponse } from '@/core/runtime/showcaseTransport'

export interface Envelope<T> {
  rows: T[]
  returned: number
  available: number
  complete: boolean
  next_offset?: number | null
  service_version: string | null
  view_version?: string | null
}

export class KnowledgeRequestError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status: number, code: string) {
    super(message)
    this.name = 'KnowledgeRequestError'
    this.status = status
    this.code = code
  }
}

export interface Collection {
  collection_id: number
  name: string
  can_manage: boolean
  sources_count: number
  documents_count: number
  passages_count: number
  sources_count_state?: string | null
  documents_count_state?: string | null
  passages_count_state?: string | null
}

export interface SemanticRun {
  semantic_run_id: number
  outcome: string
  outcome_state?: string | null
  processor: string
  processed_at: string
  assertions_saved?: number | null
  passages_rejected: number | null
  passages_rejected_state?: string | null
  passages: {
    passage_id: number
    heading_path?: string
    error_code: string
    error_message?: string
  }[] | null
}

export interface SemanticWork {
  processor: string
  contract_version: string
  status: string
  status_state?: string | null
  attempt_count: number
  error_code: string | null
  error_detail: string | null
  semantic_run_id: number | null
}

export interface Document {
  document_id: number
  source_id: number
  path: string
  title: string
  document_status: string
  document_status_state?: string | null
  passage_count: number | null
  semantic_status: string | null
  semantic_status_state?: string | null
  semantic_attempt_count: number | null
  semantic_error_code: string | null
  semantic_queued_at: string | null
  semantic_started_at: string | null
  semantic_finished_at: string | null
  semantic_processor: string | null
  semantic_contract_version: string | null
  semantic_work: SemanticWork[] | null
  semantic_runs: SemanticRun[] | null
}

export interface Citation {
  passage_id: number
  document_id: number
  title: string
  path: string
  heading_path: string | null
  page: number | null
}

export interface Passage extends Citation {
  content: string
  semantic_mentions?: { kind: string; label: string }[]
  provenance?: Citation[]
}

export interface IndexRun {
  index_run_id: number
  collection_id: number
  status: string
  status_state?: string | null
  cancel_requested?: boolean | null
  is_running?: boolean | null
  documents_seen: number
  documents_total?: number | null
  documents_indexed: number
  documents_skipped: number
  documents_failed: number
  documents_failed_state?: string | null
  documents_failed_threshold?: number | null
  documents_seen_state?: string | null
  documents_indexed_state?: string | null
  documents_skipped_state?: string | null
  passages_embedded_state?: string | null
  documents_removed: number
  passages_embedded: number
  embedding_tokens: number | null
  started_at: string | null
  completed_at: string | null
  error_code: string | null
  error_summary?: string | null
  current_extractor_version?: string | null
  stored_extractor_version?: string | null
  reindex_required?: boolean | null
}

export interface IndexStartResult {
  service_version: string | null
  index_run_id: number
  collection_id: number
  status: string
  status_state?: string | null
}

export interface IndexCancelResult {
  service_version: string | null
  index_run_id: number
  collection_id: number
  status: string
}

export interface IndexRunDocument {
  index_run_document_id: number
  path: string
  status: string
  status_state?: string | null
  error_code: string | null
}

export interface EmbeddingRequest {
  embedding_request_id: number
  model: string
  prompt_tokens: number | null
  cost: number | null
  status: string
  status_state?: string | null
  error_code: string | null
  created_at: string
}

export type SearchPassage = Omit<Passage, 'content'> & { snippet: string | null; content: string | null }

export interface SearchResult extends Envelope<SearchPassage> {
  retrieval_mode: string
  embedding_error_code: string | null
}

export interface Health {
  service_version: string | null
  status: string
  checks: { name: string; ok: boolean; detail: string }[]
}

export interface Assertion {
  assertion_id: number
  assertion_kind?: string | null
  subject_label: string | null
  subject_identifier: string | null
  predicate: string
  literal_value: string | null
  object_label: string | null
  lifecycle_scope: string | null
  lifecycle_status: string
  lifecycle_status_state?: string | null
  lifecycle_status_label?: string | null
  lifecycle_evidence_ids: number[] | null
  evidence: string | null
  quote_verified: boolean
  document_id: number
  path: string
  revision_status: string
  observed_at: string | null
}

export interface KnowledgeResult extends Envelope<Assertion> {
  retrieval_mode?: string
  discovery_complete?: boolean
}

export interface LifecycleEvent {
  directive_id: number
  scope: string
  action: string
  target_identifier: string
  replacement_identifier: string | null
  source_authorized: boolean
  effective_on: string | null
  recorded_at: string
  path: string
  evidence: string
}

export interface KnowledgeAuditRow {
  view_version: string | null
  section: string
  label: string
  count: number | null
  detail: string
}

export interface KnowledgeAuditResponse {
  service_version: string | null
  rows: KnowledgeAuditRow[]
  assertions?: number | null
  passages?: number | null
  documents_with_discoveries?: number | null
  active_indexed_documents?: number | null
  linked_relationships?: number | null
  unresolved_mentions?: number | null
  unresolved_mentions_state?: string | null
  unresolved_mentions_threshold?: number | null
  uncertain_attribution?: number | null
  uncertain_attribution_state?: string | null
  uncertain_attribution_threshold?: number | null
}

export interface ItemEntity {
  object_id: number
  original_object_id: number
  canonical_label: string
  kind: string | null
  identifier: string | null
  role: string
  mention_name: string
}

export interface ItemPart {
  item_id: number
  part_ordinal: number | null
  slot: string
  statement: string
  epistemic_kind: string
  standing: string
  standing_state?: string | null
  effective_on: string | null
  learned_at: string | null
  replaced_by: number | null
  contested_by: number[] | null
}

export interface ConnectedItem {
  item_id: number
  direction: 'outgoing' | 'incoming' | 'parent'
  relation: string
  basis: string
  basis_state?: string | null
  slot: string
  statement: string
  epistemic_kind: string
  standing: string
  standing_state?: string | null
  effective_on: string | null
  learned_at: string | null
  collection_id: number
  origin_kinds: string[]
}

export interface ProvenanceRow {
  discovery_id: number
  origin_kind: string
  origin_ref: string
  origin_source: string
  subject_label?: string | null
  observed_at: string | null
  recorded_at?: string | null
  path: string | null
  title: string | null
  heading_path: string | null
  page: number | null
  passage_id: number | null
  document_id: number | null
  document_version_id: number | null
  assertion_id: number | null
  evidence_start: number | null
  evidence_end: number | null
  evidence: string | null
  excerpt?: string | null
  context?: string | null
}

export interface DecisionHistoryRow {
  decision_id: number
  discovery_id: number
  role_on_item: string
  contract_version: string
  processor: string
  proposed_action: string
  action: string
  guard_reason: string | null
  item_id: number | null
  target_item_id: number | null
  rationale: string | null
  decided_at: string
}

export interface KnowledgeItem {
  item_id: number
  collection_id: number
  collection_name: string
  parent_item_id: number | null
  part_ordinal: number | null
  slot: string
  statement: string
  epistemic_kind: string
  effective_on: string | null
  learned_at: string | null
  standing: string
  standing_state?: string | null
  replaced_by: number | null
  contested_by: number[] | null
  support_count: number
  origin_count: number
  rank_score: number | null
  entities: ItemEntity[] | null
  parts: ItemPart[] | null
  connected_items: ConnectedItem[] | null
  provenance: ProvenanceRow[] | null
  decision_history: DecisionHistoryRow[] | null
  view_version?: string | null
  returned?: number
  available?: number
  is_complete?: boolean
  next_offset?: number | null
}

export interface KnowledgeAskResult extends Envelope<KnowledgeItem> {
  mode: string
  effective_on: string | null
  known_at: string | null
  fallback_passages: Passage[]
}

export interface ItemRecord {
  item_id: number
  statement: string
  epistemic_kind: string
  standing: string
  standing_state?: string | null
  slot: string
  effective_on: string | null
  learned_at: string | null
  collection_id?: number
  collection_name?: string
  parent_item_id?: number | null
  part_ordinal?: number | null
  replaced_by?: number | null
  contested_by?: number[] | null
  support_count?: number
  origin_count?: number
  provenance?: ProvenanceRow[] | null
  entities?: ItemEntity[] | null
  parts?: ItemPart[] | null
  connected_items?: ConnectedItem[] | null
  decision_history?: DecisionHistoryRow[] | null
  roles?: string[] | null
  mention_names?: string[] | null
}

export interface EntityRow {
  object_id: number
  collection_id: number
  collection_name: string
  kind: string | null
  identifier: string | null
  label: string
  aliases: string[] | null
  roles: string[] | null
  item_count: number
  current_item_count: number
  contested_item_count: number
  item_count_state?: string | null
  current_item_count_state?: string | null
  contested_item_count_state?: string | null
  contested_item_count_threshold?: number | null
  origin_kinds: string[] | null
  view_version?: string | null
  returned?: number
  available?: number
  is_complete?: boolean
  next_offset?: number | null
}

export interface ProfileAlias {
  name: string
  item_count: number
}

export interface MergedObject {
  source_object_id: number
  label: string
  identifier: string | null
  reason: string | null
  decided_by: string | null
  decided_at: string
}

export interface ProfileItem {
  item_id: number
  parent_item_id: number | null
  part_ordinal: number | null
  slot: string
  statement: string
  epistemic_kind: string
  effective_on: string | null
  learned_at: string | null
  standing: string
  standing_state?: string | null
  replaced_by: number | null
  contested_by: number[] | null
  support_count: number
  origin_count: number
  roles: string[] | null
  mention_names: string[] | null
  provenance: ProvenanceRow[] | null
}

export interface ProfileLink {
  link_id: number
  from_item_id: number
  from_statement: string
  to_item_id: number
  to_statement: string
  relation: string
  basis: string
  basis_state?: string | null
  from_standing_state?: string | null
  to_standing_state?: string | null
  recorded_at: string
}

export interface ProfileOrigin {
  origin_kind: string
  origin_source: string
  discovery_count: number
  latest_observed_at: string | null
}

export interface EntityProfile {
  object_id: number
  collection_id: number
  collection_name: string
  kind: string | null
  identifier: string | null
  label: string
  aliases: ProfileAlias[] | null
  merged_objects: MergedObject[] | null
  roles: string[] | null
  current_item_count: number
  current_item_count_state?: string | null
  contested_item_count: number
  contested_item_count_state?: string | null
  contested_item_count_threshold?: number | null
  superseded_item_count: number
  superseded_item_count_state?: string | null
  historical_item_count: number
  historical_item_count_state?: string | null
  items: ProfileItem[] | null
  links: ProfileLink[] | null
  origins: ProfileOrigin[] | null
}

export interface EntityProfileResult extends Envelope<EntityProfile> {
  entity: EntityProfile
}

export interface RelationshipEntity {
  object_id: number
  label: string
  kind: string | null
  role: string
  mention_name: string
  roles?: string[] | null
  mention_names?: string[] | null
  support_count?: number | null
  evidence?: {
    role: string
    mention_name: string
    original_object_id: number
    decision_id: number
    discovery_id: number
  }[] | null
}

export interface RelationshipRow {
  link_id: number
  collection_id: number
  collection_name: string
  relation: string
  basis: string
  basis_state?: string | null
  from_standing_state?: string | null
  to_standing_state?: string | null
  recorded_at: string
  from_item_id: number
  from_slot: string
  from_statement: string
  from_epistemic_kind: string
  from_standing: string
  from_entities: RelationshipEntity[] | null
  from_origin_kinds: string[] | null
  to_item_id: number
  to_slot: string
  to_statement: string
  to_epistemic_kind: string
  to_standing: string
  to_entities: RelationshipEntity[] | null
  to_origin_kinds: string[] | null
  decision_id: number | null
  decision_action: string | null
  decision_rationale: string | null
  origin_provenance: ProvenanceRow[] | null
  view_version?: string | null
  returned?: number
  available?: number
  is_complete?: boolean
  next_offset?: number | null
}

export function isRouteUnavailable(error: Error | null): boolean {
  return error instanceof KnowledgeRequestError && error.code === 'route_unavailable'
}

async function readKnowledgeResponse<T>(response: Response): Promise<T> {
  try {
    return await response.json() as T
  } catch {
    throw new Error('Knowledge service returned an invalid response.')
  }
}

const SHOWCASE_NAMED_REQUESTS: Readonly<Record<string, { method: 'GET' | 'POST'; path: string }>> = {
  'engram.collections.index-runs': { method: 'GET', path: '/api/engram/collections/{collection_id}/index-runs' },
  'engram.collections.index-runs.start': { method: 'POST', path: '/api/engram/collections/{collection_id}/index-runs' },
  'engram.collections.index-runs.cancel': { method: 'POST', path: '/api/engram/collections/{collection_id}/index-runs/{index_run_id}/cancel' },
}

function resolveShowcaseNamed(name: string, params: ApiRequestParams): { method: 'GET' | 'POST'; path: string } {
  const entry = SHOWCASE_NAMED_REQUESTS[name]
  if (!entry) throw new Error(`Unknown showcase API request: ${name}`)
  const resolved = entry.path.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const value = params[key]
    if (value == null) throw new Error(`Missing showcase request parameter: ${key}`)
    return encodeURIComponent(String(value))
  })
  return { method: entry.method, path: resolved }
}

async function performKnowledgeRequest<T>(path: string, signal: AbortSignal, init: RequestInit): Promise<T> {
  if (import.meta.env.VITE_SHOWCASE) {
    try {
      if (signal.aborted) throw new DOMException('The request was aborted.', 'AbortError')
      const method = init.method ?? 'GET'
      if (method === 'GET') return await readShowcaseResponse(path) as T
      const parsedBody = typeof init.body === 'string' ? JSON.parse(init.body) as object : {}
      return await writeShowcaseResponse(path, parsedBody, method as 'POST' | 'PATCH' | 'PUT') as T
    } catch (error) {
      if (!signal.aborted) {
        const detail = error instanceof Error ? error.message : 'unknown error'
        log(`Knowledge Library demo request failed: ${path.split('?')[0]} (${detail})`, 'error')
      }
      throw error
    }
  }
  try {
    const response = await fetch(path, { signal, ...init })
    if (!response.ok) {
      const data = await response.json().catch(() => null) as { error?: { code?: string; message?: string } } | null
      const message = data?.error?.message || (response.status >= 500
        ? `Knowledge service unavailable (HTTP ${response.status}).`
        : `Knowledge request failed (HTTP ${response.status}).`)
      const code = data?.error?.code ?? (data?.error?.message === 'route not available' ? 'route_unavailable' : `http_${response.status}`)
      throw new KnowledgeRequestError(message, response.status, code)
    }
    return await readKnowledgeResponse<T>(response)
  } catch (error) {
    if (!signal.aborted) {
      const detail = error instanceof KnowledgeRequestError
        ? `HTTP ${error.status} ${error.code}`
        : error instanceof Error ? error.message : 'unknown error'
      log(`Knowledge Library request failed: ${path.split('?')[0]} (${detail})`, 'error')
    }
    if (!signal.aborted && error instanceof TypeError) throw new Error('Knowledge service unavailable. Check that the Library service is running.')
    throw error
  }
}

function jsonInit(method: string, body: unknown): RequestInit {
  return body === undefined
    ? (method === 'GET' ? {} : { method })
    : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}

export async function request<T>(path: string, signal: AbortSignal, body?: unknown, method: 'POST' | 'PUT' = 'POST'): Promise<T> {
  return performKnowledgeRequest<T>(path.replace(/^\/api\//, '/api/engram/'), signal, jsonInit(body === undefined ? 'GET' : method, body))
}

export async function requestNamed<T>(name: string, params: ApiRequestParams, signal: AbortSignal, body?: unknown): Promise<T> {
  if (import.meta.env.VITE_SHOWCASE) {
    const { method, path } = resolveShowcaseNamed(name, params)
    return performKnowledgeRequest<T>(path, signal, jsonInit(method, body))
  }
  return performKnowledgeRequest<T>(apiRequest(name, params), signal, jsonInit(apiRequestMethod(name), body))
}
