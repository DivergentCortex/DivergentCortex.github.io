import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { showcaseCaptures } from '../data/showcaseData'

interface SettingRead { ok?: boolean; [column: string]: unknown }
type ProjectSettings = Record<string, SettingRead | string | null>
interface ProjectListRow { project_path: string; display_name?: string | null }

/** Each served settings read and the column that carries its switch, named as the view serves it. */
const SETTINGS: readonly (readonly [string, string, string])[] = [
  ['auto_sync', 'auto-sync', 'auto_sync_enabled'],
  ['auto_wait', 'auto-wait', 'auto_wait_enabled'],
  ['review_dispatch', 'review-dispatch', 'review_dispatch_enabled'],
  ['documentation_dispatch', 'documentation-dispatch', 'documentation_dispatch_enabled'],
  ['review_quota_override', 'quota-override', 'review_quota_override_enabled'],
]

function switchText(read: SettingRead | string | null | undefined, column: string): string | null {
  if (read == null || typeof read !== 'object') return null
  const value = read[column]
  return typeof value === 'boolean' ? (value ? 'on' : 'off') : null
}

/** Project settings as the capture serves them, one row per project, read only. */
export function SettingsBoard() {
  const byProject = (showcaseCaptures.projects.settings_by_project ?? null) as Record<string, ProjectSettings> | null
  const list = ((showcaseCaptures.projects.list as { projects?: ProjectListRow[] } | undefined)?.projects ?? [])
  const names = new Map(list.map(row => [row.project_path, row.display_name ?? row.project_path]))
  if (byProject === null) {
    return <UnservedNotice tooltip="config/projects.json has no settings_by_project key.">UNSERVED: GET /api/synapse/projects?view=auto-sync (and the other settings views) per project are not captured.</UnservedNotice>
  }
  const rows = Object.entries(byProject)
  return <section aria-label="Project settings" className="cortex-row-list">
    <div className="cortex-row-bar" role="toolbar" aria-label="Settings actions">
      <span className="cortex-row-bar__line">Read only. Settings change in Synapse itself, not from this site.</span>
    </div>
    {rows.map(([path, settings]) => <article className="cortex-row cortex-data-board-row" data-plain="" key={path}>
      <div className="cortex-row__main">
        <div className="cortex-row__head cortex-popout__row-head"><div className="cortex-row__chips">
          <span className="cortex-row__title cortex-popout__row-title">{names.get(path) ?? path}</span>
        </div></div>
        <div className="cortex-popout__row-tags">
          {SETTINGS.map(([key, view, column]) => <RecessedWell key={key} tone="quiet" tooltip={`GET /api/synapse/projects?view=${view} · ${column}`}>
            {`${key} · ${switchText(settings[key], column) ?? 'not reported'}`}
          </RecessedWell>)}
        </div>
      </div>
    </article>)}
    {rows.length === 0 && <p className="cortex-overview__empty">The capture lists no project settings.</p>}
  </section>
}
