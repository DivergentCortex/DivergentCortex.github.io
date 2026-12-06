import { ErrorNotice } from '@/core/components/ErrorNotice'
import { Feed, FeedItem, Table } from '@/core/components/DataSurfaces'
import { Loader } from '@/core/loading/Loader'
import { Workspace, WorkspaceSection } from '@/core/layout/Workspace'
import { BoardExamples } from './BoardExamples'
import { ControlsExample } from './ControlsExample'
import { OverviewExample } from './OverviewExample'
import { StatusExamples } from './StatusExamples'

export default function ExamplesPage() {
  return (
    <Workspace title="Foundation examples" description="Shared Flight Deck components on the M1 foundation. Controls are local visual fixtures; cards and table values come from the live API.">
      <StatusExamples />
      <ControlsExample />
      <BoardExamples />
      <OverviewExample />
      <WorkspaceSection title="Feed">
        <Feed aria-label="Example state feed">
          <FeedItem tone="ok" meta="Healthy / example">A successful operation retains its evidence.</FeedItem>
          <FeedItem tone="warning" meta="Stale / example">Last known values remain visible, but are not labelled live.</FeedItem>
          <FeedItem tone="critical" meta="Failed / example">A failure names the operation and the recovery path.</FeedItem>
          <FeedItem meta="Unknown / example">No observation has arrived yet.</FeedItem>
        </Feed>
      </WorkspaceSection>
      <WorkspaceSection title="Loading states">
        <Loader label="Loading records" />
        <Loader variant="inline" label="Updating" />
        <Loader variant="skeleton" label="Loading card skeleton" />
        <Loader variant="page" label="Loading workspace" />
      </WorkspaceSection>
      <WorkspaceSection title="Empty, error and selected states">
        <Table caption="Empty example"><thead><tr><th scope="col">State</th></tr></thead><tbody><tr><td>No records have arrived.</td></tr></tbody></Table>
        <Table caption="Selected example"><thead><tr><th scope="col">State</th></tr></thead><tbody><tr aria-selected="true"><td>Selected record</td></tr></tbody></Table>
        <ErrorNotice title="Example request failed" detail="Previously loaded content remains usable. This is an intentional error-state example." />
      </WorkspaceSection>
    </Workspace>
  )
}
