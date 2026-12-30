import { Button } from '@/core/components/Button'
import { FactStrip } from '@/core/layout/FactStrip'
import { FormattedText } from '@/core/components/FormattedText'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { Well } from '@/core/components/Surface'

interface TaskSpecificationProps {
  /** The demo's revise action; absent where the page is read-only. */
  onRevise?: () => void
  revision: string
  /** True when no effective specification was served and the task record's fields stand in. */
  fromTaskRecord: boolean
  description: string | null
  facts: readonly (readonly [string, string | null])[]
  testEvidence: string | null
}

export function TaskSpecification({ revision, fromTaskRecord, description, facts, testEvidence, onRevise }: TaskSpecificationProps) {
  return <section aria-label="Specification" className="cortex-task-board__panel">
    <SectionHeader title="Specification" meta={<>{fromTaskRecord && <RecessedWell tone="quiet">task record</RecessedWell>}<RecessedWell>{revision}</RecessedWell></>}
      actions={onRevise && <Button variant="secondary" size="small" onClick={onRevise}>Revise specification</Button>} />
    <Well>{description ? <FormattedText text={description} /> : <RecessedWell tone="quiet">Not reported</RecessedWell>}</Well>
    <FactStrip size="wide">
      {facts.map(([label, value]) => <div className="cortex-task-board__fact" key={label}>
        <span className="cortex-task-view__fact-label">{label}</span>
        <span className="cortex-task-view__fact-value" data-missing={value ? undefined : ''}>{value || 'not recorded'}</span>
      </div>)}
    </FactStrip>
    <div className="cortex-task-board__fact">
      <span className="cortex-task-view__fact-label">test evidence</span>
      {testEvidence ? <FormattedText text={testEvidence} /> : <span className="cortex-task-view__fact-value" data-missing="">not recorded</span>}
    </div>
  </section>
}
