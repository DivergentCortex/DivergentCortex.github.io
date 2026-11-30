import { createRoot } from 'react-dom/client'
import { initBrowserLog, installWindowErrorHandlers } from '@modules/tslogger/browser'
import '../../../../foundation/frontend/src/core/foundation.css'
import clientLog from '../config/client-log.json'
import { loadPostApi } from './data/postApi'

initBrowserLog({ endpoint: clientLog.endpoint, context: clientLog.context })
installWindowErrorHandlers()

const root = document.getElementById('root')
if (!root) throw new Error('Synapse root element is missing')

// The route files load before the workspace module runs, because its boards read the capture when they are defined.
// The loader skeleton in index.html stays in the root until then.
await loadPostApi()
const { SynapseWorkspace } = await import('./SynapseWorkspace')
createRoot(root).render(<SynapseWorkspace />)
