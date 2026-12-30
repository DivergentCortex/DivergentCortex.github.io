import '@/core/components/Popouts.css'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card, Well } from '@/core/components/Surface'
import { RadioGroup } from '../controls/RadioGroup'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { useState } from 'react'
import { useProjectRegistry, useLinchMootResponse, type ServedProject } from '../data/liveApi'
import type { TaskListResponse, TaskRow } from '../tasks/types'
import { Pressable } from '@/core/components/Pressable'
import { Select } from '@/core/components/FormControls'
import { ContentState } from '@/core/components/ContentState'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { OPERATOR_SESSION_PATH, OperatorSession } from '../boards/OperatorSession'
import { Button } from '@/core/components/Button'
import { ProjectSwatch } from '@/core/components/ProjectMark'
import { NOT_REPORTED_TEXT } from '../format/stateTone'

export type RequestsTab = 'req' | 'res'

const tabs: readonly { id: RequestsTab; label: string }[] = [
  { id: 'req', label: 'requests' },
  { id: 'res', label: 'research' },
]

const sections: Readonly<Record<RequestsTab, { title: string; help: string }>> = {
  req: {
    title: 'Requests',
    help: 'requests_list',
  },
  res: {
    title: 'Research records',
    help: 'research_list',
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

const ALL_PROJECTS = '__all__'

/** One research record as `research?view=search` serves it, keys as served. */
interface ResearchRecord {
  research_id: number
  project_path: string | null
  title: string | null
  summary: string | null
  author_id: string | null
  created_at: string | null
  revision_count: number | null
  view_version?: string | null
}
interface ResearchSearch {
  ok: boolean
  rows: readonly ResearchRecord[]
  returned: number
  available: number
  complete: boolean
  continuation?: { offset: number; limit: number } | null
}

function ResearchList({ project, projects }: { project: string | null; projects: readonly ServedProject[] }) {
  const [openRecord, setOpenRecord] = useState<{ research_id: number; project_path: string | null } | null>(null)
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const read = useLinchMootResponse<ResearchSearch>('research', 'search', project ? { project_path: project } : {}, authenticated)
  const search = read.data
  const detailProject = openRecord?.project_path ?? project
  const detail = useLinchMootResponse<{
    record?: ResearchRecord
    revision?: { title?: string; body?: string; summary?: string }
  }>('research', 'detail', { project_path: detailProject, research_id: openRecord?.research_id ?? null },
    authenticated && openRecord !== null && detailProject !== null)
  const section = sections.res
  const text = detail.data?.revision?.body ?? detail.data?.revision?.summary ?? detail.data?.record?.summary
  const rows = search && Array.isArray(search.rows) ? search.rows : null
  const served = search ? { returned: search.returned, available: search.available, complete: search.complete } : undefined
  return (
    <Card title={section.title} headingTreatment="elevated"
      titleMeta={search && <RecessedWell tone="frost">{search.returned} of {search.available}</RecessedWell>}
      actions={<CardHelpButton entryKey={section.help} served={served} />}>
      {!authenticated && !session.isPending && <OperatorSession />}
      {search === null && <ContentState status={session.isPending || read.pending ? 'loading' : read.error || session.error ? 'error' : 'unavailable'}
        detail={read.error ?? session.error?.message ?? (authenticated ? 'Research records unavailable.' : 'Sign in to read research records.')} />}
      {search !== null && rows === null && <ContentState status="error" detail="Research response did not include rows." />}
      {rows !== null && search !== null && search.returned === 0 && <ContentState status="empty"
        detail={project ? 'LinchMoot returned no records for this project.' : 'LinchMoot returned no research records.'} />}
      {rows !== null && rows.length > 0 && <ol className="cortex-feed">{rows.map(item => {
        const projectName = projects.find(row => row.project_path === item.project_path)?.display_name ?? null
        const isOpen = openRecord?.research_id === item.research_id
        return <li key={item.research_id} className="cortex-feed__item cortex-tone--quiet">
          <div className="cortex-popout__feed-line">
            <RecessedWell>#{item.research_id}</RecessedWell>
            <RecessedWell tone="quiet">
              <ProjectSwatch project={projectName} />
              <span>{projectName ?? item.project_path ?? NOT_REPORTED_TEXT}</span>
            </RecessedWell>
            {item.author_id && <IdentityLabel><span>{item.author_id}</span></IdentityLabel>}
            {item.created_at && <RecessedWell><time dateTime={item.created_at}>{item.created_at}</time></RecessedWell>}
            {item.revision_count != null && <RecessedWell>{item.revision_count} revisions</RecessedWell>}
          </div>
          <div className="cortex-popout__feed-line"><span className="cortex-popout__feed-text">{item.title ?? 'Title not reported'}</span>
            <Button size="small" variant="quiet" aria-expanded={isOpen}
              onClick={() => setOpenRecord(isOpen ? null : { research_id: item.research_id, project_path: item.project_path })}>
              {isOpen ? 'Close record' : 'Read record'}
            </Button></div>
          {isOpen && (text != null ? <Well><p className="cortex-respond__preview">{text}</p></Well>
            : <ContentState status={detail.pending ? 'loading' : detail.error ? 'error' : 'unavailable'} detail={detail.error ?? 'Record body unavailable.'} />)}
        </li>
      })}</ol>}
    </Card>
  )
}

export function RequestsView({ tab, onOpenTask }: { tab: RequestsTab; onOpenTask: (task: TaskRow) => void }) {
  const registry = useProjectRegistry()
  const projects = registry.data?.projects ?? []
  const [requestsSelection, setRequestsProject] = useState<string | null>(null)
  const [researchProject, setResearchProject] = useState<string | null>(null)
  const requestsProject = requestsSelection ?? registry.data?.active_project ?? projects[0]?.project_path ?? null
  const projectOptions = projects.map(row => ({ value: row.project_path, label: row.display_name ?? row.project_path }))
  const researchOptions = [{ value: ALL_PROJECTS, label: 'All projects' }, ...projectOptions]
  return <>
    {tab === 'res'
      ? <Select compact fitTrigger label="Requests and research project" value={researchProject ?? ALL_PROJECTS}
          options={researchOptions}
          onValueChange={value => setResearchProject(value === ALL_PROJECTS ? null : value)} />
      : projects.length > 0 && <Select compact fitTrigger label="Requests and research project" value={requestsProject ?? ''}
          options={projectOptions}
          onValueChange={setRequestsProject} />}
    {registry.error && <UnservedNotice>{registry.error}</UnservedNotice>}
    {tab === 'res' ? <ResearchList key={researchProject ?? 'all'} project={researchProject} projects={projects} />
      : <DeferredRequests key={requestsProject} project={requestsProject} onOpenTask={onOpenTask} />}
  </>
}

function DeferredRequests({ project, onOpenTask }: { project: string | null; onOpenTask: (task: TaskRow) => void }) {
  const [page, setPage] = useState(1)
  const { data, error, pending } = useLinchMootResponse<TaskListResponse>('tasks', 'list',
    { project_path: project, status: 'deferred', page }, project !== null)
  const nextPage = data?.next_page
  return <Card title={sections.req.title} headingTreatment="elevated"
    titleMeta={data && <RecessedWell tone="frost">{data.total} deferred</RecessedWell>}
    actions={<CardHelpButton entryKey={sections.req.help} />}>
    {data === null && <ContentState status={pending ? 'loading' : error ? 'error' : 'unavailable'} detail={error ?? 'Select a project to see deferred tasks.'} />}
    {data?.items.length === 0 && <ContentState status="empty" detail="LinchMoot returned no deferred tasks for this project." />}
    {data && data.items.length > 0 && <ol className="cortex-feed">
      {data.items.map(task => <li key={task.task_id} className="cortex-feed__item cortex-tone--quiet">
        <div className="cortex-popout__feed-line"><RecessedWell>#{task.task_id}</RecessedWell>
          <Pressable treatment="card-heading" onClick={() => onOpenTask(task)}>{task.title}</Pressable>
        </div>
      </li>)}
    </ol>}
    {(page > 1 || nextPage != null) && <div className="cortex-respond__actions">
      {page > 1 && <Button size="small" variant="quiet" onClick={() => setPage(page - 1)}>Previous page</Button>}
      <RecessedWell>Page {page}</RecessedWell>
      {nextPage != null && <Button size="small" variant="quiet" onClick={() => setPage(nextPage)}>Next page</Button>}
    </div>}
  </Card>
}
