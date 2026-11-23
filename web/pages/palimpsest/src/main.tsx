import { createRoot } from 'react-dom/client'
import { initBrowserLog, installWindowErrorHandlers } from '@modules/tslogger/browser'
import clientLog from '../config/client-log.json'
import '../../../../foundation/frontend/src/core/foundation.css'
import './styles/palimpsest.css'
import { PalimpsestWorkspace } from './PalimpsestWorkspace'

initBrowserLog({ endpoint: clientLog.endpoint, context: clientLog.context })
installWindowErrorHandlers()

const root = document.getElementById('root')
if (!root) throw new Error('Palimpsest root element is missing')

createRoot(root).render(<PalimpsestWorkspace />)
