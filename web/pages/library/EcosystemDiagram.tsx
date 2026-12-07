import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import { PageSection } from '@/core/layout/Page'
import { doorIdentity } from './doorIdentity'
import library from './library.json'

function SystemCard({ id }: { id: string }) {
  const system = id === library.diagram.operator.id ? library.diagram.operator : library.products.find(item => item.id === id)
  if (!system) return null
  return <Card {...doorIdentity(system.id, system.name)}><RecessedWell>{system.statement}</RecessedWell></Card>
}

/** The rail that draws the systems from the operator down, one card each. Peers share one titled card. */
export function EcosystemDiagram() {
  return (
    <PageSection title="How the systems fit together" aria-label={library.diagram.title} role="figure" data-flex="rail">
      {library.diagram.tiers.map(tier => tier.length === 1 ? <SystemCard key={tier[0]} id={tier[0]} /> : (
        <Card key={tier[0]} title={library.diagram.peers_title}>
          {tier.map(id => <SystemCard key={id} id={id} />)}
        </Card>
      ))}
      <Card footer={<Button href={library.author.url} variant="quiet" size="small">{library.author.name}</Button>}>
        <RecessedWell>{library.diagram.note}</RecessedWell>
        <RecessedWell>Created and engineered by</RecessedWell>
      </Card>
    </PageSection>
  )
}
