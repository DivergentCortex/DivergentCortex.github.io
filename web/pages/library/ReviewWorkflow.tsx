import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'
import { FlowStormFigure } from './FlowStormFigure'

/* The same configs the standalone flowchart page draws, so the article and the page never drift. */
const operatingLoop = () => import('./flow-storm/configs/synapse-operations.json')
const independentReview = () => import('./flow-storm/configs/synapse-review.json')

/** The whole Synapse operating loop, full article width, then the review gate up close. */
export function ReviewWorkflow() {
  return <>
    <PageSection title="Operating loop: how Synapse runs an engineering fleet">
      <FlowStormFigure
        config={operatingLoop}
        presentation="expanded"
        expandHref="/library/synapse/flow.html"
        expandLabel="Open the full-page chart" />
    </PageSection>
    <PageSection title="Independent review: how a task gets to resolved">
      <FlowStormFigure
        config={independentReview}
        presentation="expanded"
        expandHref="/library/synapse/flow.html"
        expandLabel="Open the full-page charts" />
      <Card title="Why this workflow matters" accent="var(--cortex-data-frost)">
        <p>Submitting work is not the same as resolving it. The builder supplies evidence against a numbered specification revision. Two independent reviewers inspect that revision without seeing each other's reports.</p>
        <ul><li><strong>Huginn</strong> looks for unnecessary complexity and stronger architecture.</li><li><strong>Muninn</strong> looks for hidden defects and operational failure.</li><li><strong>One REWORK</strong> returns the task to implementation immediately.</li><li><strong>Two distinct non-owner PASS verdicts</strong> admit the task to documentation and synchronization.</li><li>Resolution follows verification of the published commit set.</li></ul>
        <p>The return path is rework on the active task, and a previous revision's verdict cannot resolve a later revision.</p>
      </Card>
    </PageSection>
  </>
}
