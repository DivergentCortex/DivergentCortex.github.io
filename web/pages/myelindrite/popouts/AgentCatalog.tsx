import { useState } from 'react'
import { Boxes, CodeXml, Database, Network, Shield, Workflow } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { Input } from '@/core/components/FormControls'
import { ChoiceTile, ChoiceTileGroup, ChoiceTileSections } from '@/core/components/ChoiceTile'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { RecessedWell } from '@/core/components/RecessedWell'
import type { Launcher } from '../launcher/useLauncher'

const categoryIdentity = new Map([
  ['aggregation', { accent: 'var(--cortex-series-1)', Icon: Database }],
  ['engineering', { accent: 'var(--cortex-series-3)', Icon: CodeXml }],
  ['infrastructure', { accent: 'color-mix(in srgb, var(--cortex-series-6) 72%, var(--cortex-text-primary))', Icon: Network }],
  ['leadership & quality', { accent: 'var(--cortex-threshold-bloom)', Icon: Boxes }],
  ['platform & operations', { accent: 'var(--cortex-series-5)', Icon: Workflow }],
  ['security', { accent: 'var(--cortex-far-sodium)', Icon: Shield }],
])

export function AgentCatalog({ launcher }: { launcher: Launcher }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const terms = search.toLowerCase().trim().split(/\s+/)
  const roles = [...new Set(launcher.catalog.map(agent => agent.category))].sort()
  const matches = launcher.catalog.filter(agent => {
    const text = [agent.name_agent, agent.category, agent.authority_role, agent.role, agent.brief].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  const selected = category === 'all' ? matches : matches.filter(agent => agent.category === category)
  return <>
    <Input type="search" aria-label="Search agents" placeholder="Search by name, specialty or assignment"
      value={search} onChange={event => setSearch(event.target.value)} />
    <div className="launcher-catalog">
      <div className="launcher-catalog__roles" role="group" aria-label="Filter by category">
        {['all', ...roles].map(role => {
          const count = role === 'all' ? matches.length : matches.filter(agent => agent.category === role).length
          const identity = categoryIdentity.get(role)
          const label = role === 'all' ? 'All agents' : role[0].toUpperCase() + role.slice(1)
          return <Button key={role} size="small" variant={category === role ? 'primary' : 'secondary'}
            data-category={role} aria-pressed={category === role} onClick={() => setCategory(role)}>
            {identity ? <IdentityLabel accent={identity.accent} primary={category === role}>
              {label} ({count})
            </IdentityLabel> : <>{label} ({count})</>}
          </Button>
        })}
      </div>
      <ChoiceTileSections key={category} label="Choose an agent">
        {selected.length ? <ChoiceTileGroup label={category === 'all' ? 'All agents' : category} count={selected.length}>
          {selected.map(agent => {
            const identity = categoryIdentity.get(agent.category)
            return <ChoiceTile key={agent.name_agent} data-agent={agent.name_agent}
              label={agent.name_agent} accent={identity?.accent} detail={agent.brief}
              mark={identity && <identity.Icon aria-hidden="true" />}
              meta={<IdentityLabel accent={identity?.accent}>{agent.role}</IdentityLabel>}
              selected={launcher.sel.agent === agent.name_agent} onClick={() => launcher.pickAgent(agent.name_agent)} />
          })}
        </ChoiceTileGroup> : <RecessedWell role="status">No matching agents. Try another category or search term.</RecessedWell>}
      </ChoiceTileSections>
    </div>
  </>
}
