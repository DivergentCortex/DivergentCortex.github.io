import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { RadioGroup } from '../controls/RadioGroup'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { useState } from 'react'
import { readCapturedProjectPaths, readProjectDisplayName, readProjectView } from '../data/postApi'

export type RequestsTab = 'req' | 'res'

const tabs: readonly { id: RequestsTab; label: string }[] = [
  { id: 'req', label: 'requests' },
  { id: 'res', label: 'research' },
]

const sections: Readonly<Record<RequestsTab, { title: string; help: string; unserved: string }>> = {
  req: {
    title: 'Requests',
    help: 'requests_list',
    unserved: 'UNSERVED: GET /api/synapse/tasks?view=list&status=deferred lists the deferred tasks. No deferred response is captured, so there is no request to open.',
  },
  res: {
    title: 'Research records',
    help: 'research_list',
    unserved: 'UNSERVED in capture: no GET /api/synapse/research?view=search response for this project (config/data/post_api/research.json).',
  },
}

const footNotes: Readonly<Record<RequestsTab, string>> = {
  req: 'A request is a deferred task.',
  res: 'Records are independent of task review and status.',
}

/** Switch between requests and research. */
export function RequestsTabs({ tab, onTab }: { tab: RequestsTab; onTab: (tab: RequestsTab) => void }) {
  return <RadioGroup label="Section" options={tabs} value={tab} onChange={onTab} />
}

export function requestsFootNote(tab: RequestsTab): string {
  return footNotes[tab]
}

/** One research record as `research?view=search` serves it, keys as served. */
interface ResearchRecord { research_id: number; title: string | null; source_path: string | null; created_by: string | null; created_at: string | null; revision_count: number | null }
interface ResearchSearch { ok: boolean; items: readonly ResearchRecord[]; returned: number; available: number; complete: boolean }

/** The research records each captured project's `research?view=search` read serves, one project at a time. */
function ResearchList() {
  const projects = readCapturedProjectPaths().filter(path => readProjectView('research', 'search', path) !== null)
  const [project, setProject] = useState<string | null>(projects[0] ?? null)
  const search = readProjectView<ResearchSearch>('research', 'search', project)
  const section = sections.res
  return (
    <Card
      title={section.title}
      actions={
        <>
          {search ? <RecessedWell tone="violet">{search.returned} of {search.available} · {search.complete ? 'complete' : 'partial'}</RecessedWell> : <RecessedWell tone="warning">count not served</RecessedWell>}
          <CardHelpButton entryKey={section.help} />
        </>
      }
    >
      {projects.length > 0 && <RadioGroup label="Project" options={projects.map(path => ({ id: path as string | null, label: readProjectDisplayName(path) ?? path }))} value={project} onChange={setProject} />}
      {search === null && <UnservedNotice>{section.unserved}</UnservedNotice>}
      {search !== null && search.items.length === 0 && <p className="cortex-overview__empty">The research read serves no records for this project.</p>}
      {search !== null && search.items.length > 0 && <ol className="cortex-feed">{search.items.map(record => <li key={record.research_id} className="cortex-feed__item">
        <div className="cortex-popout__feed-line">
          <RecessedWell tone="violet">#{record.research_id}</RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="agent">{record.created_by ?? 'not reported'}</RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="history">{record.created_at ?? 'not reported'}</RecessedWell>
          <RecessedWell tone="quiet">revisions · {record.revision_count ?? 'not reported'}</RecessedWell>
        </div>
        <div className="cortex-popout__feed-line"><span className="cortex-popout__feed-text">{record.title ?? record.source_path ?? 'not reported'}</span></div>
      </li>)}</ol>}
    </Card>
  )
}

/** The selected tab's list: its name, help and the read that would serve its rows and counts. */
export function RequestsView({ tab }: { tab: RequestsTab }) {
  if (tab === 'res') return <ResearchList />
  const section = sections[tab]
  return (
    <Card
      title={section.title}
      actions={
        <>
          <RecessedWell tone="warning">count not served</RecessedWell>
          <CardHelpButton entryKey={section.help} />
        </>
      }
    >
      <UnservedNotice>{section.unserved}</UnservedNotice>
    </Card>
  )
}
