import { useQuery } from '@tanstack/react-query'
import { ContentState } from '@/core/components/ContentState'
import { WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { LibraryWorkspace } from '../features/library/WorkspaceParts'
import { request } from '../features/library/api'
import { SETTINGS_KEY, type SettingsResponse } from '../features/settings/api'
import { ExtractionModelSection } from '../features/settings/ExtractionModelSection'
import { JudgesSection } from '../features/settings/JudgesSection'
import { RuntimeSection } from '../features/settings/RuntimeSection'
import { PromptSection } from '../features/settings/PromptSection'
import { ProviderAvailability } from '../features/settings/ProviderAvailability'

export default function SettingsPage() {
  const settings = useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: ({ signal }) => request<SettingsResponse>('/api/settings', signal),
    refetchOnWindowFocus: false,
  })
  const data = settings.data

  return <LibraryWorkspace title="Settings" description="The models, limits and prompts the engine uses.">
    {settings.isPending
      ? <ContentState status="loading" />
      : !data
        ? <ContentState status="error" detail={settings.error?.message} onRetry={() => void settings.refetch()} />
        : <>
          {settings.isError && <ContentState status="error" detail={settings.error.message} onRetry={() => void settings.refetch()} />}
          <WorkspaceBand columns={2}>
            <ExtractionModelSection settings={data} />
            <ProviderAvailability settings={data} />
          </WorkspaceBand>
          <JudgesSection settings={data} />
          <RuntimeSection settings={data} />
          {data.prompts
            ? <WorkspaceBand columns={2}>
              <PromptSection name="extraction" prompts={data.prompts} settings={data} />
              <PromptSection name="integration" prompts={data.prompts} settings={data} />
            </WorkspaceBand>
            : <WorkspaceSection wide title="Prompts">
              <ContentState status="empty" detail="The running release does not serve the prompts yet." />
            </WorkspaceSection>}
        </>}
  </LibraryWorkspace>
}
