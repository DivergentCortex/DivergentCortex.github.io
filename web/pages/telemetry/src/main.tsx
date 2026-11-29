import { createRoot } from 'react-dom/client'
import { initBrowserLog, installWindowErrorHandlers } from '@modules/tslogger/browser'
import clientLog from '@telemetry/client-log'
import '../../../../foundation/frontend/src/core/foundation.css'
import { TelemetryWorkspace } from './TelemetryWorkspace'

initBrowserLog({ endpoint: clientLog.endpoint, context: clientLog.context })
installWindowErrorHandlers()

const root = document.getElementById('root')
if (!root) throw new Error('Telemetry root element is missing')

createRoot(root).render(<TelemetryWorkspace />)
