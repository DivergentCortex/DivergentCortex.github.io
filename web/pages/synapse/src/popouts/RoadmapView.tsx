import roadmap from '../../config/roadmap.json'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'
import { PopoutFoot } from './PopoutFoot'
import { readFleetDecisions } from './readers/fleetDecisionsReader'

const NOT_REPORTED = String.fromCodePoint(0x2014)

/** The Roadmap pop-out foot of Synapse Pop-outs.dc.html (lines 320 to 347, note and action from 469). */
export function RoadmapFoot() {
  return <PopoutFoot note="Click a milestone for its tasks in the Tasks pop-out.">
    <Button variant="quiet" size="small">Project history</Button>
  </PopoutFoot>
}

/** Project milestones, blockers and current work from the captured roadmap summaries. */
export function RoadmapView() {
  const decisions = readFleetDecisions().items
  return <>
    {roadmap.map(project => <section key={project.project_path} aria-label={project.display_name}>
      <h2 className="cortex-card__title">{project.display_name}</h2>
      <div className="synapse-popouts__facts">
        <div className="cortex-fact" data-tone="plain"><span className="cortex-fact__label">progress</span><span className="cortex-fact__value">{project.resolved_pct}%</span><span className="cortex-fact__note"><span className="cortex-meter" role="meter" aria-label="progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={project.resolved_pct}><span className="cortex-meter__fill" style={{ inlineSize: `${project.resolved_pct}%` }} /></span></span></div>
        <div className="cortex-fact" data-tone="critical"><span className="cortex-fact__label">blockers</span><span className="cortex-fact__value">{project.blocker_count}</span></div>
        <div className="cortex-fact" data-tone="plain"><span className="cortex-fact__label">in review</span><span className="cortex-fact__value">{project.in_review_count}</span></div>
        <div className="cortex-fact" data-tone="warning"><span className="cortex-fact__label">roadmap approval</span><span className="cortex-fact__value">{NOT_REPORTED}</span></div>
      </div>
      <div className="synapse-popouts__roadmap">
        <section className="cortex-card synapse-popouts__roadmap-card">
          <div className="cortex-card__head"><h3 className="cortex-card__title">Milestones</h3></div>
          <div className="cortex-card__body">
            <div className="cortex-table-scroll" role="region" aria-label="Milestones" tabIndex={0}>
              <table className="cortex-table">
                <thead><tr><th>milestone</th><th className="synapse-popouts__milestone-progress">progress</th><th>resolved</th></tr></thead>
                <tbody>{project.milestones.map(milestone => <tr key={milestone.milestone}>
                  <td>{milestone.milestone}</td>
                  <td><span className="cortex-meter synapse-popouts__milestone-meter" role="meter" aria-label={milestone.milestone} aria-valuemin={0} aria-valuemax={100} aria-valuenow={milestone.resolved_pct}><span className="cortex-meter__fill" style={{ inlineSize: `${milestone.resolved_pct}%` }} /></span> {milestone.resolved_pct}%</td>
                  <td className="synapse-popouts__nowrap">{milestone.resolved_tasks} of {milestone.total_tasks}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </div>
        </section>
        <div className="synapse-popouts__roadmap-column">
          <section className="cortex-card">
            <div className="cortex-card__head"><h3 className="cortex-card__title">Blocking forward movement</h3><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--critical">{project.blocker_count}</span></div></div>
            <div className="cortex-card__body synapse-popouts__card-body">
              <ol className="cortex-feed">{project.blocker_count === 0 ? <li className="cortex-feed__item cortex-tone--quiet">None</li> : project.blocking_items.map(task => <li className="cortex-feed__item cortex-tone--critical" key={task.task_id}><div className="cortex-feed__meta">#{task.task_id} · {task.status}</div><div>{task.title}</div></li>)}</ol>
            </div>
          </section>
          <section className="cortex-card">
            <div className="cortex-card__head"><h3 className="cortex-card__title">Next steps</h3></div>
            <div className="cortex-card__body synapse-popouts__card-body">
              <ol className="cortex-feed">{project.current_work.map(task => <li className="cortex-feed__item cortex-tone--sodium" key={task.task_id}>
                <div className="cortex-feed__meta">#{task.task_id} · {task.status}</div>
                <div className="synapse-popouts__feed-line"><span className="synapse-popouts__feed-text">{task.title}</span><Button variant="quiet" size="small" disabled>Assign</Button></div>
              </li>)}</ol>
            </div>
          </section>
        </div>
      </div>
    </section>)}
    <div className="synapse-popouts__roadmap"><div className="synapse-popouts__roadmap-column">
        <section className="cortex-card">
          <div className="cortex-card__head"><h2 className="cortex-card__title">Recent decisions</h2></div>
          <div className="cortex-card__body synapse-popouts__card-body">
            <ol className="cortex-feed">
              {decisions.map(decision => <li className="cortex-feed__item cortex-tone--violet" key={decision.decision_id}>
                <div className="cortex-feed__meta">#{decision.decision_id} · {decision.author_id ?? NOT_REPORTED}</div>
                <div className="synapse-popouts__feed-line"><span className="synapse-popouts__feed-text">{decision.decision_text}</span><Button variant="quiet" size="small">Read decision</Button></div>
              </li>)}
            </ol>
          </div>
        </section>
      </div>
    </div>
  </>
}
