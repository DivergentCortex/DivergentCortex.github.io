import { showcasePageConfig } from '../../data/showcaseData'
import type { PopoutMeta } from '../types'

/** The Roadmap pop-out's title and subtitle, as written in the Pop-outs configuration. */
export function readRoadmapMeta(): PopoutMeta {
  return showcasePageConfig.popouts.meta.roadmap as PopoutMeta
}
