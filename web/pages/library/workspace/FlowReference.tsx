import { Pill } from '@/core/components/DataSurfaces'
import { SectionHeader } from '@/core/components/SectionHeader'
import { Card } from '@/core/components/Surface'
import type { ReferenceCard, ReferenceModel, ReferenceStage, ReferenceStep } from './flowReference.js'
import './LibraryWorkspace.css'

/** The HTML the reference model carries, rendered from the config's own text. */
function Prose({ html }: { html: string }) {
  return html ? <div className="cortex-library-prose" dangerouslySetInnerHTML={{ __html: html }} /> : null
}

function Step({ step, accent }: { step: ReferenceStep; accent?: string }) {
  return <Card id={step.anchor} headingLevel={3} accent={accent} title={`${step.number}. ${step.title}`}
    titleMeta={step.decision && <Pill tone="sodium">Decision</Pill>}>
    {step.line && <p>{step.line}</p>}
    <Prose html={step.html} />
    {step.outcomes.length > 0 && <ul className="cortex-library-prose">
      {step.outcomes.map((outcome, at) => <li key={at}>
        <Pill tone="frost">{outcome.answer}</Pill>{' '}
        {outcome.targets.map((target, i) => <span key={target.href}>{i > 0 && ', '}<a href={target.href}>{target.label}</a></span>)}
      </li>)}
    </ul>}
  </Card>
}

/** Titled texts side by side, one card each. */
function TitledCards({ cards, accent, treatment }: { cards: ReferenceCard[]; accent?: string; treatment?: 'elevated' }) {
  return cards.length > 0 && <div className="cortex-article-topics cortex-library-cards">
    {cards.map((card, at) => <Card key={at} headingLevel={3} headingTreatment={treatment} accent={accent} title={card.title}>
      <Prose html={card.html} />
    </Card>)}
  </div>
}

/** One stage of a flow: its introduction, its steps in the order they run, then its longer account. */
export function FlowStage({ stage, headingLevel = 2 }: { stage: ReferenceStage; headingLevel?: 2 | 3 }) {
  const [only, ...rest] = stage.groups
  // A label the title or another label already says is left out.
  const labels = [stage.meta, rest.length ? '' : only?.label ?? ''].filter((label, at, all) =>
    label && [stage.label, ...all.slice(0, at)].every(said => said.toLowerCase() !== label.toLowerCase()))
  return <Card id={stage.anchor} headingLevel={headingLevel} accent={stage.accent} title={stage.label}
    titleMeta={labels.length > 0 && labels.map(label => <Pill key={label}>{label}</Pill>)}>
    <Prose html={stage.intro} />
    {stage.groups.map(group => <div key={group.id} className="cortex-library-group">
      {rest.length > 0 && <SectionHeader title={group.label} />}
      <div className="cortex-article-topics cortex-library-steps">
        {group.steps.map(step => <Step key={step.anchor} step={step} accent={stage.accent} />)}
      </div>
    </div>)}
    <TitledCards cards={stage.notes} accent={stage.accent} treatment="elevated" />
    <Prose html={stage.background} />
    <TitledCards cards={stage.sections} accent={stage.accent} />
  </Card>
}

/** A product's technical reference: the overview, each stage of its flow, then its scenarios. */
export function FlowReference({ model, lead }: { model: ReferenceModel; lead: string }) {
  return <div className="cortex-flow-reference">
    <Card title="Overview" titleMeta={model.overview?.meta && <Pill>{model.overview.meta}</Pill>}>
      <p>{lead}</p>
      <Prose html={model.overview?.html ?? ''} />
      <TitledCards cards={model.overview?.sections ?? []} />
    </Card>
    {model.stages.map(stage => <FlowStage key={stage.anchor} stage={stage} />)}
    {model.scenarios.length > 0 && <Card title="Scenarios">
      <TitledCards cards={model.scenarios.map(scenario => ({ title: scenario.label, html: scenario.html }))} />
    </Card>}
  </div>
}
