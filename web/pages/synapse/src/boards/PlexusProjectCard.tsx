import type { CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Pill } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import { StatusIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import type { ProjectRow } from '../data/activeProjects'
import { Pressable } from '../../../../../foundation/frontend/src/core/components/Pressable'

interface PlexusProjectCardProps {
  project: ProjectRow
  selected: boolean
  activeGroup: string | null
  onSelect: (project_path: string) => void
  onOpenGroup: (project_path: string, activity_group: string) => void
}

export function PlexusProjectCard({ project, selected, activeGroup, onSelect, onOpenGroup }: PlexusProjectCardProps) {
  return <div className="cortex-watch-project" data-selected={selected}
    style={{ '--project-color': project.project_color } as CSSProperties}>
    <Pressable className="cortex-watch-project__select" aria-pressed={selected} title={project.project_path}
      onClick={() => onSelect(project.project_path)}>
      <span className="cortex-watch-project__swatch" aria-hidden="true" />
      <span className="cortex-watch-project__name">{project.display_name}</span>
    </Pressable>
    <span className="cortex-watch-project__states">
      {project.group_counts.map(({ activity_group, count }) => (
        <Button key={activity_group} variant="secondary" size="small" compact className="cortex-watch-project__state"
          data-group={activity_group} aria-pressed={activeGroup === activity_group}
          aria-label={`Open ${activity_group} agents in ${project.display_name}: ${count}`}
          title={`Open ${activity_group} agents in Fleet`}
          onClick={() => onOpenGroup(project.project_path, activity_group)}>
          {activity_group === 'attention' || activity_group === 'idle' || activity_group === 'offline'
            ? <StatusIcon status={activity_group} /> : null}
          <span className="cortex-watch-stat__number">{count}</span>
          <span className="cortex-watch-project__state-label">{activity_group}</span>
        </Button>
      ))}
    </span>
    <Pill title="The capture does not supply a bounded agent preview or overflow count.">Agent preview unavailable</Pill>
  </div>
}
