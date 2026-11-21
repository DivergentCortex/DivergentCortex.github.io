/** The Advisor view's configuration, with the keys written in config/legacy.popouts.json. */

export interface AdvisorSeat { status: string; provider: string; reach: string; last_seen: string }

export interface AdvisorAttention { tone: string; meta: string; text: string }

export interface AdvisorAuthority { key: string; label: string }

export interface AdvisorConfig {
  seat: AdvisorSeat
  attention: readonly AdvisorAttention[]
  authority: readonly AdvisorAuthority[]
}

export interface PopoutMeta { title: string; subtitle: string; note: string }

/** One recorded decision, with the keys of the fleet decisions response. */
export interface FleetDecision {
  decision_id: number
  author_id: string | null
  decision_text: string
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
