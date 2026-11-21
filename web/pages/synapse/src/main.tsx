import { createRoot } from 'react-dom/client'
import '../../../../foundation/frontend/src/core/foundation.css'
import { SynapseWorkspace } from './SynapseWorkspace'

const root = document.getElementById('root')
if (!root) throw new Error('Synapse root element is missing')

createRoot(root).render(<SynapseWorkspace />)
