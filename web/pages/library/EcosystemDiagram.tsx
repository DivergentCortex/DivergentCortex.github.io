import { Fragment, type ReactNode } from 'react'
import { Card, Well } from '@/core/components/Surface'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { doorIdentity } from './doorIdentity'
import library from './library.json'

type System = typeof library.diagram.tiers[number][number]

function SystemCard({ system }: { system: System }) {
  return <Card {...doorIdentity(system.id, system.name)}><p>{system.statement}</p></Card>
}

/** The systems from the operator down, one card each. A tier of several peers shares one well. */
export function EcosystemDiagram({ children }: { children: ReactNode }) {
  return (
    <div className="cortex-page-section" role="figure" aria-label={library.diagram.title}>
      {library.diagram.tiers.map(tier => (
        <Fragment key={tier[0].id}>
          {tier.length === 1 ? <SystemCard system={tier[0]} /> : (
            <Well>
              <BalancedCardGrid>
                {tier.map(system => (
                  <BalancedCardGridItem key={system.id}><SystemCard system={system} /></BalancedCardGridItem>
                ))}
              </BalancedCardGrid>
            </Well>
          )}
        </Fragment>
      ))}
      <Card>
        <p>{library.diagram.note}</p>
        {children}
      </Card>
    </div>
  )
}
