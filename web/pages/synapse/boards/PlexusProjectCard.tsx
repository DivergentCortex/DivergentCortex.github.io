import { RecessedWell } from '@/core/components/RecessedWell'
import { DataCard } from '@/core/components/DataCard'
import { DataCardEvidenceRow } from '@/core/components/DataCardRows'
import { ProjectSwatch } from '@/core/components/ProjectMark'
import { ProviderIcon, resolveProvider } from '@/core/components/icons/VisageIcons'
import { Pressable } from '@/core/components/Pressable'
import type { ProjectRow } from '../data/activeProjects'
import { compactSeatName } from '../data/rosterViews'
import { activityTone, statusIconKey } from '../format/stateTone'
import type { AgentRow } from './FleetBoard'
import type { FleetFilter } from './fleetFilter'

interface PlexusProjectCardProps {
  project: ProjectRow
  selected: boolean
  onSelect: (project_path: string) => void
  onOpenGroup: (project_path: string, activity: FleetFilter) => void
  onOpenAgent: (project_path: string, agent: AgentRow) => void
}

export function PlexusProjectCard({ project, selected, onSelect, onOpenGroup, onOpenAgent }: PlexusProjectCardProps) {
  const name = project.display_name ?? project.project_path
  return <DataCard className="cortex-watch-project" title={name} density="compact"
    heading={<Pressable treatment="card-heading" data-walkthrough-target={`project:${project.project_path}`} aria-pressed={selected} title={project.project_path}
      onClick={() => onSelect(project.project_path)}>
      <ProjectSwatch project={name} />
      <span>{name}</span>
    </Pressable>}>
    <div role="group" aria-label={`Agent counts in ${name}`}><DataCardEvidenceRow>
      {project.group_counts.map(({ activity_group, count }) => (
        <RecessedWell key={activity_group} className="cortex-watch-project__state"
          tone={count === 0 ? 'quiet' : activityTone(activity_group)} statusIcon={statusIconKey(activity_group)}
          ariaLabel={`Open ${activity_group} agents in ${name}: ${count}`} tooltip={`${activity_group}: ${count}`}
          onClick={() => onOpenGroup(project.project_path, activity_group)}>
          <span className="cortex-watch-stat__number">{count}</span>
        </RecessedWell>
      ))}
    </DataCardEvidenceRow></div>
    {project.agents.length > 0 && <ul className="cortex-watch-project__agents" aria-label={`Agents in ${name}`}>
      {project.agents.map(agent => {
        const provider = resolveProvider(agent.model_provider)
        const identity = compactSeatName(agent, project.display_name)
        return <li key={agent.agent_id}>
          <Pressable className="cortex-lane__agent" data-group={agent.activity_group ?? undefined}
            title={agent.agent_id}
            aria-label={`Open ${agent.agent_id} in Fleet`} onClick={() => onOpenAgent(project.project_path, agent)}>
            <span className="cortex-watch-project__agent-name">{identity}{agent.name_instance ? ` ${agent.name_instance}` : null}</span>
            {provider && <ProviderIcon provider={provider} size={12} />}
          </Pressable>
        </li>
      })}
    </ul>}
  </DataCard>
}
