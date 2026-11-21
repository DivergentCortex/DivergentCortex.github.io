import { useState } from 'react'
import { SiteShell } from '../../../foundation/frontend/src/core/layout/SiteShell'
import { OverviewDialog } from '../../../foundation/frontend/src/core/components/OverviewDialog'
import site from '../../config/site.json'
import { showcaseCaptures } from './showcaseData'
import { SynapseThreads } from './SynapseThreads'
import { ThreadControls, type ThreadFilter, type ThreadOrder } from './ThreadControls'
import { ThreadHandoffBar } from './ThreadHandoffBar'
import { ThreadComposer } from './ThreadComposer'
import { TaskBoard, type TaskRow } from './TaskBoard'
import { FleetBoard, type AgentRow } from './FleetBoard'
import { PerformanceBoard } from './PerformanceBoard'
import { SystemBoard } from './SystemBoard'
import './SynapseWorkspace.css'

interface ProjectRow { project_path: string; display_name: string | null }
const tasks = (showcaseCaptures.tasks.list as { items: TaskRow[] }).items
const agents = (showcaseCaptures.agents.roster as { items: AgentRow[] }).items
const projects = (showcaseCaptures.projects.list as { projects: ProjectRow[] }).projects
const pages = site.pages.filter(page => page.door === 'synapse')
const doors = site.portal.doors.map(door => ({ ...door, href: door.id === 'synapse' ? '/web/pages/synapse/' : door.href }))

function Action({ children, onClick, disabled = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <button className="cortex-button" data-slot="button" data-variant="secondary" data-size="small" type="button" onClick={onClick} disabled={disabled}><span className="cortex-button__face">{children}</span></button>
}

export function SynapseWorkspace() {
  const [modal, setModal] = useState<string | null>(null)
  const [project_path, setProjectPath] = useState<string | null>(null)
  const [task, setTask] = useState<TaskRow | null>(null)
  const [filter, setFilter] = useState<ThreadFilter>('all')
  const [order, setOrder] = useState<ThreadOrder>('newest')
  const [staged, setStaged] = useState<ReadonlySet<number>>(() => new Set())
  function stage(message_id: number) {
    setStaged(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }
  function openPage(id: string) {
    if (id === 'watch') { setModal(null); return }
    setTask(null)
    setModal(id)
  }
  const health = (showcaseCaptures.fleet.health as { health_status?: { overall?: string } }).health_status?.overall
  const tray = <div className="synapse-tray">
    {health && <span className={'cortex-badge cortex-tone--' + (health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</span>}
    <Action onClick={() => openPage('tasks')}>Tasks</Action>
    <Action onClick={() => openPage('advisor')}>Advisor</Action>
    <Action disabled>Pause</Action>
  </div>
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={pages} currentDoor="synapse" currentPage={modal ?? "watch"} tray={tray} onPage={openPage}>
      <div className="synapse-workspace">
        <header className="cortex-watch-projects">
          <nav className="cortex-watch-projects__list" aria-label="Project scope">
            <Action onClick={() => setProjectPath(null)}>All projects</Action>
            {projects.map(project => <button key={project.project_path} className="cortex-chip-bar__chip" type="button"
              aria-pressed={project_path === project.project_path} onClick={() => setProjectPath(project.project_path)}>{project.display_name ?? project.project_path}</button>)}
          </nav>
          <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{project_path === null ? 'Viewing all threads' : project_path}</span>
        </header>
        <section className="synapse-threads" aria-label="Threads">
          <ThreadControls filter={filter} order={order} onFilter={setFilter} onOrder={setOrder} />
          <ThreadHandoffBar staged={staged} clearStaged={() => setStaged(new Set())} />
          <SynapseThreads captures={showcaseCaptures} project_path={project_path} filter={filter} order={order} staged={staged} onStage={stage} />
          <ThreadComposer projects={projects} openFleet={() => openPage('fleet')} />
        </section>
      </div>
      {modal !== null && <OverviewDialog title={pages.find(page => page.id === modal)?.title ?? modal} onClose={() => { setModal(null); setTask(null) }}>
        {modal === 'tasks' && (task ? <div className="cortex-task-board__panel">
          <button className="cortex-overview__back" type="button" onClick={() => setTask(null)}>← Tasks</button>
          <h3>#{task.task_id} {task.title}</h3><p>Status: {task.status}</p><p>Owner: {task.owner_id ?? 'Not reported'}</p><p>Project: {task.project_path}</p>
        </div> : <TaskBoard tasks={tasks} onOpen={setTask} />)}
        {modal === 'fleet' && <FleetBoard agents={agents} />}
        {modal === 'performance' && <PerformanceBoard items={(showcaseCaptures.agents.scoreboard as Parameters<typeof PerformanceBoard>[0] extends { items: infer T } ? { items: T } : never).items} />}
        {modal === 'system' && <SystemBoard services={(showcaseCaptures.fleet.services as Parameters<typeof SystemBoard>[0]).services} />}
        {!['tasks', 'fleet', 'performance', 'system'].includes(modal) && <p className="cortex-overview__empty">This view is being connected.</p>}
      </OverviewDialog>}
    </SiteShell>
  )
}
