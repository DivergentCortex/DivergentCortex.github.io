import { createRoot } from 'react-dom/client'
import '../../../../foundation/frontend/src/core/foundation.css'
import './portal-entry.css'
import PortalPage from './PortalPage'

const root = document.getElementById('root')
if (!root) throw new Error('Portal root element is missing')

createRoot(root).render(<PortalPage />)
