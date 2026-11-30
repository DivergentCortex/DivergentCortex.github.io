import { useState } from 'react'
import { SiteShell } from '../../../../foundation/frontend/src/core/layout/SiteShell'
import site from '../../../config/site.json'
import { HelpDialog } from './dialogs/HelpDialog'
import { ChoiceDialog } from './dialogs/ChoiceDialog'
import { RunDialog } from './dialogs/RunDialog'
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

const pages = site.pages.filter(page => page.door === 'myelindrite')

/** The MyelinDrite launch page: composition only. Choices, plans and runs come from the launcher hook and the served data. */
export function MyelinDriteWorkspace() {
  const launcherState = useLauncher()
  const [help, setHelp] = useState<CardId | null>(null)
  const { dlg, setDlg, runOpen, setRunOpen } = launcherState
  return (
    <SiteShell siteName={site.site.name} doors={site.portal.doors} pages={pages} sitePages={site.pages} currentDoor="myelindrite" currentPage="launch" homeHref={site.home} homeDoor={site.home_door} onPage={() => undefined}>
      <div className="cortex-launcher" data-screen-label="MyelinDrite">
        <header className="cortex-launcher__header">
          <h1 className="cortex-launcher__title">MyelinDrite</h1>
          <span className="cortex-field-label">agent launcher</span>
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
      {dlg && <ChoiceDialog step={dlg} launcherState={launcherState} onClose={() => setDlg(null)} />}
      {runOpen && <RunDialog launcherState={launcherState} onClose={() => setRunOpen(false)} />}
      {help && <HelpDialog card={help} onClose={() => setHelp(null)} />}
    </SiteShell>
  )
}
