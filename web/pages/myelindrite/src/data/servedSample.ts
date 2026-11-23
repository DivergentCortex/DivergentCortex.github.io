import type { SourceValue } from '../../../../../foundation/frontend/src/core/components/SourceDialog'
import { capturedAgents, launcherExample } from './launcherData'

/** The served documents a help entry may point at, by the name its `sample` paths start with. */
const documents: Record<string, unknown> = { post_api_agents: capturedAgents, example_launcher: launcherExample }

function readPath(path: string): Record<string, unknown> | null {
  let current: unknown = documents
  for (const step of path.split('.')) {
    if (current === null || typeof current !== 'object' || !(step in current)) return null
    current = (current as Record<string, unknown>)[step]
  }
  return current !== null && typeof current === 'object' && !Array.isArray(current) ? current as Record<string, unknown> : null
}

/** The value a card's served sample holds for a field, exactly as served; null when the sample has none. The sample paths come from the card's help entry. */
export function servedFieldValue(paths: readonly string[], field: string): SourceValue {
  for (const path of paths) {
    const row = readPath(path)
    if (row === null || !(field in row)) continue
    return (row[field] ?? null) as SourceValue
  }
  return null
}
