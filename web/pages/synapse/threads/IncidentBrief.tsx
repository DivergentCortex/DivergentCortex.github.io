import { RecessedWell } from '@/core/components/RecessedWell'
import { Well } from '@/core/components/Surface'
import walkthrough from '../config/walkthrough.json'
import './IncidentBrief.css'

export function IncidentBrief() {
  const { title, summary, facts, timeline, observations, next } = walkthrough.incident
  return <Well className="synapse-incident" aria-label="Incident evidence">
    <header className="synapse-incident__heading">
      <h3>{title}</h3>
      <RecessedWell tone="warning">High severity</RecessedWell>
    </header>
    <p>{summary}</p>
    <dl className="synapse-incident__facts">
      {facts.map(({ label, value }) => <div key={label}>
        <dt className="cortex-field-label">{label}</dt><dd>{value}</dd>
      </div>)}
    </dl>
    <div className="synapse-incident__details">
      <section className="synapse-incident__timeline">
        <h4>Confirmed timeline</h4>
        <ol>{timeline.map(({ time, event }) => <li key={time}><time>{time}</time><span>{event}</span></li>)}</ol>
      </section>
      <section className="synapse-incident__evidence">
        <h4>Evidence</h4>
        <p>{observations}</p>
        <div className="synapse-incident__next">
          <h4>Next action</h4>
          <p>{next}</p>
        </div>
      </section>
    </div>
  </Well>
}
