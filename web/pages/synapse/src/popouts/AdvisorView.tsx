import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { CardHelpButton } from '../help/CardHelp'
import { DisclosureNotice, UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { ThreadComposer, type ComposerLabels } from '../threads/ThreadComposer'

interface AdvisorViewProps {
  projects: readonly { project_path: string; display_name: string | null }[]
  topics: readonly { project_path: string; topic: string; last_used_at: string | null }[]
  openFleet: () => void
}

const advisorComposerLabels: ComposerLabels = {
  audience: 'all live advisor seats',
  placeholder: 'Ask the advisor: what needs my attention? Clean up this backlog. What shipped?',
  ariaLabel: 'Message to the advisor',
  submit: 'Send to advisor',
}

/** The Advisor's identity in the pop-out header: one role, serving every project. */
export function AdvisorSubtitle() {
  return (
    <span className="cortex-popout__advisor-identity">
      <RecessedWell tone="violet" utilityIcon="advisor">Role: advisor</RecessedWell>
      <RecessedWell tone="quiet">Scope: global, no project</RecessedWell>
      <CardHelpButton entryKey="advisor_overview" />
    </span>
  )
}

/** The Advisor pop-out: the conversation with the advisor role, its live seats, the attention list and its authority. */
export function AdvisorView({ projects, topics, openFleet }: AdvisorViewProps) {
  return (
    <div className="cortex-popout__advisor">
      <Card
        title="Conversation"
        actions={<CardHelpButton entryKey="advisor_conversation" />}
        footer={<ThreadComposer projects={projects} topics={topics} openFleet={openFleet} labels={advisorComposerLabels} />}
      >
        <UnservedNotice>UNSERVED: GET /api/synapse/advisor?view=conversation reads one project's conversation and needs an operator session. No global conversation read exists, and none is captured.</UnservedNotice>
      </Card>
      <aside className="cortex-popout__advisor-side" aria-label="Advisor seats, attention and authority">
        <Card title="Live advisor seats" actions={<CardHelpButton entryKey="advisor_seats" />}>
          <UnservedNotice>UNSERVED in capture: GET /api/synapse/advisor?view=agents with no project_path lists every live advisor seat. It needs an operator session and is not captured.</UnservedNotice>
        </Card>
        <Card title="Attention" actions={<CardHelpButton entryKey="advisor_attention" />}>
          <DisclosureNotice kind="wrongScope">GET /api/synapse/advisor?view=attention requires one project_path. No global attention read exists, and none is captured.</DisclosureNotice>
        </Card>
        <Card title="Authority" actions={<CardHelpButton entryKey="advisor_authority" />}>
          <UnservedNotice>UNSERVED in capture: GET /api/synapse/advisor?view=capabilities&agent_id=&lt;agent_id&gt; serves each seat's authority. It is not captured.</UnservedNotice>
        </Card>
      </aside>
    </div>
  )
}
