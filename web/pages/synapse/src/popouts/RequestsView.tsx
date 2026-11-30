import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { RadioGroup } from '../controls/RadioGroup'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'

export type RequestsTab = 'req' | 'res'

const tabs: readonly { id: RequestsTab; label: string }[] = [
  { id: 'req', label: 'requests' },
  { id: 'res', label: 'research' },
]

const sections: Readonly<Record<RequestsTab, { title: string; help: string; unserved: string }>> = {
  req: {
    title: 'Requests',
    help: 'requests_list',
    unserved: 'UNSERVED: GET /api/synapse/tasks?view=list&status=deferred lists the deferred tasks. No deferred response is captured, so there is no request to open.',
  },
  res: {
    title: 'Research records',
    help: 'research_list',
    unserved: 'UNSERVED: GET /api/synapse/research?view=search&project_path=<project_path> lists research records and view=detail opens one. Both need an operator session and neither is captured, so there is no record to open.',
  },
}

const footNotes: Readonly<Record<RequestsTab, string>> = {
  req: 'A request is a deferred task.',
  res: 'Records are independent of task review and status.',
}

/** Switch between requests and research. */
export function RequestsTabs({ tab, onTab }: { tab: RequestsTab; onTab: (tab: RequestsTab) => void }) {
  return <RadioGroup label="Section" options={tabs} value={tab} onChange={onTab} />
}

export function requestsFootNote(tab: RequestsTab): string {
  return footNotes[tab]
}

/** The selected tab's list: its name, help and the read that would serve its rows and counts. */
export function RequestsView({ tab }: { tab: RequestsTab }) {
  const section = sections[tab]
  return (
    <Card
      title={section.title}
      actions={
        <>
          <RecessedWell tone="warning">count not served</RecessedWell>
          <CardHelpButton entryKey={section.help} />
        </>
      }
    >
      <UnservedNotice>{section.unserved}</UnservedNotice>
    </Card>
  )
}
