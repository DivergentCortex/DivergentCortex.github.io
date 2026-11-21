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
