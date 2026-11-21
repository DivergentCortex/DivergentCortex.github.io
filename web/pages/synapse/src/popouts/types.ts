/** The Advisor view's configuration, with the keys written in config/legacy.popouts.json. */

export interface AdvisorMessage {
  sender: string
  color: string
  kind: string
  tone: string
  forYou?: boolean
  hasShot?: boolean
  time: string
  body: string
}

export interface AdvisorAttention { tone: string; meta: string; text: string }

export interface AdvisorAuthority { key: string; label: string }

export interface AdvisorConfig {
  messages: readonly AdvisorMessage[]
  attention: readonly AdvisorAttention[]
  authority: readonly AdvisorAuthority[]
}

export interface PopoutMeta { title: string; subtitle: string; note: string }
