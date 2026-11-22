import { createRoot } from 'react-dom/client'
import '../../../../foundation/frontend/src/core/foundation.css'
import { MyelinDriteWorkspace } from './MyelinDriteWorkspace'

const root = document.getElementById('root')
if (!root) throw new Error('MyelinDrite root element is missing')

createRoot(root).render(<MyelinDriteWorkspace />)
