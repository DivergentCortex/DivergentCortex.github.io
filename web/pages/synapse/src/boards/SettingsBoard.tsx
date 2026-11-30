import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { readCapturedProjectPaths, readProjectDisplayName, readProjectView } from '../data/postApi'

interface SettingRead { ok?: boolean; [column: string]: unknown }

/** Each served settings read and the column that carries its switch, named as the view serves it. */
const SETTINGS: readonly (readonly [string, string, string])[] = [
  ['auto_sync', 'auto-sync', 'auto_sync_enabled'],
  ['auto_wait', 'auto-wait', 'auto_wait_enabled'],
  ['review_dispatch', 'review-dispatch', 'review_dispatch_enabled'],
  ['documentation_dispatch', 'documentation-dispatch', 'documentation_dispatch_enabled'],
  ['review_quota_override', 'quota-override', 'review_quota_override_enabled'],
]

function switchText(read: SettingRead | null, column: string): string | null {
  if (read === null) return null
  const value = read[column]
  return typeof value === 'boolean' ? (value ? 'on' : 'off') : null
}

/** Project settings as the capture serves them, one row per project, read only. */
export function SettingsBoard() {
  const rows = readCapturedProjectPaths().filter(path => SETTINGS.some(([, view]) => readProjectView('projects', view, path) !== null))
  if (rows.length === 0) {
    return <UnservedNotice tooltip="post_api/projects.json holds no settings read for a captured project.">UNSERVED: GET /api/synapse/projects?view=auto-sync (and the other settings views) per project are not captured.</UnservedNotice>
  }
  return <section aria-label="Project settings" className="cortex-row-list">
    <div className="cortex-row-bar" role="toolbar" aria-label="Settings actions">
      <span className="cortex-row-bar__line">Read only. Settings change in Synapse itself, not from this site.</span>
    </div>
    {rows.map(path => <article className="cortex-row cortex-data-board-row" data-plain="" key={path}>
      <div className="cortex-row__main">
        <div className="cortex-row__head cortex-popout__row-head"><div className="cortex-row__chips">
          <span className="cortex-row__title cortex-popout__row-title">{readProjectDisplayName(path) ?? path}</span>
        </div></div>
        <div className="cortex-popout__row-tags">
          {SETTINGS.map(([key, view, column]) => <RecessedWell key={key} tone="quiet" tooltip={`GET /api/synapse/projects?view=${view} · ${column}`}>
            {`${key} · ${switchText(readProjectView<SettingRead>('projects', view, path), column) ?? 'not reported'}`}
          </RecessedWell>)}
        </div>
      </div>
    </article>)}
    {rows.length === 0 && <p className="cortex-overview__empty">The capture lists no project settings.</p>}
  </section>
}
