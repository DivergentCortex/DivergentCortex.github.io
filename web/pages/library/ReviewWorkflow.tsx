import { useId } from 'react'
import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'

/** Operational review flow, not a service dependency map. Each verdict belongs to the active revision. */
export function ReviewWorkflow() {
  const marker = useId()
  const arrow = `url(#${marker})`
  return <PageSection title="Engineering workflow: independent review">
    <div className="cortex-article-pair cortex-article-workflow">
      <Card title="Revision admission and review" accent="var(--cortex-data-frost)">
        <figure className="cortex-workflow-figure">
          <svg viewBox="0 0 660 490" role="img" aria-label="Builder submits a revision. Huginn and Muninn review independently in parallel. Any rework returns to the builder. Two independent passes advance to documentation, synchronization and resolution.">
            <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker></defs>
            <g className="cortex-workflow-lanes">
              <path d="M12 52H648 M12 152H648 M12 278H648 M12 375H648" />
              <text x="16" y="22">IMPLEMENTATION</text><text x="16" y="76">INDEPENDENT REVIEW</text><text x="16" y="174">VERDICT GATE</text><text x="16" y="302">FINALIZATION</text>
            </g>
            <g className="cortex-workflow-lines" markerEnd={arrow}>
              <path d="M330 46V65H205V93"/><path d="M330 65H455V93"/>
              <path d="M205 138V160H330V184"/><path d="M455 138V160H330"/>
              <path d="M330 256V313"/>
              <path className="cortex-workflow-return" d="M245 220H88V36H249"/>
              <path d="M330 345V389"/><path d="M330 421V451"/>
            </g>
            <g className="cortex-workflow-node">
              <rect x="250" y="8" width="160" height="38" rx="4"/><text x="330" y="24">Submit revision</text><text className="cortex-workflow-sub" x="330" y="38">Work receipts attached</text>
              <rect x="130" y="94" width="150" height="44" rx="4"/><text x="205" y="112">Huginn</text><text className="cortex-workflow-sub" x="205" y="127">Simplification / design</text>
              <rect x="380" y="94" width="150" height="44" rx="4"/><text x="455" y="112">Muninn</text><text className="cortex-workflow-sub" x="455" y="127">Failure modes / risk</text>
              <path className="cortex-workflow-gate" d="M330 184L415 220L330 256L245 220Z"/><text x="330" y="216">Verdicts</text><text className="cortex-workflow-sub" x="330" y="231">Active revision</text>
              <rect x="249" y="313" width="162" height="32" rx="4"/><text x="330" y="334">Documentation · Mimir</text>
              <rect x="249" y="389" width="162" height="32" rx="4"/><text x="330" y="410">Synchronization · Saga</text>
              <rect className="cortex-workflow-success" x="277" y="451" width="106" height="30" rx="15"/><text x="330" y="471">Resolved</text>
            </g>
            <g className="cortex-workflow-labels"><text className="cortex-workflow-rework" x="95" y="207">Any REWORK</text><text className="cortex-workflow-rework" x="95" y="236">Correct and resubmit</text><text x="342" y="283">Two distinct PASS verdicts</text><text x="342" y="372">Documented</text><text x="342" y="442">Remote verified</text><text x="422" y="208">Otherwise:</text><text x="422" y="225">await remaining verdict</text></g>
          </svg>
          <figcaption>Parallel review, asymmetric verdict quorum, and publication verification. The return path is rework on the active task; a previous revision's verdict cannot resolve a later revision.</figcaption>
        </figure>
      </Card>
      <Card title="Why this workflow matters" accent="var(--cortex-data-frost)">
        <p>Submitting work is not the same as resolving it. The builder supplies evidence against a numbered specification revision. Two independent reviewers inspect that revision without seeing each other's reports.</p>
        <ul><li><strong>Huginn</strong> looks for unnecessary complexity and stronger architecture.</li><li><strong>Muninn</strong> looks for hidden defects and operational failure.</li><li><strong>One REWORK</strong> returns the task to implementation immediately.</li><li><strong>Two distinct non-owner PASS verdicts</strong> admit the task to documentation and synchronization.</li><li>Resolution follows verification of the published commit set.</li></ul>
      </Card>
    </div>
  </PageSection>
}
