/** One recorded decision, with the keys of the fleet decisions response. */
export interface FleetDecision {
  decision_id: number
  project_path: string | null
  author_id: string | null
  decision_text: string
  rationale: string | null
  consequences: string | null
  source_message_id: number | null
  created_at: string | null
}

export interface FleetDecisionsResponse {
  ok: boolean
  items: readonly FleetDecision[]
  page: number
  available: number
  returned: number
  complete: boolean
  continuation: number | null
}
