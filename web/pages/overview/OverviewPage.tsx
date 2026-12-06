import { ErrorNotice } from '@/core/components/ErrorNotice'
import { StatusCard, type StatusCardProps } from '@/core/components/StatusCard'
import { StatusCardGrid } from '@/core/components/StatusCardGrid'
import { Loader } from '@/core/loading/Loader'
import { useApiRows } from '@/core/runtime/useApiRows'
import { Workspace, WorkspaceSection } from '@/core/layout/Workspace'
import { areas } from '../../area_registry'
import { AreaSummary } from '../../features/areas/AreaSummary'

const STATUS_CARDS_PATH = '/api/status/cards'
const LIST_COMPLETE = 1

interface StatusCardRow extends StatusCardProps {
  status_card_id: number
}

function ExistingStatusCards() {
  const { data, isPending, isError, error } = useApiRows<StatusCardRow>(STATUS_CARDS_PATH)

  if (isPending) return <Loader />
  if (isError) return <ErrorNotice title="Status cards failed to load" detail={error.message} />
  if (data.complete !== LIST_COMPLETE) {
    return (
      <ErrorNotice
        title="Status card list is incomplete"
        detail={`${data.returned} of ${data.available} cards returned`}
      />
    )
  }

  return (
    <StatusCardGrid>
      {data.rows.map((row) => (
        <StatusCard key={row.status_card_id} {...row} />
      ))}
    </StatusCardGrid>
  )
}


export default function OverviewPage() {
  return (
    <>
      <ExistingStatusCards />
      <Workspace title="Applications" description="Explore the tools for running a team of AI agents. Open a product to try its workspace with demo data.">
        {areas.map((area) => (
          <WorkspaceSection key={area.id} title={area.display_name}>
            <AreaSummary area={area} />
          </WorkspaceSection>
        ))}
      </Workspace>
    </>
  )
}
