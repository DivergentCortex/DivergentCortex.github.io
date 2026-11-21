import { useState, type CSSProperties } from 'react'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import { OverviewDialog } from '../../../../foundation/frontend/src/core/components/OverviewDialog'
import { Button } from '../../../../foundation/frontend/src/core/components/Button'
import { StatusIcon } from '../../../../foundation/frontend/src/core/components/animated-icons/visage-icon-set-attempt-4/VisageIcons'
import site from '../../../config/site.json'
import demoStatus from '../config/demo-status.json'
import { showcaseCaptures } from './data/showcaseData'
import { SynapseThreads } from './threads/SynapseThreads'
import type { ThreadMessage, ThreadMessageResponse } from './threads/ThreadMessages'
import { ThreadControls, type ThreadFilter, type ThreadOrder } from './threads/ThreadControls'
import { ThreadHandoffBar } from './threads/ThreadHandoffBar'
import { ThreadComposer } from './threads/ThreadComposer'
import { projectColor } from './threads/threadAppearance'
import { TaskBoard, type TaskRow } from './boards/TaskBoard'
import { TaskDetail } from './boards/TaskDetail'
import { FleetBoard, type AgentRow, type AgentTokens } from './boards/FleetBoard'
import type { FleetScope } from './boards/fleetFilter'
import { readRosterViews } from './data/rosterViews'
import { PerformanceBoard } from './boards/PerformanceBoard'
import { SystemBoard } from './boards/SystemBoard'
import { ProjectLanes } from './boards/ProjectLanes'
import './SynapseWorkspace.css'

interface ProjectRow { project_path: string; display_name: string | null; active_agents: number | null }
const listedTasks = (showcaseCaptures.tasks.list as { items: TaskRow[] }).items
const detailTasks = Object.values(showcaseCaptures.tasks.detail as Record<string, { task: TaskRow }>).map(detail => detail.task)
const tasks = [...listedTasks, ...detailTasks.filter(detail => !listedTasks.some(task => task.task_id === detail.task_id))]
const agents = (showcaseCaptures.agents.roster as { items: AgentRow[] }).items
const rosterViews = readRosterViews(showcaseCaptures)
const agentTokens = (showcaseCaptures.agents.tokens as { items: AgentTokens[] }).items
const projects = (showcaseCaptures.projects.list as { projects: ProjectRow[] }).projects
const messageResponse = showcaseCaptures.messages.messages as ThreadMessageResponse
const pages = site.pages.filter(page => page.door === 'synapse')
const doors = site.portal.doors.map(door => ({ ...door, href: door.id === 'synapse' ? '/web/pages/synapse/' : door.href }))
const demoCounts = demoStatus as Record<string, Partial<Record<'working' | 'stalled' | 'idle', number>>>

function Action({ children, onClick, disabled = false }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return <Button variant="secondary" size="small" onClick={onClick} disabled={disabled}>{children}</Button>
}

