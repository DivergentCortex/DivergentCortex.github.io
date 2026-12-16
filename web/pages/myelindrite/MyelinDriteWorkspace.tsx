import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { LauncherTour } from './launcher/LauncherTour'
import { SiteShell } from '@/core/layout/SiteShell'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import '@/core/components/Launcher.css'
import '@/core/components/Meter.css'
import '@/core/components/StatusCard.css'
import site from '../../config/site.json'
import { myelindritePages } from './pages'
import { HelpDialog } from './popouts/HelpDialog'
import { ChoiceDialog } from './popouts/ChoiceDialog'
import { RunDialog } from './popouts/RunDialog'
import { useLauncher } from './launcher/useLauncher'
import { CardHelpButton } from './panels/CardHelpButton'
import { FleetNow } from './panels/FleetNow'
import { InstructionsPanel } from './panels/InstructionsPanel'
import { LaunchCard } from './panels/LaunchCard'
import { LaunchLog } from './panels/LaunchLog'
import { ProgressPanel } from './panels/ProgressPanel'
import { ReadyPanel } from './panels/ReadyPanel'
import { SessionHistory } from './panels/SessionHistory'
import type { CardId } from './data/types'

const doors = site.portal.doors

/** The MyelinDrite launch page: composition only. Choices, plans and runs come from the launcher hook and the served data. */
export function MyelinDriteWorkspace() {
  const [tour, setTour] = useState(0)
  return <LauncherWorkspace key={tour} restart={() => setTour(value => value + 1)} />
}

function LauncherWorkspace({ restart }: { restart: () => void }) {
  const launcherState = useLauncher()
  const [guided, setGuided] = useState(Boolean(launcherState.showcase))
  const [help, setHelp] = useState<CardId | null>(null)
  const { dlg, setDlg, runOpen, setRunOpen } = launcherState
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={myelindritePages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door} currentDoor="myelindrite" currentPage="launch" onPage={() => undefined}>
      <WorkspaceFrame>
        <div className="cortex-launcher" data-screen-label="MyelinDrite">
          <header className="cortex-launcher__header">
            <h1 className="cortex-launcher__title">MyelinDrite</h1>
            <span className="cortex-field-label">agent launcher</span>
            {import.meta.env.VITE_SHOWCASE && <p>Choose any specialist and project to preview a launch in your browser.</p>}
            {launcherState.showcase && <Button variant="primary" size="small" onClick={restart}>Guided tour</Button>}
          </header>
          <FleetNow launcherState={launcherState} onHelp={setHelp} />
          <div className="cortex-launcher-columns">
            <div className="cortex-launcher-column">
              <LaunchCard launcherState={launcherState} onHelp={setHelp} />
              <LaunchLog run={launcherState.run} height="20rem" label="Launch log on the page" showEmpty action={<CardHelpButton card="log" onOpen={setHelp} />} />
            </div>
            <div className="cortex-launcher-column">
              <ReadyPanel launcherState={launcherState} onHelp={setHelp} />
              <InstructionsPanel launcherState={launcherState} onHelp={setHelp} />
              <ProgressPanel launcherState={launcherState} onHelp={setHelp} />
            </div>
          </div>
          <SessionHistory launcherState={launcherState} onHelp={setHelp} />
        </div>
        {guided && <LauncherTour launcher={launcherState} exit={() => setGuided(false)} />}
        {dlg && <ChoiceDialog step={dlg} launcherState={launcherState} onClose={() => { setDlg(null); setGuided(false) }} />}
        {runOpen && <RunDialog launcherState={launcherState} onClose={() => { setRunOpen(false); setGuided(false) }} />}
        {help && <HelpDialog card={help} onClose={() => setHelp(null)} />}
      </WorkspaceFrame>
    </SiteShell>
  )
}
