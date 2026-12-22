import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import type { SettingsResponse, TransportCatalog } from './api'
import { SectionHelp } from './parts'

function ProviderStatus({ catalog }: { catalog: TransportCatalog }) {
  const outcome = catalog.available ? 'available' : `unavailable: ${catalog.error_code ?? 'no error code reported'}`
  return <Status tone={catalog.available ? 'ready' : 'critical'}>
    {[catalog.transport, catalog.endpoint, outcome].filter(Boolean).join(' ')}
  </Status>
}

export function ProviderAvailability({ settings }: { settings: SettingsResponse }) {
  return <WorkspaceSection title="Providers" caption="Whether each provider answered with its model list"
    actions={<SectionHelp subject="Providers">
      <p>Each provider is asked for the models it offers; the answer fills the model and reasoning effort choices. An unavailable provider keeps its saved model and accepts a typed identifier.</p>
    </SectionHelp>}>
    {settings.available_transports.map(catalog => <ProviderStatus key={`${catalog.transport} ${catalog.endpoint}`} catalog={catalog} />)}
    <ControlRow>
      <Status>{`Settings version ${settings.settings_version}`}</Status>
      <Status tone={settings.service_version ? 'info' : 'missing'}>{`Release ${settings.service_version ?? 'not reported'}`}</Status>
    </ControlRow>
  </WorkspaceSection>
}
