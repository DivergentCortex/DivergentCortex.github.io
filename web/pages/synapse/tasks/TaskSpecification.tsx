import { Button } from '@/core/components/Button'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { Well } from '@/core/components/Surface'

interface TaskSpecificationProps {
  onRevise?: () => void
  revision: string
  description: string | null
  facts: readonly (readonly [string, string | null])[]
}

export function TaskSpecification({ revision, description, facts, onRevise }: TaskSpecificationProps) {
  return <section aria-label="Specification" className="cortex-task-board__panel">
    <SectionHeader title="Specification" meta={<RecessedWell>{revision}</RecessedWell>}
      actions={onRevise && <Button variant="secondary" size="small" onClick={onRevise}>Revise specification</Button>} />
    <Well><p className="cortex-task-view__prose">{description ?? 'Not reported'}</p></Well>
    <FactStrip size="wide">
      {facts.map(([label, value]) => <div className="cortex-task-board__fact" key={label}>
        <span className="cortex-task-view__fact-label">{label}</span>
        <span className="cortex-task-view__fact-value" data-missing={value ? undefined : ''}>{value || 'not recorded'}</span>
      </div>)}
    </FactStrip>
  </section>
}
