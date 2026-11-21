import { showcasePageConfig } from '../../data/showcaseData'
import type { AdvisorConfig, PopoutMeta } from '../types'

/** The Advisor view's conversation, attention list and authority labels, as written in the Pop-outs configuration. */
export function readAdvisor(): AdvisorConfig {
  return showcasePageConfig.popouts.advisor as AdvisorConfig
}

/** The Advisor pop-out's title and subtitle. */
export function readAdvisorMeta(): PopoutMeta {
  return showcasePageConfig.popouts.meta.advisor as PopoutMeta
}

/** The starting state of every authority switch, read from the configured defaults by the switch's key. */
export function readAuthorityDefaults(): Readonly<Record<string, boolean>> {
  const defaults = showcasePageConfig.popouts.defaults as Record<string, unknown>
  return Object.fromEntries(readAdvisor().authority.map(control => [control.key, defaults[control.key] === true]))
}