export function SynapseWorkspace() {
  const [modal, setModal] = useState<string | null>(null)
  const [project_path, setProjectPath] = useState<string | null>(null)
  const [task, setTask] = useState<TaskRow | null>(null)
  const [filter, setFilter] = useState<ThreadFilter>('all')
  const [order, setOrder] = useState<ThreadOrder>('newest')
  const [topic, setTopic] = useState<string | null>(null)
  const [view, setView] = useState<'stream' | 'lanes'>('stream')
  const [reply, setReply] = useState<ThreadMessage | null>(null)
  const [fleetScope, setFleetScope] = useState<FleetScope | null>(null)
  const [staged, setStaged] = useState<ReadonlySet<number>>(() => new Set())
  const [sent, setSent] = useState<ReadonlySet<number>>(() => new Set(messageResponse.items.filter(m => m.advisor_sent_at != null).map(m => m.message_id)))
  const [read, setRead] = useState<ReadonlySet<number>>(() => new Set())
  const scopedMessages = messageResponse.items.filter(m => project_path === null || m.project_path === project_path)
  function addIds(setter: React.Dispatch<React.SetStateAction<ReadonlySet<number>>>, ids: number[]) {
    setter(previous => new Set([...previous, ...ids]))
  }
  function stage(message_id: number) {
    if (sent.has(message_id)) {
      setSent(previous => { const next = new Set(previous); next.delete(message_id); return next })
      return
    }
    setStaged(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }
  function openPage(id: string) {
    if (id === 'watch') { setModal(null); return }
    if (id === 'fleet') setFleetScope(null)
    setTask(null)
    setModal(id)
  }
  const health = (showcaseCaptures.fleet.health as { health_status?: { overall?: string } }).health_status?.overall
  const tray = <div className="synapse-tray">
    {health && <span className={'cortex-badge cortex-tone--' + (health === 'healthy' ? 'ok' : health === 'critical' ? 'critical' : 'warning')}>● {health}</span>}
    <div role="radiogroup" aria-label="Board view" data-segmented="true" className="cortex-radio-group">{([['stream', 'One list'], ['lanes', 'By project']] as const).map(([id, label]) => <label className="cortex-choice" key={id}><button type="button" role="radio" className="cortex-radio" data-state={view === id ? 'checked' : 'unchecked'} aria-checked={view === id} onClick={() => setView(id)} /><span>{label}</span></label>)}</div>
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
              <button className="cortex-watch-project__select" type="button" aria-pressed={project_path === project.project_path} title={project.project_path}
                onClick={() => setProjectPath(project.project_path)}>
                <span className="cortex-watch-project__swatch" aria-hidden="true" />
                <span className="cortex-watch-project__name">{project.display_name ?? project.project_path.split('/').filter(Boolean).at(-1) ?? project.project_path}</span>
              </button>
              <span className="cortex-watch-project__states">{([['working', 'Working'], ['stalled', 'Stalled'], ['idle', 'Idle']] as const).map(([status, label]) => <button key={status} type="button" className="cortex-watch-project__state" data-tone={status === 'working' ? 'ok' : status === 'stalled' ? 'warning' : 'quiet'} aria-label={`${label} agents in ${project.display_name ?? project.project_path}`} title={`${label} agents: ${demoCounts[project.project_path]?.[status] ?? 'not supplied'}`} onClick={() => { setFleetScope({ project_path: project.project_path, activity: status }); setModal('fleet') }}><StatusIcon status={status} /><span className="cortex-watch-stat__number">{demoCounts[project.project_path]?.[status] ?? '—'}</span><span className="cortex-watch-project__state-label">{label}</span></button>)}</span>
            </div>)}
          </nav>
          <span className="cortex-watch-overview__scope" role="status"><span className="cortex-watch-overview__scope-mark" />{project_path === null ? 'Viewing all threads' : project_path}</span>
        </header>
        {view === 'stream' ? <section className="synapse-threads" aria-label="Threads">
          <ThreadControls filter={filter} order={order} onFilter={setFilter} onOrder={setOrder} />
          {topic && <button type="button" className="cortex-chip-bar__chip" onClick={() => setTopic(null)}>topic · {topic} ×</button>}
          <ThreadHandoffBar messages={scopedMessages} staged={staged} sent={sent} read={read} clearStaged={() => setStaged(new Set())}
            onCopied={ids => { addIds(setSent, ids); setStaged(previous => new Set([...previous].filter(id => !ids.includes(id)))) }}
            onRead={ids => addIds(setRead, ids)} onResetSent={ids => setSent(previous => new Set([...previous].filter(id => !ids.includes(id))))} />
          <SynapseThreads captures={showcaseCaptures} project_path={project_path} topic={topic} filter={filter} order={order} staged={staged} sent={sent} read={read} onStage={stage} onReply={setReply} />
          <ThreadComposer projects={projects} topics={(showcaseCaptures.messages.topics as { topics: { project_path: string; topic: string; last_used_at: string | null }[] }).topics} openFleet={() => openPage('fleet')}
            reply={reply} onShowTopic={(path, value) => { setProjectPath(path); setFilter('all'); setTopic(value) }} />
        </section> : <ProjectLanes projects={project_path === null ? projects : projects.filter(project => project.project_path === project_path)} agents={agents} messages={messageResponse.items} onOpen={path => { setProjectPath(path); setView('stream') }} />}
      </div>
      {modal !== null && <OverviewDialog title={pages.find(page => page.id === modal)?.title ?? modal} onClose={() => { setModal(null); setTask(null) }}>
        {modal === 'tasks' && (task ? <TaskDetail task={task} detail={(showcaseCaptures.tasks.detail as Record<string, Parameters<typeof TaskDetail>[0]['detail']>)[String(task.task_id)]} onBack={() => setTask(null)} /> : <TaskBoard tasks={tasks} performance={(showcaseCaptures.agents.performance as { items: Parameters<typeof TaskBoard>[0]['performance'] }).items} onOpen={setTask} />)}
        {modal === 'fleet' && <FleetBoard rosterViews={rosterViews} tokens={agentTokens} tasks={tasks} scope={fleetScope} onClearScope={() => setFleetScope(null)} onOpenTask={item => { setTask(item); setModal('tasks') }} />}
        {modal === 'performance' && <PerformanceBoard items={(showcaseCaptures.agents.scoreboard as Parameters<typeof PerformanceBoard>[0] extends { items: infer T } ? { items: T } : never).items} />}
        {modal === 'system' && <SystemBoard services={(showcaseCaptures.fleet.services as Parameters<typeof SystemBoard>[0]).services} />}
        {!['tasks', 'fleet', 'performance', 'system'].includes(modal) && <p className="cortex-overview__empty">This view is being connected.</p>}
      </OverviewDialog>}
    </SiteShell>
  )
}
