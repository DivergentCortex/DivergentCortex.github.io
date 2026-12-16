import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { Input } from '@/core/components/FormControls'
import { ChoiceTile, ChoiceTileGroup, ChoiceTileSections } from '@/core/components/ChoiceTile'
import type { Launcher } from '../launcher/useLauncher'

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
          return <Button key={role} size="small" variant={category === role ? 'primary' : 'secondary'}
            data-category={role} aria-pressed={category === role} onClick={() => setCategory(role)}>
            {role === 'all' ? 'All agents' : role[0].toUpperCase() + role.slice(1)} ({count})
          </Button>
        })}
      </div>
      <ChoiceTileSections key={category} label="Choose an agent">
        {selected.length ? <ChoiceTileGroup label={category === 'all' ? 'All agents' : category} count={selected.length}>
          {selected.map(agent => <ChoiceTile key={agent.name_agent} data-agent={agent.name_agent}
            label={agent.name_agent} meta={agent.role} metaTone="frost" detail={agent.brief}
            selected={launcher.sel.agent === agent.name_agent} onClick={() => launcher.pickAgent(agent.name_agent)} />)}
        </ChoiceTileGroup> : <p role="status">No matching agents. Try another category or search term.</p>}
      </ChoiceTileSections>
    </div>
  </>
}
