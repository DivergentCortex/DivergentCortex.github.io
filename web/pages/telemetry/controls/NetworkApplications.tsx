import { useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { DataCard } from '@/core/components/DataCard'
import { Dialog } from '@/core/components/Dialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ServedTable } from '@/core/components/ServedTable'
import { SourceDialog } from '@/core/components/SourceDialog'
import { FactStrip } from '@/core/layout/FactStrip'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { useLoggedFailure } from '@/core/runtime/useHeldFailures'
import helpConfig from '../config/help.config.json'

const SOCKETS_PATH = '/api/linchmoot/operator/network-sockets'
const REFRESH_MS = 5000
const help = helpConfig.network_sockets

interface LiveSocket {
  pid: number
  protocol: string
  state: string
  local: string
  remote: string
}

interface SocketApplication {
  application: string
  connection_count: number
  sockets: LiveSocket[]
}

interface NetworkInventory {
  rows: SocketApplication[]
  unattributed: number
}

export function NetworkApplications() {
  const query = useLiveResponse<NetworkInventory>(SOCKETS_PATH, REFRESH_MS)
  const failure = useLoggedFailure(SOCKETS_PATH, query, 'NetworkApplications read')
  const inventory = query.isError ? undefined : query.data
  const applications = inventory?.rows ?? []
  const [selected, setSelected] = useState<string | null>(null)
  const [showSource, setShowSource] = useState(false)
  const sockets = applications.find(row => row.application === selected)?.sockets ?? []

  return <>
    <DataCard title="Open sockets by application" density="compact" onInfo={() => setShowSource(true)}>
      {inventory && inventory.unattributed > 0 && <FactStrip size="compact">
        <RecessedWell tone="quiet">
          {inventory.unattributed} connections with no visible owner
        </RecessedWell>
      </FactStrip>}
      {!query.isFetched && <ContentState status="loading" />}
      {failure !== undefined && <ContentState status="unavailable" detail={failure} />}
      {inventory && applications.length === 0 && <ContentState status="empty" detail="No connected sockets with a visible process owner." />}
      {applications.length > 0 && <ServedTable label="Live connections by application"
        columns={[{ label: 'Details' }, { label: 'Application' }, { label: 'Connections', align: 'right' }]}
        grid="7rem minmax(0, 1fr) 8rem" minWidth="20rem"
        rows={applications.map(row => ({
          detail: row.application,
          cells: [{ t: row.application }, { t: row.connection_count.toLocaleString(), align: 'right' }],
        }))}
        rowKey={index => applications[index].application} onOpenDetail={setSelected} openLabel="Connections" />}
    </DataCard>
    {selected !== null && <Dialog open title={selected} onClose={() => setSelected(null)} focusPanel>
      {query.isError ? <ContentState status="unavailable" detail={query.error.message} />
        : sockets.length === 0 ? <ContentState status="empty" detail="This application has no visible connections in the latest snapshot." />
          : <ServedTable label={`${selected} live sockets`}
            columns={['PID', 'Protocol', 'State', 'Local endpoint', 'Remote endpoint'].map(label => ({ label }))}
            grid="5rem 5rem 8rem minmax(0, 1fr) minmax(0, 1fr)" minWidth="42rem"
            rows={sockets.map(socket => ({
              cells: [String(socket.pid), socket.protocol, socket.state, socket.local, socket.remote].map(t => ({ t })),
            }))}
            rowKey={index => {
              const socket = sockets[index]
              return JSON.stringify([socket.pid, socket.protocol, socket.local, socket.remote, index])
            }} />}
    </Dialog>}
    {showSource && <SourceDialog title="Open sockets by application" tag={{ label: 'Linux socket inventory', tone: 'frost' }}
      shows={help.shows} read={help.read} request={`GET ${SOCKETS_PATH}`} fields={Object.entries(help.fields).map(([name, meaning]) => ({ name, meaning }))}
      served={Boolean(inventory)} filters={help.filters} freshness={help.freshness} caveats={help.caveats}
      notReported="not reported" onClose={() => setShowSource(false)} />}
  </>
}
