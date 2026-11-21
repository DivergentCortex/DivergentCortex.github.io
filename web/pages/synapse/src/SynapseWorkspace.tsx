import { useState, type CSSProperties } from 'react'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import { OverviewDialog } from '../../../../foundation/frontend/src/core/components/OverviewDialog'
import { Button } from '../../../../foundation/frontend/src/core/components/Button'
import site from '../../../config/site.json'
import { showcaseCaptures } from './data/showcaseData'
import { SynapseThreads } from './threads/SynapseThreads'
import { ThreadControls, type ThreadFilter, type ThreadOrder } from './threads/ThreadControls'
import { ThreadHandoffBar } from './threads/ThreadHandoffBar'
import { ThreadComposer } from './threads/ThreadComposer'
import { projectColor } from './threads/threadAppearance'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { TaskDetail } from './boards/TaskDetail'
import { FleetBoard, type AgentRow } from './boards/FleetBoard'
import { PerformanceBoard } from './boards/PerformanceBoard'
import { SystemBoard } from './boards/SystemBoard'
import './SynapseWorkspace.css'

interface ProjectRow { project_path: string; display_name: string | null }
const tasks = (showcaseCaptures.tasks.list as { items: TaskRow[] }).items
const agents = (showcaseCaptures.agents.roster as { items: AgentRow[] }).items
const projects = (showcaseCaptures.projects.list as { projects: ProjectRow[] }).projects
const pages = site.pages.filter(page => page.door === 'synapse')
const doors = site.portal.doors.map(door => ({ ...door, href: door.id === 'synapse' ? '/web/pages/synapse/' : door.href }))

function Action({ children, onClick, disabled = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <Button variant="secondary" size="small" onClick={onClick} disabled={disabled}>{children}</Button>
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
            <Button variant="secondary" size="small" aria-pressed={project_path === null} onClick={() => setProjectPath(null)}>All projects</Button>
            {projects.map(project => <div key={project.project_path} className="cortex-watch-project"
              data-selected={project_path === project.project_path}
              style={{ '--project-color': projectColor(project.display_name) } as CSSProperties}>
              <button className="cortex-watch-project__select" type="button" aria-pressed={project_path === project.project_path}
                onClick={() => setProjectPath(project.project_path)}>
                <span className="cortex-watch-project__swatch" aria-hidden="true" />
                <span className="cortex-watch-project__name">{project.display_name ?? project.project_path}</span>
              </button>
            </div>)}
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
        {modal === 'tasks' && (task ? <TaskDetail task={task} detail={(showcaseCaptures.tasks.detail as Record<string, Parameters<typeof TaskDetail>[0]['detail']>)[String(task.task_id)]} onBack={() => setTask(null)} /> : <TaskBoard tasks={tasks} onOpen={setTask} />)}
        {modal === 'fleet' && <FleetBoard agents={agents} />}
        {modal === 'performance' && <PerformanceBoard items={(showcaseCaptures.agents.scoreboard as Parameters<typeof PerformanceBoard>[0] extends { items: infer T } ? { items: T } : never).items} />}
        {modal === 'system' && <SystemBoard services={(showcaseCaptures.fleet.services as Parameters<typeof SystemBoard>[0]).services} />}
        {!['tasks', 'fleet', 'performance', 'system'].includes(modal) && <p className="cortex-overview__empty">This view is being connected.</p>}
      </OverviewDialog>}
    </SiteShell>
  )
}
