import type { ReactNode } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'
import { readTaskList } from '../tasks/readers/taskListReader'
import { readTaskAttention } from '../tasks/readers/taskAttentionReader'
import { readTaskMatrix } from '../tasks/readers/taskMatrixReader'
import { readFleetDecisions } from './readers/fleetDecisionsReader'

const NOT_REPORTED = String.fromCodePoint(0x2014)

const MISSING_LIST = 'Not reported: no supplied task list for this card.'

interface Fact { label: string; value: string; tone: string; note: ReactNode }

/** The Roadmap pop-out foot: the page's own line and the history action. */
export function RoadmapFoot() {
  return <div className="synapse-popouts__foot-line">
    <span className="cortex-overview__subtitle synapse-popouts__foot-note">Click a milestone for its tasks in the Tasks pop-out.</span>
    <Button variant="quiet" size="small">Project history</Button>
  </div>
}

/** The Roadmap pop-out body of Synapse Pop-outs.dc.html (lines 47 to 60 and 114 to 160). Every figure is read from a supplied response; a figure with no source shows as not reported. */
export function RoadmapView() {
  const counts = readTaskAttention().counts
  const quarters = readTaskMatrix().quarters
  const inReview = readTaskList({ status: 'review', project_path: null, query: '' })
  const decisions = readFleetDecisions().items
  const reviewNote: ReactNode = inReview === null ? NOT_REPORTED : <>{inReview.items.map(item => <span key={item.task_id}>#{item.task_id} </span>)}in review</>
  const facts: Fact[] = [
    { label: 'progress', value: NOT_REPORTED, tone: 'plain', note: NOT_REPORTED },
    { label: 'blockers', value: String(counts.blocked_rework), tone: 'critical', note: NOT_REPORTED },
    { label: 'in review', value: String(counts.in_review), tone: 'plain', note: reviewNote },
    { label: 'roadmap approval', value: NOT_REPORTED, tone: 'warning', note: NOT_REPORTED },
  ]
  return <>
    <div className="synapse-popouts__facts">
      {facts.map(fact => <div className="cortex-fact" data-tone={fact.tone} key={fact.label}>
        <span className="cortex-fact__label">{fact.label}</span>
        <span className="cortex-fact__value">{fact.value}</span>
        <span className="cortex-fact__note"><span>{fact.note}</span></span>
      </div>)}
    </div>
    <div className="synapse-popouts__roadmap">
      <section className="cortex-card synapse-popouts__roadmap-card">
        <div className="cortex-card__head"><h2 className="cortex-card__title">Milestones</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--quiet">{NOT_REPORTED}</span></div></div>
        <div className="cortex-card__body">
          <div className="cortex-table-scroll" role="region" aria-label="Milestones" tabIndex={0}>
            <table className="cortex-table">
              <thead><tr><th>milestone</th><th className="synapse-popouts__milestone-progress">progress</th><th>resolved</th></tr></thead>
              <tbody>
                {quarters.map((row, index) => <tr key={index}>
                  <td title={row.project_path}>{row.quarter_label}</td>
                  <td><span className="cortex-meter synapse-popouts__milestone-meter" role="meter" aria-label={row.quarter_label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={row.progress_pct}><span className="cortex-meter__fill" style={{ inlineSize: `${row.progress_pct}%` }} /></span></td>
                  <td className="synapse-popouts__nowrap">{row.resolved_tasks} of {row.total_tasks} {row.is_complete && <span className="cortex-badge cortex-tone--ok">done</span>}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <div className="synapse-popouts__roadmap-column">
        <section className="cortex-card">
          <div className="cortex-card__head"><h2 className="cortex-card__title">Blocking forward movement</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--critical">{counts.blocked_rework}</span></div></div>
          <div className="cortex-card__body synapse-popouts__card-body">
            <ol className="cortex-feed" />
            <p className="cortex-overview__empty">{MISSING_LIST}</p>
          </div>
        </section>
        <section className="cortex-card">
          <div className="cortex-card__head"><h2 className="cortex-card__title">Next steps</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--sodium">{counts.open_unassigned} awaiting assignment</span></div></div>
          <div className="cortex-card__body synapse-popouts__card-body">
            <ol className="cortex-feed" />
            <p className="cortex-overview__empty">{MISSING_LIST}</p>
          </div>
        </section>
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
