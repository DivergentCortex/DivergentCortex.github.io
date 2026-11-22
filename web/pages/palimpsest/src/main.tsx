import { createRoot } from 'react-dom/client'
import '../../../../foundation/frontend/src/core/foundation.css'
import './styles/palimpsest.css'
import { PalimpsestWorkspace } from './PalimpsestWorkspace'

const root = document.getElementById('root')
if (!root) throw new Error('Palimpsest root element is missing')

createRoot(root).render(<PalimpsestWorkspace />)
