import { createRoot } from 'react-dom/client'
import { initBrowserLog, installWindowErrorHandlers } from '@modules/tslogger/browser'
import '../../../../foundation/frontend/src/core/foundation.css'
import clientLog from '../config/client-log.json'
import { MyelinDriteWorkspace } from './MyelinDriteWorkspace'

initBrowserLog({ endpoint: clientLog.endpoint, context: clientLog.context })
installWindowErrorHandlers()

const root = document.getElementById('root')
if (!root) throw new Error('MyelinDrite root element is missing')

createRoot(root).render(<MyelinDriteWorkspace />)
